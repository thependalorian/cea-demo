/**
 * KYC Management Component
 * 
 * Provides comprehensive KYC management functionality for administrators.
 * Features:
 * - Review KYC submissions
 * - Verify user identities
 * - Manage KYC documents
 * - KYC status tracking
 * - Compliance reporting
 * 
 * Location: /features/admin/kyc/KYCManagement.tsx
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { Search, Filter, Shield, UserCheck, FileText, Eye, CheckCircle, XCircle, Clock, AlertCircle, Download, Upload, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import CardShell from '@/components/layout/CardShell';

interface KYCSubmission {
  id: string;
  user_id: string;
  submission_date: string;
  status: string;
  verification_level: string;
  documents_required: string[];
  documents_submitted: string[];
  verification_notes?: string;
  reviewer_id?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
  user_profile: {
    full_name: string;
    email: string;
    phone?: string;
  };
}

interface KYCDocument {
  id: string;
  kyc_submission_id?: string;
  document_type: string;
  file_name: string;
  file_url?: string;
  file_path: string;
  file_size: number;
  uploaded_at?: string;
  verification_status?: string;
  verification_notes?: string;
}

interface KYCVerificationResult {
  id: string;
  kyc_submission_id: string;
  verification_type: string;
  result: string;
  confidence_score: number;
  verification_data: unknown;
  verified_at: string;
  verified_by: string;
}

export const KYCManagement = () => {
  const { toast } = useToast();
  const [kycSubmissions, setKycSubmissions] = useState<KYCSubmission[]>([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState<KYCSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedSubmission, setSelectedSubmission] = useState<KYCSubmission | null>(null);
  const [submissionDocuments, setSubmissionDocuments] = useState<Record<string, KYCDocument[]>>({});
  const [verificationResults, setVerificationResults] = useState<Record<string, KYCVerificationResult[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const ITEMS_PER_PAGE = 10;

  const fetchSubmissionDetails = useCallback(async (submissionsData: KYCSubmission[]) => {
    try {
      const documents: Record<string, KYCDocument[]> = {};
      const results: Record<string, KYCVerificationResult[]> = {};
      for (const submission of submissionsData) {
        const [{ data: documentsData }, { data: verificationsData }, { data: profileData }] = await Promise.all([
          supabase.from('documents').select('*').eq('user_id', submission.user_id),
          supabase.from('kyc_verifications').select('*').eq('user_id', submission.user_id),
          supabase.from('profiles').select('full_name, email, phone').eq('id', submission.user_id).maybeSingle(),
        ]);
        documents[submission.id] = documentsData || [];
        results[submission.id] = (verificationsData || []) as unknown as KYCVerificationResult[];
        if (profileData) {
          submission.user_profile = {
            full_name: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).full_name || '',
            email: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).email || '',
            phone: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).phone || undefined,
          };
        }
      }
      setSubmissionDocuments(documents);
      setVerificationResults(results);
    } catch (error) {
      console.error('Error fetching submission details:', error);
    }
  }, []);

  const fetchKYCSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      const { data: submissionsData, error, count } = await supabase
        .from('kyc_submissions')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching KYC submissions:', error);
        toast({ title: 'Error', description: 'Failed to fetch KYC submissions', variant: 'destructive' });
        return;
      }
      setKycSubmissions(submissionsData || []);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
      await fetchSubmissionDetails(submissionsData || []);
    } catch (error) {
      console.error('Error fetching KYC submissions:', error);
      toast({ title: 'Error', description: 'Failed to fetch KYC submissions', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [currentPage, fetchSubmissionDetails, toast]);

  useEffect(() => {
    void fetchKYCSubmissions();
  }, [currentPage, fetchKYCSubmissions]);

  const filterSubmissions = useCallback(() => {
    let filtered = kycSubmissions;
    if (searchQuery) {
      filtered = filtered.filter(submission =>
        submission.user_profile.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        submission.user_profile.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        submission.user_profile.phone?.includes(searchQuery)
      );
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(submission => submission.status === statusFilter);
    }
    if (levelFilter !== 'all') {
      filtered = filtered.filter(submission => submission.verification_level === levelFilter);
    }
    setFilteredSubmissions(filtered);
  }, [kycSubmissions, searchQuery, statusFilter, levelFilter]);

  useEffect(() => {
    filterSubmissions();
  }, [filterSubmissions]);

  const fetchKYCSubmissions = async () => {
    try {
      setLoading(true);
      
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      
      const { data: submissionsData, error, count } = await supabase
        .from('kyc_submissions')
        .select('*', { count: 'exact' })
        .range(offset, offset + ITEMS_PER_PAGE - 1)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching KYC submissions:', error);
        toast({
          title: "Error",
          description: "Failed to fetch KYC submissions",
          variant: "destructive",
        });
        return;
      }

      setKycSubmissions(submissionsData || []);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
      
      // Fetch documents and verification results for each submission
      await fetchSubmissionDetails(submissionsData || []);
      
    } catch (error) {
      console.error('Error fetching KYC submissions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch KYC submissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissionDetails = async (submissionsData: KYCSubmission[]) => {
    try {
      const documents: Record<string, KYCDocument[]> = {};
      const results: Record<string, KYCVerificationResult[]> = {};
      
      for (const submission of submissionsData) {
        const [{ data: documentsData }, { data: verificationsData }, { data: profileData }] = await Promise.all([
          supabase.from('documents').select('*').eq('user_id', submission.user_id),
          supabase.from('kyc_verifications').select('*').eq('user_id', submission.user_id),
           supabase.from('profiles').select('full_name, email, phone').eq('id', submission.user_id).maybeSingle(),
        ]);

        documents[submission.id] = documentsData || [];
        results[submission.id] = (verificationsData || []) as unknown as KYCVerificationResult[];
        if (profileData) {
          submission.user_profile = {
            full_name: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).full_name || '',
            email: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).email || '',
            phone: (profileData as { full_name?: string | null; email?: string | null; phone?: string | null }).phone || undefined,
          };
        }
      }
      
      setSubmissionDocuments(documents);
      setVerificationResults(results);
    } catch (error) {
      console.error('Error fetching submission details:', error);
    }
  };

  const filterSubmissions = () => {
    let filtered = kycSubmissions;

    if (searchQuery) {
      filtered = filtered.filter(submission =>
        submission.user_profile.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        submission.user_profile.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        submission.user_profile.phone?.includes(searchQuery)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(submission => submission.status === statusFilter);
    }

    if (levelFilter !== 'all') {
      filtered = filtered.filter(submission => submission.verification_level === levelFilter);
    }

    setFilteredSubmissions(filtered);
  };

  const updateKYCStatus = async (submissionId: string, status: string, notes?: string) => {
    try {
      const updateData: Partial<KYCSubmission> & { status: string; updated_at: string; reviewer_id?: string; reviewed_at?: string; verification_notes?: string } = {
        status,
        updated_at: new Date().toISOString()
      };

      if (notes) {
        updateData.verification_notes = notes;
      }

      if (status === 'approved' || status === 'rejected') {
        updateData.reviewer_id = 'current-user-id'; // Would be from auth context
        updateData.reviewed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('kyc_submissions')
        .update(updateData)
        .eq('id', submissionId);

      if (error) {
        throw error;
      }

      setKycSubmissions(kycSubmissions.map(submission => 
        submission.id === submissionId ? { ...submission, ...updateData } : submission
      ));

      toast({
        title: "Success",
        description: `KYC status updated to ${status}`,
      });
    } catch (error) {
      console.error('Error updating KYC status:', error);
      toast({
        title: "Error",
        description: "Failed to update KYC status",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      case 'pending': return 'bg-yellow-500';
      case 'under_review': return 'bg-blue-500';
      case 'submitted': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'under_review': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getVerificationLevelColor = (level: string) => {
    switch (level) {
      case 'enhanced': return 'bg-purple-500';
      case 'standard': return 'bg-blue-500';
      case 'basic': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const downloadDocument = async (doc: KYCDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from('buffr-documents')
        .download(doc.file_path);

      if (error) {
        throw error;
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Document downloaded successfully",
      });
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Error",
        description: "Failed to download document",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">KYC Management</h1>
          <p className="text-muted-foreground">
            Review KYC submissions and verify user identities
          </p>
        </div>
        <Button>
          <Shield className="w-4 h-4 mr-2" />
          KYC Reports
        </Button>
      </div>

      {/* Search and Filters */}
      <CardShell>
        <div className="pt-2">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="enhanced">Enhanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardShell>

      {/* KYC Submissions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CardShell>
            <div className="mb-4">
              <h2 className="text-xl font-semibold">KYC Submissions ({filteredSubmissions.length})</h2>
              <p className="text-sm text-muted-foreground">Review and manage KYC verification requests</p>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSubmissions.map((submission) => {
                  const documents = submissionDocuments[submission.id] || [];
                  const results = verificationResults[submission.id] || [];
                  return (
                    <div key={submission.id} className="border rounded-lg p-4 hover:bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Shield className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{submission.user_profile.full_name}</div>
                            <div className="text-sm text-muted-foreground">{submission.user_profile.email}</div>
                            <div className="text-sm text-muted-foreground flex items-center">
                              <FileText className="w-3 h-3 mr-1" />
                              {documents.length} documents submitted
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Submitted: {format(new Date(submission.submission_date), 'PPP')}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{submission.verification_level}</Badge>
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(submission.status)}`} />
                          {getStatusIcon(submission.status)}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl">
                              <DialogHeader>
                                <DialogTitle>KYC Review - {submission.user_profile.full_name}</DialogTitle>
                                <DialogDescription>
                                  Review KYC submission and verification results
                                </DialogDescription>
                              </DialogHeader>
                              <Tabs defaultValue="overview" className="w-full">
                                <TabsList>
                                  <TabsTrigger value="overview">Overview</TabsTrigger>
                                  <TabsTrigger value="documents">Documents</TabsTrigger>
                                  <TabsTrigger value="verification">Verification</TabsTrigger>
                                  <TabsTrigger value="actions">Actions</TabsTrigger>
                                </TabsList>
                                
                                <TabsContent value="overview" className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium">Applicant Name</label>
                                      <p className="text-sm text-muted-foreground">{submission.user_profile.full_name}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Email</label>
                                      <p className="text-sm text-muted-foreground">{submission.user_profile.email}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Phone</label>
                                      <p className="text-sm text-muted-foreground">{submission.user_profile.phone || 'Not provided'}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Verification Level</label>
                                      <p className="text-sm text-muted-foreground capitalize">{submission.verification_level}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Status</label>
                                      <div className="flex items-center space-x-2">
                                        {getStatusIcon(submission.status)}
                                        <span className="text-sm capitalize">{submission.status}</span>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Submission Date</label>
                                      <p className="text-sm text-muted-foreground">
                                        {format(new Date(submission.submission_date), 'PPP')}
                                      </p>
                                    </div>
                                    {submission.verification_notes && (
                                      <div className="col-span-2">
                                        <label className="text-sm font-medium">Verification Notes</label>
                                        <p className="text-sm text-muted-foreground">{submission.verification_notes}</p>
                                      </div>
                                    )}
                                  </div>
                                </TabsContent>
                                
                                <TabsContent value="documents" className="space-y-4">
                                  <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Submitted Documents ({documents.length})</h3>
                                    
                                    {documents.length > 0 ? (
                                      <div className="space-y-2">
                                        {documents.map((document) => (
                                          <div key={document.id} className="border rounded p-3">
                                            <div className="flex justify-between items-center">
                                              <div>
                                                <div className="font-medium">{document.document_type}</div>
                                                <div className="text-sm text-muted-foreground">{document.file_name}</div>
                                                <div className="text-sm text-muted-foreground">
                                                  Size: {(document.file_size / 1024 / 1024).toFixed(2)} MB
                                                </div>
                                              </div>
                                              <div className="flex items-center space-x-2">
                                                <Badge variant="outline">{document.verification_status}</Badge>
                                                <Button
                                                  variant="outline"
                                                  size="sm"
                                                  onClick={() => downloadDocument(document)}
                                                >
                                                  <Download className="w-3 h-3" />
                                                </Button>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-muted-foreground">No documents submitted</p>
                                    )}
                                  </div>
                                </TabsContent>
                                
                                <TabsContent value="verification" className="space-y-4">
                                  <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Verification Results ({results.length})</h3>
                                    
                                    {results.length > 0 ? (
                                      <div className="space-y-2">
                                        {results.map((result) => (
                                          <div key={result.id} className="border rounded p-3">
                                            <div className="flex justify-between items-center">
                                              <div>
                                                <div className="font-medium">{result.verification_type}</div>
                                                <div className="text-sm text-muted-foreground">
                                                  Confidence: {result.confidence_score}%
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                  Verified: {format(new Date(result.verified_at), 'PPP')}
                                                </div>
                                              </div>
                                              <div className="flex items-center space-x-2">
                                                <Badge variant={result.result === 'verified' ? "default" : "destructive"}>
                                                  {result.result}
                                                </Badge>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-muted-foreground">No verification results available</p>
                                    )}
                                  </div>
                                </TabsContent>
                                
                                <TabsContent value="actions" className="space-y-4">
                                  <div className="space-y-4">
                                    <div>
                                      <label className="text-sm font-medium">KYC Decision</label>
                                      <div className="flex space-x-2 mt-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => updateKYCStatus(submission.id, 'approved')}
                                          disabled={submission.status === 'approved'}
                                        >
                                          <Check className="w-4 h-4 mr-2" />
                                          Approve
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => updateKYCStatus(submission.id, 'rejected')}
                                          disabled={submission.status === 'rejected'}
                                        >
                                          <X className="w-4 h-4 mr-2" />
                                          Reject
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => updateKYCStatus(submission.id, 'under_review')}
                                          disabled={submission.status === 'under_review'}
                                        >
                                          <AlertCircle className="w-4 h-4 mr-2" />
                                          Under Review
                                        </Button>
                                      </div>
                                    </div>
                                    
                                    <div>
                                      <label className="text-sm font-medium">Quick Actions</label>
                                      <div className="flex space-x-2 mt-2">
                                        <Button variant="outline" size="sm">
                                          <FileText className="w-4 h-4 mr-2" />
                                          Request Documents
                                        </Button>
                                        <Button variant="outline" size="sm">
                                          <UserCheck className="w-4 h-4 mr-2" />
                                          Manual Verification
                                        </Button>
                                        <Button variant="outline" size="sm">
                                          <Download className="w-4 h-4 mr-2" />
                                          Export Report
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </TabsContent>
                              </Tabs>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {filteredSubmissions.length === 0 && !loading && (
                  <div role="alert" className="alert alert-info">
                    No KYC submissions found matching your criteria
                  </div>
                )}
              </div>
            )}
          </CardShell>
        </div>
        <div className="xl:col-span-4">
          <CardShell>
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Guidelines & Tips</h3>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                <li>Verify documents for clarity and authenticity.</li>
                <li>Capture manual verification notes when needed.</li>
                <li>Escalate suspicious activity to compliance.</li>
              </ul>
            </div>
          </CardShell>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default KYCManagement; 