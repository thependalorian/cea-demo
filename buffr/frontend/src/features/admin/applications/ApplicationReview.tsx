import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  Building,
  CreditCard,
  FileText
} from 'lucide-react';
import { useAllLoans, useLoan, useApproveLoanApplication, useRejectLoanApplication } from '@/services/loans';
import { toast } from 'sonner';

interface LoanApplication {
  id: string;
  serialNumber: string;
  applicantName: string;
  email: string;
  phone: string;
  company: string;
  loanAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  createdAt: string;
  netPay: number;
  maxEligible: number;
}

export const ApplicationReview: React.FC = () => {
  const [activeQueue, setActiveQueue] = useState('pending');
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [interestRate, setInterestRate] = useState('15');
  const [notes, setNotes] = useState('');

  const { data: loans, isLoading } = useAllLoans();
  const { data: selectedLoan } = useLoan(selectedApplication);
  const approveMutation = useApproveLoanApplication();
  const rejectMutation = useRejectLoanApplication();

  const mockApplications: LoanApplication[] = [
    {
      id: '1',
      serialNumber: 'BF20250813-L000001',
      applicantName: 'John Doe',
      email: 'john.doe@nampower.com.na',
      phone: '+264 81 123 4567',
      company: 'NamPower',
      loanAmount: 3500,
      status: 'pending',
      createdAt: '2025-08-13T10:30:00Z',
      netPay: 12000,
      maxEligible: 4000
    },
    {
      id: '2',
      serialNumber: 'BF20250813-L000002',
      applicantName: 'Mary Smith',
      email: 'mary.smith@bankwindhoek.com.na',
      phone: '+264 81 234 5678',
      company: 'Bank Windhoek',
      loanAmount: 2800,
      status: 'approved',
      createdAt: '2025-08-13T09:15:00Z',
      netPay: 15000,
      maxEligible: 5000
    },
    {
      id: '3',
      serialNumber: 'BF20250813-L000003',
      applicantName: 'Peter Jones',
      email: 'peter.jones@telecom.na',
      phone: '+264 81 345 6789',
      company: 'Telecom Namibia',
      loanAmount: 4200,
      status: 'under_review',
      createdAt: '2025-08-13T08:45:00Z',
      netPay: 18000,
      maxEligible: 6000
    }
  ];

  const filteredApplications = mockApplications.filter(app => {
    const matchesQueue = activeQueue === 'all' || app.status === activeQueue;
    const matchesSearch = searchTerm === '' || 
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesQueue && matchesSearch;
  });

  const calculateLoanTerms = (loanAmount: number) => {
    const loanAdvanced = loanAmount;
    const namfisaLevy = loanAmount * 0.01; // 1%
    const stampDuty = 5.00;
    const collectionDisbursementFee = 15.00;
    const totalPrincipal = loanAdvanced + namfisaLevy + stampDuty + collectionDisbursementFee;
    const interest = loanAdvanced * 0.15; // 15% of loan advanced only
    const totalPayable = totalPrincipal + interest;

    return {
      loanAdvanced,
      namfisaLevy,
      stampDuty,
      collectionDisbursementFee,
      totalPrincipal,
      interest,
      totalPayable
    };
  };

  const handleApprove = async () => {
    if (!selectedApplication) return;
    
    try {
      await approveMutation.mutateAsync(selectedApplication);
      toast.success('Application approved successfully');
      setNotes('');
    } catch (error) {
      toast.error('Failed to approve application');
    }
  };

  const handleReject = async () => {
    if (!selectedApplication || !notes.trim()) {
      toast.error('Rejection notes are required');
      return;
    }
    
    try {
      await rejectMutation.mutateAsync(selectedApplication);
      toast.success('Application rejected');
      setNotes('');
    } catch (error) {
      toast.error('Failed to reject application');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getQueueCount = (status: string) => {
    return mockApplications.filter(app => app.status === status).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Loan Applications</h2>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Search by ID, email, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-80"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Queue Tabs */}
      <Tabs value={activeQueue} onValueChange={setActiveQueue}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending ({getQueueCount('pending')})
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Approved ({getQueueCount('approved')})
          </TabsTrigger>
          <TabsTrigger value="rejected" className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            Rejected ({getQueueCount('rejected')})
          </TabsTrigger>
          <TabsTrigger value="under_review" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Under Review ({getQueueCount('under_review')})
          </TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Applications List */}
          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle>Applications Queue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredApplications.map((app) => (
                  <div
                    key={app.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedApplication === app.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => setSelectedApplication(app.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{app.applicantName}</h4>
                      <Badge className={getStatusColor(app.status)}>
                        {app.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-600 space-y-1">
                      <p>{app.serialNumber}</p>
                      <p>{app.company} • N${app.loanAmount.toLocaleString()}</p>
                      <p>{new Date(app.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Application Details */}
          <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedApplication ? (
                <div className="space-y-6">
                  {(() => {
                    const app = mockApplications.find(a => a.id === selectedApplication);
                    if (!app) return null;
                    
                    const loanTerms = calculateLoanTerms(app.loanAmount);
                    
                    return (
                      <>
                        {/* Applicant Info */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-lg font-semibold">
                            <User className="h-5 w-5" />
                            Applicant Information
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <Label className="text-slate-600">Full Name</Label>
                              <p className="font-medium">{app.applicantName}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Email</Label>
                              <p className="font-medium">{app.email}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Phone</Label>
                              <p className="font-medium">{app.phone}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Serial Number</Label>
                              <p className="font-medium">{app.serialNumber}</p>
                            </div>
                          </div>
                        </div>

                        {/* Employer Info */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-lg font-semibold">
                            <Building className="h-5 w-5" />
                            Employer Information
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <Label className="text-slate-600">Company</Label>
                              <p className="font-medium">{app.company}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Net Pay</Label>
                              <p className="font-medium">N${app.netPay.toLocaleString()}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Max Eligible (1/3)</Label>
                              <p className="font-medium">N${app.maxEligible.toLocaleString()}</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Salary Deduction</Label>
                              <p className="font-medium text-green-600">✓ Verified</p>
                            </div>
                          </div>
                        </div>

                        {/* Loan Details */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-lg font-semibold">
                            <CreditCard className="h-5 w-5" />
                            Loan Breakdown
                          </div>
                          <div className="bg-slate-50 p-4 rounded-lg space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Loan Advanced [1]:</span>
                              <span className="font-medium">N${loanTerms.loanAdvanced.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>NAMFISA Levy [2] (1%):</span>
                              <span className="font-medium">N${loanTerms.namfisaLevy.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Stamp Duty [3]:</span>
                              <span className="font-medium">N${loanTerms.stampDuty.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Collection & Disbursement [4]:</span>
                              <span className="font-medium">N${loanTerms.collectionDisbursementFee.toFixed(2)}</span>
                            </div>
                            <hr className="my-2" />
                            <div className="flex justify-between font-semibold">
                              <span>Total Principal [1+2+3+4]:</span>
                              <span>N${loanTerms.totalPrincipal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Interest [5] (15% of [1]):</span>
                              <span className="font-medium">N${loanTerms.interest.toFixed(2)}</span>
                            </div>
                            <hr className="my-2" />
                            <div className="flex justify-between font-bold text-lg">
                              <span>Total Payable:</span>
                              <span>N${loanTerms.totalPayable.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>

                        {/* KYC Status */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-lg font-semibold">
                            <FileText className="h-5 w-5" />
                            KYC Status
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <Label className="text-slate-600">Identity Document</Label>
                              <p className="font-medium text-green-600">✓ Verified</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Proof of Income</Label>
                              <p className="font-medium text-green-600">✓ Verified</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Bank Statement</Label>
                              <p className="font-medium text-green-600">✓ Verified</p>
                            </div>
                            <div>
                              <Label className="text-slate-600">Credit Check</Label>
                              <p className="font-medium text-yellow-600">⏳ Pending</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        {app.status === 'pending' && (
                          <div className="space-y-4 pt-4 border-t">
                            <div>
                              <Label htmlFor="interestRate">Interest Rate (%)</Label>
                              <Input
                                id="interestRate"
                                type="number"
                                value={interestRate}
                                onChange={(e) => setInterestRate(e.target.value)}
                                min="10"
                                max="30"
                                step="0.1"
                                className="mt-1"
                              />
                            </div>
                            
                            <div>
                              <Label htmlFor="notes">Notes</Label>
                              <Textarea
                                id="notes"
                                placeholder="Add notes (required for rejection)..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="mt-1"
                                rows={3}
                              />
                            </div>

                            <div className="flex gap-3">
                              <Button 
                                onClick={handleApprove}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                                disabled={approveMutation.isPending}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                              <Button 
                                onClick={handleReject}
                                variant="destructive"
                                className="flex-1"
                                disabled={rejectMutation.isPending || !notes.trim()}
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select an application to view details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Tabs>
    </div>
  );
};