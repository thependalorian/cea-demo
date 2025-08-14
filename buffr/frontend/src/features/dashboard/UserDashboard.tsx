import React, { useEffect, useState } from "react";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PlusCircle, CreditCard, FileText, AlertCircle, Wallet, Loader } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/lib/supabase";
import LoanStatusCard from "@/components/LoanStatusCard";

interface UserDashboardProps {
  userName?: string;
  userProfile?: { credit_limit?: number; kyc_status?: string } | null;
}

export const UserDashboard = ({ userName, userProfile }: UserDashboardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const displayName = userName || user?.user_metadata?.full_name || "User";
  
  // State for real user data
  type LoanApplication = {
    id: string;
    status: string;
    loan_amount?: number | null;
    monthly_payment?: number | null;
    next_payment_date?: string | null;
    amount_paid?: number | null;
    created_at: string;
  };
  type Transaction = { id: string; type: string; amount?: number | null; created_at: string };
  const [userData, setUserData] = useState<{ loanApplications: LoanApplication[]; transactions: Transaction[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;

      try {
        // Fetch user's loan applications and other data
        const { data: loanApplications, error: loanError } = await supabase
          .from('loan_applications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (loanError) {
          console.error('Error fetching loan applications:', loanError);
        }

        // Fetch user's transactions
        const { data: transactions, error: transactionError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (transactionError) {
          console.error('Error fetching transactions:', transactionError);
        }

        setUserData({
          loanApplications: loanApplications || [],
          transactions: transactions || [],
        });

      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // Calculate real data from user's loan applications
  const activeLoan = userData?.loanApplications?.find((loan) => 
    loan.status === 'approved' || loan.status === 'active'
  );

  const hasActiveLoan = !!activeLoan;
  const nextPaymentDue = activeLoan?.next_payment_date || null;
  const nextPaymentAmount = activeLoan?.monthly_payment || 0;
  const totalLoanAmount = activeLoan?.loan_amount || 0;
  const amountPaid = activeLoan?.amount_paid || 0;
  const paymentProgress = totalLoanAmount > 0 ? (amountPaid / totalLoanAmount) * 100 : 0;
  const availableCreditLimit = userProfile?.credit_limit || 0;
  const hasPendingDocuments = userProfile?.kyc_status !== 'verified';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-4" />
          <div className="animate-pulse">Loading your dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-buffr-foreground">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {displayName}</h1>
          <p className="text-muted-foreground mt-1">Your microloan dashboard</p>
        </div>
        <OnsenButton type="primary" onClick={() => navigate("/loan-application")} className="space-x-2">
          <PlusCircle className="h-4 w-4" />
          <span>Apply for Microloan</span>
        </OnsenButton>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
        <OnsenCard className="bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
          <div className="pb-2">
            <div className="text-sm font-medium text-buffr-muted-foreground">
              Available for Microloan
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold">
              NAD {availableCreditLimit.toLocaleString()}
            </div>
            <p className="text-xs text-buffr-muted-foreground mt-1">
              AI-powered credit assessment for financial inclusion
            </p>
          </div>
        </OnsenCard>
        </div>

        <div className="md:col-span-4">
          <LoanStatusCard
            loanData={activeLoan}
            hasActiveLoan={hasActiveLoan}
            nextPaymentDue={nextPaymentDue}
            nextPaymentAmount={nextPaymentAmount}
            totalLoanAmount={totalLoanAmount}
            amountPaid={amountPaid}
            paymentProgress={paymentProgress}
          />
        </div>

        <div className="md:col-span-4">
        {hasPendingDocuments ? (
          <OnsenCard className="border-buffr-warning bg-buffr-card text-buffr-foreground shadow-buffr-sm">
            <div className="pb-2">
              <div className="text-sm font-medium text-buffr-muted-foreground flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 text-buffr-warning" />
                Action Required
              </div>
            </div>
            <div>
              <div className="text-lg font-semibold">
                Document Verification Pending
              </div>
              <p className="text-xs text-buffr-muted-foreground mt-1">
                Please upload your missing documents to complete your profile
              </p>
              <OnsenButton type="primary" className="w-full mt-4" onClick={() => navigate("/kyc")}>
                Upload Documents
              </OnsenButton>
            </div>
          </OnsenCard>
        ) : (
          <OnsenCard className="bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
            <div className="pb-2">
              <div className="text-sm font-medium text-buffr-muted-foreground">
                KYC Status
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                Verified
              </div>
              <p className="text-xs text-buffr-muted-foreground mt-1">
                All documents have been approved
              </p>
            </div>
          </OnsenCard>
        )}
        </div>
      </div>

      {hasActiveLoan && (
        <OnsenCard className="bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
          <div>
            <div className="text-lg font-semibold">Current Microloan Progress</div>
            <div className="text-buffr-muted-foreground text-sm">Loan ID: {activeLoan?.id || 'N/A'}</div>
          </div>
          <div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Microloan Amount: NAD {totalLoanAmount.toLocaleString()}</span>
                <span>Repaid: NAD {amountPaid.toLocaleString()}</span>
              </div>
              <Progress value={paymentProgress} className="h-2 bg-buffr-secondary" />
              <div className="flex justify-between text-sm text-buffr-muted-foreground">
                <span>0%</span>
                <span>{paymentProgress.toFixed(0)}% Repaid</span>
                <span>100%</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-buffr-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Microloan Amount</div>
                  <div className="font-semibold">NAD {totalLoanAmount.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-buffr-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Monthly Repayment</div>
                  <div className="font-semibold">NAD {nextPaymentAmount.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-buffr-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Loan Agreement</div>
                  <OnsenButton type="outline" size="small" className="p-0 h-auto text-buffr-primary">View Document</OnsenButton>
                </div>
              </div>
            </div>
          </div>
        </OnsenCard>
      )}

      {/* Buffr Lend Mission */}
      <OnsenCard className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <div className="text-center space-y-4">
          <div className="text-4xl">🏦</div>
          <h3 className="text-xl font-bold text-blue-900">Buffr Lend - Financial Inclusion</h3>
          <p className="text-blue-700">
            Empowering Millennials and Gen Z in Namibia with affordable microloans. 
            Our AI-powered platform makes credit accessible to the underserved.
          </p>
          <div className="flex justify-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>AI Credit Scoring</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Low-Cost Loans</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Financial Growth</span>
            </div>
          </div>
        </div>
      </OnsenCard>

      {/* Secondary content area */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
        <OnsenCard className="bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
          <div>
            <div className="text-lg font-semibold">Recent Activity</div>
            <div className="text-buffr-muted-foreground text-sm">Your recent account activity</div>
          </div>
          <div>
            <div className="space-y-4">
              {userData?.transactions?.slice(0, 3).map((transaction, index) => (
                <div key={transaction.id} className="flex justify-between items-center border-b border-buffr-border pb-2">
                  <div>
                    <div className="font-medium">{transaction.type}</div>
                    <div className="text-sm text-buffr-muted-foreground">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className={`font-semibold ${
                    transaction.type === 'payment' ? 'text-buffr-success' : 'text-buffr-primary'
                  }`}>
                    NAD {transaction.amount?.toLocaleString() || '0'}
                  </div>
                </div>
              ))}
              {(!userData?.transactions || userData.transactions.length === 0) && (
                <div className="text-center text-buffr-muted-foreground py-4">
                  No recent activity
                </div>
              )}
              <OnsenButton type="outline" className="w-full border-buffr-border text-buffr-foreground">View All Activity</OnsenButton>
            </div>
          </div>
        </OnsenCard>
        </div>

        <div className="md:col-span-5">
        <OnsenCard className="bg-buffr-card text-buffr-foreground border-buffr-border shadow-buffr-sm">
          <div>
            <div className="text-lg font-semibold">Microloan Actions</div>
            <div className="text-buffr-muted-foreground text-sm">Manage your microloan journey</div>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-4">
              <OnsenButton type="outline" className="h-20 flex flex-col border-buffr-border text-buffr-foreground" onClick={() => navigate("/loan-history")}>
                <FileText className="h-6 w-6 mb-1 text-buffr-muted-foreground" />
                <span>Loan History</span>
              </OnsenButton>
              <OnsenButton type="outline" className="h-20 flex flex-col border-buffr-border text-buffr-foreground" onClick={() => navigate("/payments")}>
                <CreditCard className="h-6 w-6 mb-1 text-buffr-muted-foreground" />
                <span>Make Repayment</span>
              </OnsenButton>
              <OnsenButton type="outline" className="h-20 flex flex-col border-buffr-border text-buffr-foreground" onClick={() => navigate("/loan-application")}>
                <PlusCircle className="h-6 w-6 mb-1 text-buffr-muted-foreground" />
                <span>New Microloan</span>
              </OnsenButton>
              <OnsenButton type="outline" className="h-20 flex flex-col border-buffr-border text-buffr-foreground" onClick={() => navigate("/support")}>
                <AlertCircle className="h-6 w-6 mb-1 text-buffr-muted-foreground" />
                <span>Support</span>
              </OnsenButton>
            </div>
          </div>
        </OnsenCard>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;