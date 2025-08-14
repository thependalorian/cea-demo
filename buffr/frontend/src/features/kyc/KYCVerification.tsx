import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Upload, Camera, Check, Clock, AlertTriangle, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

type VerificationStep = "id" | "income" | "address" | "selfie" | "complete";
type DocumentStatus = "not_started" | "in_progress" | "completed" | "failed";

interface VerificationStepStatus {
  id: DocumentStatus;
  income: DocumentStatus;
  address: DocumentStatus;
  selfie: DocumentStatus;
}

export const KYCVerification = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<VerificationStep>("id");
  const [stepStatus, setStepStatus] = useState<VerificationStepStatus>({
    id: "not_started",
    income: "not_started",
    address: "not_started",
    selfie: "not_started",
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  type KYCSubmission = { id: string } | null;
  const [kycSubmission, setKycSubmission] = useState<KYCSubmission>(null);
  const [loading, setLoading] = useState(true);
  
  const getStepIcon = (status: DocumentStatus) => {
    switch (status) {
      case "completed":
        return <Check className="h-5 w-5 text-success" />;
      case "in_progress":
        return <Clock className="h-5 w-5 text-primary" />;
      case "failed":
        return <X className="h-5 w-5 text-destructive" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-muted-foreground" />;
    }
  };
  
  const getStepText = (status: DocumentStatus) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "Processing";
      case "failed":
        return "Failed";
      default:
        return "Not Started";
    }
  };
  
  const getStepClass = (status: DocumentStatus) => {
    switch (status) {
      case "completed":
        return "bg-success/10 text-success border-success/20";
      case "in_progress":
        return "bg-primary/10 text-primary border-primary/20";
      case "failed":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  // Fetch existing KYC submission on component mount
  useEffect(() => {
    if (user) {
      void fetchKYCSubmission();
    }
  }, [user, fetchKYCSubmission]);

  const fetchKYCSubmission = useCallback(async () => {
    try {
      setLoading(true);
      
      const { data: submission, error } = await supabase
        .from('kyc_submissions')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
        console.error('Error fetching KYC submission:', error);
        toast({
          title: "Error",
          description: "Failed to load KYC status",
          variant: "destructive",
        });
        return;
      }

      if (submission) {
        setKycSubmission(submission);
      }

      // Derive step status from existing documents for this user
      const { data: docsData } = await supabase
        .from('documents')
        .select('document_type')
        .eq('user_id', user?.id as string);
      const typeSet = new Set((docsData || []).map(d => d.document_type));
      const mappedStatus: VerificationStepStatus = {
        id: typeSet.has('national_id') ? 'completed' : 'not_started',
        income: typeSet.has('proof_of_income') ? 'completed' : 'not_started',
        address: typeSet.has('proof_of_address') || typeSet.has('other') ? 'completed' : 'not_started',
        selfie: typeSet.has('selfie') || typeSet.has('other') ? 'completed' : 'not_started',
      };
      setStepStatus(mappedStatus);
    } catch (error) {
      console.error('Error fetching KYC submission:', error);
    } finally {
      setLoading(false);
    }
  }, [toast, user?.id]);

  const completionPercentage = Object.values(stepStatus).filter(
    status => status === "completed"
  ).length / Object.values(stepStatus).length * 100;

  const handleUploadDocument = async (file: File) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please log in to upload documents",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Create or get KYC submission
      let submissionId = kycSubmission?.id;
      
      if (!submissionId) {
        const { data: newSubmission, error: createError } = await supabase
          .from('kyc_submissions')
          .insert({
            user_id: user.id,
            submission_date: new Date().toISOString(),
            status: 'submitted',
            verification_level: 'standard',
            documents_required: ['id_document', 'income_proof', 'address_proof', 'selfie'],
            documents_submitted: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();

        if (createError) {
          throw createError;
        }

        submissionId = newSubmission.id;
        setKycSubmission(newSubmission);
      }

      // Upload file to Supabase Storage (use shared documents bucket)
      const fileName = `${submissionId}/${currentStep}_${Date.now()}.${file.name.split('.').pop()}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('buffr-documents')
        .upload(fileName, file);

      if (uploadError) {
        throw uploadError;
      }

      // Map step to allowed document_type
      const stepToDocType: Record<VerificationStep, string> = {
        id: 'national_id',
        income: 'proof_of_income',
        address: 'other',
        selfie: 'other',
        complete: 'other',
      };
      // Create document record
      const { error: docError } = await supabase
        .from('documents')
        .insert({
          user_id: user.id,
          document_type: stepToDocType[currentStep],
          file_name: file.name,
          file_path: uploadData?.path,
          file_size: file.size,
          mime_type: file.type,
        });

      if (docError) {
        throw docError;
      }

      // Update submission status only
      const { error: updateError } = await supabase
        .from('kyc_submissions')
        .update({
          status: 'submitted',
          updated_at: new Date().toISOString()
        })
        .eq('id', submissionId);

      if (updateError) {
        throw updateError;
      }

      // Update local state
      setStepStatus(prev => ({
        ...prev,
        [currentStep]: "completed",
      }));

      // Move to next step or complete
      if (currentStep === "id") {
        setCurrentStep("income");
      } else if (currentStep === "income") {
        setCurrentStep("address");
      } else if (currentStep === "address") {
        setCurrentStep("selfie");
      } else if (currentStep === "selfie") {
        setCurrentStep("complete");
      }

      toast({
        title: "Upload Complete",
        description: "Your document has been uploaded successfully.",
      });

    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleUploadDocument(file);
    }
  };

  const handleRetakePhoto = () => {
    toast({
      title: "Camera Activated",
      description: "Please take a clear photo of your document.",
    });
  };

  const handleComplete = () => {
    toast({
      title: "Verification Complete",
      description: "Your KYC verification has been submitted for review.",
    });
    navigate("/dashboard");
  };

  return (
    <Card className="w-full max-w-4xl mx-auto bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
      <CardHeader>
        <CardTitle>KYC Verification</CardTitle>
        <CardDescription className="text-buffr-muted-foreground">Complete all steps to verify your identity.</CardDescription>
        <Progress value={completionPercentage} className="mt-2 bg-buffr-secondary" />
      </CardHeader>
      <CardContent>
        <Tabs value={currentStep} onValueChange={(value) => setCurrentStep(value as VerificationStep)}>
          <TabsList className="grid w-full grid-cols-5 bg-buffr-secondary text-buffr-muted-foreground">
            <TabsTrigger value="id" disabled={isUploading} className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">
              ID Document
            </TabsTrigger>
            <TabsTrigger value="income" disabled={stepStatus.id !== "completed" || isUploading} className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">
              Income Proof
            </TabsTrigger>
            <TabsTrigger value="address" disabled={stepStatus.income !== "completed" || isUploading} className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">
              Address Proof
            </TabsTrigger>
            <TabsTrigger value="selfie" disabled={stepStatus.address !== "completed" || isUploading} className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">
              Selfie
            </TabsTrigger>
            <TabsTrigger value="complete" disabled={stepStatus.selfie !== "completed" || isUploading} className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">
              Complete
            </TabsTrigger>
          </TabsList>
          
          {/* ID Document Verification */}
          <TabsContent value="id" className="space-y-4">
            <div className="bg-buffr-card p-6 rounded-md border border-dashed border-buffr-border">
              <div className="text-center space-y-4">
                <div className="mx-auto bg-buffr-background w-32 h-32 rounded-md flex items-center justify-center">
                  {isUploading ? (
                    <div className="text-center">
                      <div className="text-xl font-bold">{uploadProgress}%</div>
                      <div className="text-xs text-buffr-muted-foreground">Uploading...</div>
                    </div>
                  ) : (
                    <Upload className="h-10 w-10 text-buffr-muted-foreground" />
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold">Upload ID Document</h3>
                  <p className="text-sm text-buffr-muted-foreground mt-1">
                    Please upload a clear photo of your ID, passport, or driver's license
                  </p>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <input
                    type="file"
                    id="file-upload-id"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label htmlFor="file-upload-id">
                    <Button asChild disabled={isUploading} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                      <span>Upload File</span>
                    </Button>
                  </label>
                  <Button variant="outline" onClick={handleRetakePhoto} disabled={isUploading} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                    <Camera className="h-4 w-4 mr-2" /> Take Photo
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="bg-buffr-primary/10 p-4 rounded-md">
              <h4 className="font-semibold text-buffr-primary">Requirements</h4>
              <ul className="mt-2 space-y-1 text-sm text-buffr-primary-foreground list-disc list-inside">
                <li>Valid Namibian ID card, passport, or driver's license</li>
                <li>Document must be valid (not expired)</li>
                <li>All four corners of the document must be visible</li>
                <li>Text must be clearly readable</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Income Verification */}
          <TabsContent value="income" className="space-y-4">
            <div className="bg-buffr-card p-6 rounded-md border border-dashed border-buffr-border">
              <div className="text-center space-y-4">
                <div className="mx-auto bg-buffr-background w-32 h-32 rounded-md flex items-center justify-center">
                  {isUploading ? (
                    <div className="text-center">
                      <div className="text-xl font-bold">{uploadProgress}%</div>
                      <div className="text-xs text-buffr-muted-foreground">Uploading...</div>
                    </div>
                  ) : (
                    <Upload className="h-10 w-10 text-buffr-muted-foreground" />
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold">Upload Proof of Income</h3>
                  <p className="text-sm text-buffr-muted-foreground mt-1">
                    Please upload your most recent payslip or bank statement showing salary deposit
                  </p>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <input
                    type="file"
                    id="file-upload-income"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label htmlFor="file-upload-income">
                    <Button asChild disabled={isUploading} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                      <span>Upload File</span>
                    </Button>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="bg-buffr-primary/10 p-4 rounded-md">
              <h4 className="font-semibold text-buffr-primary">Requirements</h4>
              <ul className="mt-2 space-y-1 text-sm text-buffr-primary-foreground list-disc list-inside">
                <li>Most recent payslip or bank statement (not older than 2 months)</li>
                <li>Must clearly show your name and employer details</li>
                <li>Must show your income amount</li>
                <li>Bank statements must show at least one salary deposit</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Address Verification */}
          <TabsContent value="address" className="space-y-4">
            <div className="bg-buffr-card p-6 rounded-md border border-dashed border-buffr-border">
              <div className="text-center space-y-4">
                <div className="mx-auto bg-buffr-background w-32 h-32 rounded-md flex items-center justify-center">
                  {isUploading ? (
                    <div className="text-center">
                      <div className="text-xl font-bold">{uploadProgress}%</div>
                      <div className="text-xs text-buffr-muted-foreground">Uploading...</div>
                    </div>
                  ) : (
                    <Upload className="h-10 w-10 text-buffr-muted-foreground" />
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold">Upload Proof of Address</h3>
                  <p className="text-sm text-buffr-muted-foreground mt-1">
                    Please upload a utility bill or lease agreement with your current address
                  </p>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <input
                    type="file"
                    id="file-upload-address"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label htmlFor="file-upload-address">
                    <Button asChild disabled={isUploading} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                      <span>Upload File</span>
                    </Button>
                  </label>
                  <Button variant="outline" onClick={handleRetakePhoto} disabled={isUploading} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                    <Camera className="h-4 w-4 mr-2" /> Take Photo
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="bg-buffr-primary/10 p-4 rounded-md">
              <h4 className="font-semibold text-buffr-primary">Requirements</h4>
              <ul className="mt-2 space-y-1 text-sm text-buffr-primary-foreground list-disc list-inside">
                <li>Utility bill, bank statement, or lease agreement</li>
                <li>Must be recent (not older than 3 months)</li>
                <li>Must clearly show your full name and address</li>
                <li>Digital copies of e-bills are accepted</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Selfie Verification */}
          <TabsContent value="selfie" className="space-y-4">
            <div className="bg-buffr-card p-6 rounded-md border border-dashed border-buffr-border">
              <div className="text-center space-y-4">
                <div className="mx-auto bg-buffr-background w-32 h-32 rounded-md flex items-center justify-center">
                  {isUploading ? (
                    <div className="text-center">
                      <div className="text-xl font-bold">{uploadProgress}%</div>
                      <div className="text-xs text-buffr-muted-foreground">Uploading...</div>
                    </div>
                  ) : (
                    <Camera className="h-10 w-10 text-buffr-muted-foreground" />
                  )}
                </div>
                
                <div>
                  <h3 className="font-semibold">Take a Selfie</h3>
                  <p className="text-sm text-buffr-muted-foreground mt-1">
                    Please take a clear photo of your face for identity verification
                  </p>
                </div>
                
                <div className="flex justify-center">
                  <input
                    type="file"
                    id="file-upload-selfie"
                    accept="image/*"
                    capture="user"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label htmlFor="file-upload-selfie">
                    <Button asChild disabled={isUploading} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                      <span><Camera className="h-4 w-4 mr-2" /> Take Photo</span>
                    </Button>
                  </label>
                </div>
              </div>
            </div>
            
            <div className="bg-buffr-primary/10 p-4 rounded-md">
              <h4 className="font-semibold text-buffr-primary">Requirements</h4>
              <ul className="mt-2 space-y-1 text-sm text-buffr-primary-foreground list-disc list-inside">
                <li>Face must be clearly visible</li>
                <li>Good lighting conditions (no strong backlight)</li>
                <li>Look directly at the camera</li>
                <li>No sunglasses or face coverings</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Completion Screen */}
          <TabsContent value="complete" className="space-y-4">
            <div className="bg-buffr-success/10 p-8 rounded-md border border-buffr-success/20 text-center">
              <div className="mx-auto bg-buffr-success/20 w-16 h-16 rounded-full flex items-center justify-center">
                <Check className="h-8 w-8 text-buffr-success" />
              </div>
              
              <h2 className="text-xl font-bold mt-4 text-buffr-foreground">Verification Complete!</h2>
              <p className="text-buffr-muted-foreground mt-2 max-w-md mx-auto">
                Thank you for completing the KYC verification process. We'll review your documents and notify you of the results.
              </p>
              
              <div className="mt-6">
                <h3 className="font-semibold mb-2 text-buffr-foreground">Verification Status</h3>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto text-sm">
                  <div className="flex items-center justify-between border border-buffr-border rounded-md p-3">
                    <span>ID Document</span>
                    <span className={`px-2 py-0.5 rounded ${getStepClass(stepStatus.id)}`}>
                      {getStepText(stepStatus.id)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border border-buffr-border rounded-md p-3">
                    <span>Income Proof</span>
                    <span className={`px-2 py-0.5 rounded ${getStepClass(stepStatus.income)}`}>
                      {getStepText(stepStatus.income)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border border-buffr-border rounded-md p-3">
                    <span>Address Proof</span>
                    <span className={`px-2 py-0.5 rounded ${getStepClass(stepStatus.address)}`}>
                      {getStepText(stepStatus.address)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border border-buffr-border rounded-md p-3">
                    <span>Selfie</span>
                    <span className={`px-2 py-0.5 rounded ${getStepClass(stepStatus.selfie)}`}>
                      {getStepText(stepStatus.selfie)}
                    </span>
                  </div>
                </div>
              </div>
              
              <Button className="mt-6 bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90" onClick={handleComplete}>
                Return to Dashboard
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between border-t border-buffr-border pt-4">
        <div className="flex items-center space-x-1 text-sm text-buffr-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>Processing time: 1-2 business days</span>
        </div>
        
        <div className="text-xs text-buffr-muted-foreground">
          Completion: {completionPercentage.toFixed(0)}%
        </div>
      </CardFooter>
    </Card>
  );
};

export default KYCVerification;