/**
 * Loan History Page
 * Displays user's microloan history and past applications
 * Location: /pages/LoanHistory.tsx
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenList, OnsenListItem } from "@/components/ui/onsen-list";
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, Loader } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const LoanHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  type Loan = { id: string; status: string; loan_amount?: number | null; created_at: string };
  const [loanHistory, setLoanHistory] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoanHistory = async () => {
      if (!user) return;

      try {
        const { data: loans, error } = await supabase
          .from('loan_applications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching loan history:', error);
        } else {
          setLoanHistory(loans || []);
        }
      } catch (error) {
        console.error('Error in fetchLoanHistory:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLoanHistory();
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-600';
      case 'rejected':
        return 'text-red-600';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading loan history...</span>
          </div>
        </PageSection>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8">
      <PageSection>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Microloan History</h1>
              <p className="text-muted-foreground mt-1">
                Track your microloan applications and repayments
              </p>
            </div>
            <OnsenButton 
              type="primary" 
              onClick={() => navigate("/loan-application")}
            >
              Apply for New Microloan
            </OnsenButton>
          </div>

          {/* Summary Card */}
          <OnsenCard className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-900">
                  {loanHistory.length}
                </div>
                <div className="text-sm text-blue-700">Total Applications</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {loanHistory.filter(loan => loan.status === 'approved').length}
                </div>
                <div className="text-sm text-green-700">Approved</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {loanHistory.filter(loan => loan.status === 'pending').length}
                </div>
                <div className="text-sm text-yellow-700">Pending</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {loanHistory.filter(loan => loan.status === 'rejected').length}
                </div>
                <div className="text-sm text-red-700">Rejected</div>
              </div>
            </div>
          </OnsenCard>

          {/* Loan History List */}
          {loanHistory.length > 0 ? (
            <OnsenCard>
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Applications</h2>
                <OnsenList>
                  {loanHistory.map((loan) => (
                    <OnsenListItem 
                      key={loan.id}
                      onClick={() => navigate(`/loan-details/${loan.id}`)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(loan.status)}
                          <div>
                            <div className="font-medium">
                              NAD {loan.loan_amount?.toLocaleString() || '0'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Applied on {new Date(loan.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-medium ${getStatusColor(loan.status)}`}>
                            {loan.status?.charAt(0).toUpperCase() + loan.status?.slice(1)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {loan.id}
                          </div>
                        </div>
                      </div>
                    </OnsenListItem>
                  ))}
                </OnsenList>
              </div>
            </OnsenCard>
          ) : (
            <OnsenCard>
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No microloan history yet</h3>
                <p className="text-muted-foreground mb-6">
                  You haven't applied for any microloans yet. Start your financial journey today!
                </p>
                <OnsenButton 
                  type="primary" 
                  onClick={() => navigate("/loan-application")}
                >
                  Apply for Your First Microloan
                </OnsenButton>
              </div>
            </OnsenCard>
          )}
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default LoanHistory;
