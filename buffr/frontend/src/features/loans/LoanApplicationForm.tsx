import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase";
import { useLoanRates, type FeeBreakdown } from "@/services/rates";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Info, CheckCircle, Calculator } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface LoanApplicationFormProps {
  onComplete?: (loanId: string) => void;
}

type ApplicationStep = "personal" | "employment" | "loan" | "fees" | "documents" | "review";

export const LoanApplicationForm = ({ onComplete }: LoanApplicationFormProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { fetchRates, calculateLoanBreakdown } = useLoanRates();
  const [currentStep, setCurrentStep] = useState<ApplicationStep>("personal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rates, setRates] = useState<Record<string, unknown> | null>(null);
  const [feeBreakdown, setFeeBreakdown] = useState<FeeBreakdown | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    // Personal Information
    fullName: "",
    email: user?.email || "",
    phone: "",
    idNumber: "",
    dateOfBirth: "",
    address: "",
    
    // Employment Information
    employer: "",
    employmentType: "",
    jobTitle: "",
    monthlyIncome: "",
    employmentLength: "",
    
    // Loan Details
    loanAmount: "",
    loanPurpose: "",
    loanTermMonths: "12",
    
    // Documents (would be file uploads in a real implementation)
    idDocument: false,
    proofOfIncome: false,
    bankStatements: false,
  });

  useEffect(() => {
    fetchRates().then(setRates);
  }, [fetchRates]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDocumentUpload = (documentType: "idDocument" | "proofOfIncome" | "bankStatements") => {
    // In a real implementation, this would handle file uploads to Supabase Storage
    setFormData(prev => ({ ...prev, [documentType]: true }));
    toast({
      title: "Document Uploaded",
      description: `Your ${documentType.replace(/([A-Z])/g, ' $1').toLowerCase()} has been uploaded successfully.`,
    });
  };

  const navigateToStep = (step: ApplicationStep) => {
    setCurrentStep(step);
  };

  const calculateFees = () => {
    if (!rates || !formData.loanAmount || !formData.loanTermMonths) return;
    
    const breakdown = calculateLoanBreakdown(
      parseFloat(formData.loanAmount),
      parseInt(formData.loanTermMonths),
      rates
    );
    setFeeBreakdown(breakdown);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const submitApplication = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please log in to submit an application",
        variant: "destructive",
      });
      return;
    }

    if (!feeBreakdown) {
      toast({
        title: "Error",
        description: "Please calculate fees before submitting",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Submit to Supabase with fee breakdown
      const { data: application, error } = await supabase
        .from('loan_applications')
        .insert({
          user_id: user.id,
          loan_amount: feeBreakdown.principal,
          loan_term: parseInt(formData.loanTermMonths),
          interest_rate: rates.base_interest_rate,
          monthly_payment: feeBreakdown.monthly_payment,
          purpose: formData.loanPurpose,
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          // Fee breakdown
          fee_breakdown: {
            principal: feeBreakdown.principal,
            interest: feeBreakdown.interest,
            namfisa_levy: feeBreakdown.namfisa_levy,
            realpay_fees: feeBreakdown.realpay_fees,
            admin_fee: feeBreakdown.admin_fee,
            insurance_fee: feeBreakdown.insurance_fee,
            compliance_fee: feeBreakdown.compliance_fee,
            total_fees: feeBreakdown.total_fees,
            total_amount: feeBreakdown.total_amount,
            apr: feeBreakdown.apr
          },
          // Additional fields that would be stored
          employment_details: {
            employer: formData.employer,
            employment_type: formData.employmentType,
            job_title: formData.jobTitle,
            monthly_income: parseFloat(formData.monthlyIncome),
            employment_length: formData.employmentLength
          },
          personal_details: {
            full_name: formData.fullName,
            phone: formData.phone,
            id_number: formData.idNumber,
            date_of_birth: formData.dateOfBirth,
            address: formData.address
          },
          documents_uploaded: {
            id_document: formData.idDocument,
            proof_of_income: formData.proofOfIncome,
            bank_statements: formData.bankStatements
          }
        })
        .select()
        .single();

      if (error) {
        console.error('Error submitting application:', error);
        throw error;
      }
      
      toast({
        title: "Application Submitted",
        description: "Your loan application has been submitted successfully!",
      });
      
      if (onComplete && application) {
        onComplete(application.id);
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Submission Error",
        description: "Failed to submit your application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
      <CardHeader>
        <CardTitle>Loan Application</CardTitle>
        <CardDescription className="text-buffr-muted-foreground">Complete all sections to submit your loan application.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={currentStep} onValueChange={(value) => setCurrentStep(value as ApplicationStep)}>
          <TabsList className="grid w-full grid-cols-5 bg-buffr-secondary text-buffr-muted-foreground">
            <TabsTrigger value="personal" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Personal</TabsTrigger>
            <TabsTrigger value="employment" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Employment</TabsTrigger>
            <TabsTrigger value="loan" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Loan Details</TabsTrigger>
            <TabsTrigger value="fees" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Fees</TabsTrigger>
            <TabsTrigger value="documents" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Documents</TabsTrigger>
            <TabsTrigger value="review" className="data-[state=active]:bg-buffr-background data-[state=active]:text-buffr-foreground data-[state=active]:shadow-sm">Review</TabsTrigger>
          </TabsList>
          
          {/* Personal Information */}
          <TabsContent value="personal" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter your phone number"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="idNumber">National ID Number</Label>
              <Input
                id="idNumber"
                name="idNumber"
                value={formData.idNumber}
                onChange={handleInputChange}
                placeholder="Enter your ID number"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Residential Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Enter your address"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <Button className="w-full bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90" onClick={() => navigateToStep("employment")}>
              Next: Employment Details
            </Button>
          </TabsContent>
          
          {/* Employment Information */}
          <TabsContent value="employment" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="employer">Employer Name</Label>
              <Input
                id="employer"
                name="employer"
                value={formData.employer}
                onChange={handleInputChange}
                placeholder="Enter your employer's name"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="employmentType">Employment Type</Label>
              <Select
                value={formData.employmentType}
                onValueChange={(value) => handleSelectChange("employmentType", value)}
              >
                <SelectTrigger className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring">
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                <SelectContent className="bg-buffr-popover text-buffr-popover-foreground">
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="self-employed">Self-employed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input
                id="jobTitle"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleInputChange}
                placeholder="Enter your job title"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="monthlyIncome">Monthly Income (NAD)</Label>
              <Input
                id="monthlyIncome"
                name="monthlyIncome"
                type="number"
                value={formData.monthlyIncome}
                onChange={handleInputChange}
                placeholder="Enter your monthly income"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="employmentLength">Length of Employment</Label>
              <Select
                value={formData.employmentLength}
                onValueChange={(value) => handleSelectChange("employmentLength", value)}
              >
                <SelectTrigger className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring">
                  <SelectValue placeholder="Select employment duration" />
                </SelectTrigger>
                <SelectContent className="bg-buffr-popover text-buffr-popover-foreground">
                  <SelectItem value="less-than-1">Less than 1 year</SelectItem>
                  <SelectItem value="1-3">1-3 years</SelectItem>
                  <SelectItem value="3-5">3-5 years</SelectItem>
                  <SelectItem value="5-plus">More than 5 years</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => navigateToStep("personal")} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                Back
              </Button>
              <Button onClick={() => navigateToStep("loan")} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                Next: Loan Details
              </Button>
            </div>
          </TabsContent>
          
          {/* Loan Details */}
          <TabsContent value="loan" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="loanAmount">Loan Amount (NAD)</Label>
              <Input
                id="loanAmount"
                name="loanAmount"
                type="number"
                value={formData.loanAmount}
                onChange={handleInputChange}
                placeholder="Enter loan amount"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="loanPurpose">Loan Purpose</Label>
              <Select
                value={formData.loanPurpose}
                onValueChange={(value) => handleSelectChange("loanPurpose", value)}
              >
                <SelectTrigger className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring">
                  <SelectValue placeholder="Select loan purpose" />
                </SelectTrigger>
                <SelectContent className="bg-buffr-popover text-buffr-popover-foreground">
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="medical">Medical Expenses</SelectItem>
                  <SelectItem value="housing">Housing</SelectItem>
                  <SelectItem value="debt-consolidation">Debt Consolidation</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="loanTermMonths">Loan Term (Months)</Label>
              <Select
                value={formData.loanTermMonths}
                onValueChange={(value) => handleSelectChange("loanTermMonths", value)}
              >
                <SelectTrigger className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring">
                  <SelectValue placeholder="Select loan term" />
                </SelectTrigger>
                <SelectContent className="bg-buffr-popover text-buffr-popover-foreground">
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="2">2 Months</SelectItem>
                  <SelectItem value="3">3 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => navigateToStep("employment")} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                Back
              </Button>
              <Button onClick={() => navigateToStep("fees")} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                Next: Calculate Fees
              </Button>
            </div>
          </TabsContent>
          
          {/* Fees */}
          <TabsContent value="fees" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="loanAmount">Loan Amount (NAD)</Label>
              <Input
                id="loanAmount"
                name="loanAmount"
                type="number"
                value={formData.loanAmount}
                onChange={handleInputChange}
                placeholder="Enter loan amount"
                required
                className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="loanTermMonths">Loan Term (Months)</Label>
              <Select
                value={formData.loanTermMonths}
                onValueChange={(value) => handleSelectChange("loanTermMonths", value)}
              >
                <SelectTrigger className="bg-buffr-input text-buffr-foreground border-buffr-border placeholder:text-buffr-muted-foreground focus-visible:ring-buffr-ring">
                  <SelectValue placeholder="Select loan term" />
                </SelectTrigger>
                <SelectContent className="bg-buffr-popover text-buffr-popover-foreground">
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="2">2 Months</SelectItem>
                  <SelectItem value="3">3 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={calculateFees} className="w-full bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
              Calculate Fees
            </Button>

            {feeBreakdown && (
              <div className="mt-4 p-4 bg-buffr-secondary rounded-md text-buffr-foreground">
                <h3 className="text-lg font-semibold mb-2">Fee Breakdown</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p className="text-buffr-muted-foreground">Principal:</p>
                  <p>{formatCurrency(feeBreakdown.principal)}</p>
                  
                  <p className="text-buffr-muted-foreground">Interest:</p>
                  <p>{formatCurrency(feeBreakdown.interest)}</p>
                  
                  <p className="text-buffr-muted-foreground">NAmfisa Levy:</p>
                  <p>{formatCurrency(feeBreakdown.namfisa_levy)}</p>
                  
                  <p className="text-buffr-muted-foreground">RealPay Fees:</p>
                  <p>{formatCurrency(feeBreakdown.realpay_fees)}</p>
                  
                  <p className="text-buffr-muted-foreground">Admin Fee:</p>
                  <p>{formatCurrency(feeBreakdown.admin_fee)}</p>
                  
                  <p className="text-buffr-muted-foreground">Insurance Fee:</p>
                  <p>{formatCurrency(feeBreakdown.insurance_fee)}</p>
                  
                  <p className="text-buffr-muted-foreground">Compliance Fee:</p>
                  <p>{formatCurrency(feeBreakdown.compliance_fee)}</p>
                  
                  <p className="text-buffr-muted-foreground">Total Fees:</p>
                  <p>{formatCurrency(feeBreakdown.total_fees)}</p>
                  
                  <p className="text-buffr-muted-foreground">Total Amount:</p>
                  <p>{formatCurrency(feeBreakdown.total_amount)}</p>
                  
                  <p className="text-buffr-muted-foreground">APR:</p>
                  <p>{feeBreakdown.apr}%</p>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => navigateToStep("loan")} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                Back
              </Button>
              <Button onClick={() => navigateToStep("documents")} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                Next: Upload Documents
              </Button>
            </div>
          </TabsContent>
          
          {/* Documents */}
          <TabsContent value="documents" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="block mb-2">ID Document</Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant={formData.idDocument ? "outline" : "default"}
                  onClick={() => handleDocumentUpload("idDocument")}
                  disabled={formData.idDocument}
                  className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90"
                >
                  {formData.idDocument ? "Uploaded ✓" : "Upload ID Document"}
                </Button>
                {formData.idDocument && <span className="text-sm text-buffr-success">Document uploaded</span>}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="block mb-2">Proof of Income</Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant={formData.proofOfIncome ? "outline" : "default"}
                  onClick={() => handleDocumentUpload("proofOfIncome")}
                  disabled={formData.proofOfIncome}
                  className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90"
                >
                  {formData.proofOfIncome ? "Uploaded ✓" : "Upload Proof of Income"}
                </Button>
                {formData.proofOfIncome && <span className="text-sm text-buffr-success">Document uploaded</span>}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="block mb-2">Bank Statements (Last 3 Months)</Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant={formData.bankStatements ? "outline" : "default"}
                  onClick={() => handleDocumentUpload("bankStatements")}
                  disabled={formData.bankStatements}
                  className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90"
                >
                  {formData.bankStatements ? "Uploaded ✓" : "Upload Bank Statements"}
                </Button>
                {formData.bankStatements && <span className="text-sm text-buffr-success">Document uploaded</span>}
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => navigateToStep("fees")} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                Back
              </Button>
              <Button onClick={() => navigateToStep("review")} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                Next: Review Application
              </Button>
            </div>
          </TabsContent>
          
          {/* Review */}
          <TabsContent value="review" className="space-y-4 mt-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Personal Information</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-buffr-muted-foreground">
                <p className="text-buffr-muted-foreground">Full Name:</p>
                <p>{formData.fullName || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Email:</p>
                <p>{formData.email || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Phone:</p>
                <p>{formData.phone || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">ID Number:</p>
                <p>{formData.idNumber || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Date of Birth:</p>
                <p>{formData.dateOfBirth || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Address:</p>
                <p>{formData.address || "Not provided"}</p>
              </div>
            </div>
            
            <Separator className="bg-buffr-border" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Employment Information</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-buffr-muted-foreground">
                <p className="text-buffr-muted-foreground">Employer:</p>
                <p>{formData.employer || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Employment Type:</p>
                <p>{formData.employmentType || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Job Title:</p>
                <p>{formData.jobTitle || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Monthly Income:</p>
                <p>{formData.monthlyIncome ? `NAD ${formData.monthlyIncome}` : "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Length of Employment:</p>
                <p>{formData.employmentLength || "Not provided"}</p>
              </div>
            </div>
            
            <Separator className="bg-buffr-border" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Loan Details</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-buffr-muted-foreground">
                <p className="text-buffr-muted-foreground">Loan Amount:</p>
                <p>{formData.loanAmount ? `NAD ${formData.loanAmount}` : "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Loan Purpose:</p>
                <p>{formData.loanPurpose || "Not provided"}</p>
                
                <p className="text-buffr-muted-foreground">Loan Term:</p>
                <p>{formData.loanTermMonths ? `${formData.loanTermMonths} month(s)` : "Not provided"}</p>
              </div>
            </div>
            
            <Separator className="bg-buffr-border" />
            
            <div>
              <h3 className="text-lg font-semibold mb-2">Documents</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-buffr-muted-foreground">
                <p className="text-buffr-muted-foreground">ID Document:</p>
                <p>{formData.idDocument ? "Uploaded" : "Not uploaded"}</p>
                
                <p className="text-buffr-muted-foreground">Proof of Income:</p>
                <p>{formData.proofOfIncome ? "Uploaded" : "Not uploaded"}</p>
                
                <p className="text-buffr-muted-foreground">Bank Statements:</p>
                <p>{formData.bankStatements ? "Uploaded" : "Not uploaded"}</p>
              </div>
            </div>
            
            <div className="space-y-2 mt-6">
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="agreement" className="checkbox" />
                <label htmlFor="agreement" className="text-sm">
                  I confirm that all the information provided is accurate and complete. I authorize Buffr Lend to verify this information.
                </label>
              </div>
            </div>
            
            <div className="flex justify-between mt-6">
              <Button variant="outline" onClick={() => navigateToStep("documents")} className="border-buffr-border text-buffr-foreground hover:bg-buffr-secondary">
                Back
              </Button>
              <Button onClick={submitApplication} disabled={isSubmitting} className="bg-buffr-primary text-buffr-primary-foreground hover:bg-buffr-primary/90">
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-center border-t pt-4">
        <div className="text-xs text-muted-foreground">
          Application Progress: {
            currentStep === "personal" ? "20%" :
            currentStep === "employment" ? "40%" :
            currentStep === "loan" ? "60%" :
            currentStep === "fees" ? "70%" :
            currentStep === "documents" ? "80%" :
            "100%"
          }
        </div>
      </CardFooter>
    </Card>
  );
};

export default LoanApplicationForm;