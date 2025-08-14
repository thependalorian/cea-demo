import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CreditCard, 
  FileText, 
  User as UserIcon, 
  Download, 
  Upload,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLoanHistory } from '@/features/loans/hooks/useLoanHistory';
import { useKYC } from '@/features/kyc/hooks/useKYC';
import { useDocuments } from '@/features/documents/hooks/useDocuments';

export const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: loans = [], isLoading: loansLoading } = useLoanHistory();
  const { data: kycStatus } = useKYC();
  const { data: documents = [] } = useDocuments();

  type Loan = { status?: string; amount?: number; loan_amount?: number; nextPaymentDate?: string; next_payment_date?: string; remainingBalance?: number };
  const activeLoan = (loans as Loan[])?.find((loan) => loan.status === 'active');
  const pendingApplications = (loans as Loan[])?.filter((loan) => loan.status === 'pending') || [];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.user_metadata?.full_name || user?.email || 'there'}!
        </h1>
        <p className="text-blue-100">
          Manage your loans, documents, and profile all in one place.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Loan</p>
                <p className="text-2xl font-bold">
                  {activeLoan ? `N$${activeLoan.amount?.toLocaleString?.() || activeLoan.loan_amount?.toLocaleString?.() || '—'}` : 'None'}
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">KYC Status</p>
                <div className="flex items-center gap-2 mt-1">
                  {kycStatus?.status === 'approved' ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Verified</span>
                    </>
                  ) : kycStatus?.status === 'pending' ? (
                    <>
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-600">Pending</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium text-red-600">Required</span>
                    </>
                  )}
                </div>
              </div>
              <UserIcon className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Documents</p>
                <p className="text-2xl font-bold">{documents?.length || 0}</p>
              </div>
              <FileText className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button className="h-20 flex-col gap-2" variant="outline">
              <CreditCard className="h-6 w-6" />
              <span>Apply for Loan</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <Upload className="h-6 w-6" />
              <span>Upload Documents</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <Download className="h-6 w-6" />
              <span>Download Agreement</span>
            </Button>
            <Button className="h-20 flex-col gap-2" variant="outline">
              <UserIcon className="h-6 w-6" />
              <span>Update Profile</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loan Status */}
        <Card>
          <CardHeader>
            <CardTitle>Loan Status</CardTitle>
          </CardHeader>
          <CardContent>
            {activeLoan ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Loan Amount:</span>
                  <span className="font-semibold">N${(activeLoan.amount || activeLoan.loan_amount)?.toLocaleString?.()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Next Payment:</span>
                  <span className="font-semibold">{activeLoan.nextPaymentDate || activeLoan.next_payment_date || '—'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Remaining Balance:</span>
                  <span className="font-semibold">N${activeLoan.remainingBalance?.toLocaleString?.() || '—'}</span>
                </div>
                <Button className="w-full">View Loan Details</Button>
              </div>
            ) : pendingApplications.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <span>Application Under Review</span>
                </div>
                <p className="text-sm text-slate-600">
                  Your loan application is being processed. We'll notify you once approved.
                </p>
                <Button variant="outline" className="w-full">View Application</Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 mb-4">No active loans</p>
                <Button>Apply for Your First Loan</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Documents */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Documents</CardTitle>
          </CardHeader>
          <CardContent>
            {documents && documents.length > 0 ? (
              <div className="space-y-3">
                {documents.slice(0, 5).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-slate-600" />
                      <div>
                        <p className="font-medium text-sm">{doc.file_name || doc.name}</p>
                        <p className="text-xs text-slate-500">{new Date(doc.created_at || doc.uploadedAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" className="w-full">View All Documents</Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 mb-4">No documents uploaded</p>
                <Button>Upload Documents</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserDashboard;
