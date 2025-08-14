/**
 * Loan Details Page
 * Shows detailed information about a specific microloan
 * Location: /pages/LoanDetails.tsx
 */

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { ArrowLeft, FileText, Calendar, DollarSign, CheckCircle, XCircle, Clock, Loader } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const LoanDetails = () => {
  const navigate = useNavigate();
  const { loanId } = useParams();
  const { user } = useAuth();
  type Loan = {
    id: string;
    status: string;
    loan_amount?: number | null;
    interest_rate?: number | null;
    loan_term?: number | null;
    monthly_payment?: number | null;
    next_payment_date?: string | null;
    rejection_reason?: string | null;
    created_at: string;
    updated_at?: string | null;
  } | null;
  const [loan, setLoan] = useState<Loan>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoanDetails = async () => {
      if (!user || !loanId) return;

      try {
        const { data: loanData, error } = await supabase
          .from('loan_applications')
          .select('*')
          .eq('id', loanId)
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching loan details:', error);
          navigate('/loan-history');
          return;
        }

        setLoan(loanData);
      } catch (error) {
        console.error('Error in fetchLoanDetails:', error);
        navigate('/loan-history');
      } finally {
        setLoading(false);
      }
    };

    fetchLoanDetails();
  }, [user, loanId, navigate]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-6 w-6 text-red-500" />;
      case 'pending':
        return <Clock className="h-6 w-6 text-yellow-500" />;
      default:
        return <Clock className="h-6 w-6 text-gray-500" />;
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
            <span className="ml-2">Loading loan details...</span>
          </div>
        </PageSection>
      </PageContainer>
    );
  }

  if (!loan) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-2">Loan not found</h2>
            <p className="text-muted-foreground mb-4">
              The requested loan could not be found.
            </p>
            <OnsenButton onClick={() => navigate('/loan-history')}>
              Back to Loan History
            </OnsenButton>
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
          <div className="flex items-center space-x-4">
            <OnsenButton 
              type="outline" 
              onClick={() => navigate('/loan-history')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </OnsenButton>
            <div>
              <h1 className="text-3xl font-bold">Microloan Details</h1>
              <p className="text-muted-foreground mt-1">
                Loan ID: {loan.id}
              </p>
            </div>
          </div>

          {/* Status Card */}
          <OnsenCard className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(loan.status)}
                  <div>
                    <h2 className="text-xl font-semibold">
                      {loan.status?.charAt(0).toUpperCase() + loan.status?.slice(1)}
                    </h2>
                    <p className="text-muted-foreground">
                      Application submitted on {new Date(loan.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className={`text-lg font-semibold ${getStatusColor(loan.status)}`}>
                  NAD {loan.loan_amount?.toLocaleString() || '0'}
                </div>
              </div>
            </div>
          </OnsenCard>

          {/* Loan Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <OnsenCard>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Loan Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Loan Amount:</span>
                    <span className="font-medium">NAD {loan.loan_amount?.toLocaleString() || '0'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Interest Rate:</span>
                    <span className="font-medium">{loan.interest_rate || 'N/A'}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Loan Term:</span>
                    <span className="font-medium">{loan.loan_term || 'N/A'} months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Monthly Payment:</span>
                    <span className="font-medium">NAD {loan.monthly_payment?.toLocaleString() || '0'}</span>
                  </div>
                </div>
              </div>
            </OnsenCard>

            <OnsenCard>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Timeline</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <div className="font-medium">Application Submitted</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(loan.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  {loan.status !== 'pending' && (
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        loan.status === 'approved' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <div className="font-medium">
                          {loan.status === 'approved' ? 'Application Approved' : 'Application Reviewed'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {loan.updated_at ? new Date(loan.updated_at).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </OnsenCard>
          </div>

          {/* Actions */}
          {loan.status === 'approved' && (
            <OnsenCard>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Actions</h3>
                <div className="flex flex-wrap gap-4">
                  <OnsenButton 
                    type="primary" 
                    onClick={() => navigate('/payments')}
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Make Repayment
                  </OnsenButton>
                  <OnsenButton 
                    type="outline" 
                    onClick={() => navigate('/chat')}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Get Help
                  </OnsenButton>
                </div>
              </div>
            </OnsenCard>
          )}

          {loan.status === 'rejected' && (
            <OnsenCard className="bg-red-50 border-red-200">
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-red-800">Application Rejected</h3>
                <p className="text-red-700 mb-4">
                  {loan.rejection_reason || 'Your application was not approved at this time.'}
                </p>
                <div className="flex flex-wrap gap-4">
                  <OnsenButton 
                    type="primary" 
                    onClick={() => navigate('/loan-application')}
                  >
                    Apply Again
                  </OnsenButton>
                  <OnsenButton 
                    type="outline" 
                    onClick={() => navigate('/support')}
                  >
                    Contact Support
                  </OnsenButton>
                </div>
              </div>
            </OnsenCard>
          )}
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default LoanDetails;
