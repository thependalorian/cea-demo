/**
 * Payments Page
 * Allows users to make microloan repayments and view payment history
 * Location: /pages/Payments.tsx
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenList, OnsenListItem } from "@/components/ui/onsen-list";
import { CreditCard, Calendar, DollarSign, CheckCircle, Clock, Loader, AlertCircle } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const Payments = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  type ActiveLoan = { id: string; loan_amount?: number | null; monthly_payment?: number | null; next_payment_date?: string | null } | null;
  type Payment = { id: string; amount?: number | null; created_at: string };
  const [activeLoan, setActiveLoan] = useState<ActiveLoan>(null);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaymentData = async () => {
      if (!user) return;

      try {
        // Fetch active loan
        const { data: loans, error: loanError } = await supabase
          .from('loan_applications')
          .select('*')
          .eq('user_id', user.id)
          .in('status', ['approved', 'active'])
          .order('created_at', { ascending: false })
          .limit(1);

        if (loanError) {
          console.error('Error fetching active loan:', loanError);
        } else {
          setActiveLoan(loans?.[0] || null);
        }

        // Fetch payment history
        const { data: payments, error: paymentError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user.id)
          .eq('type', 'payment')
          .order('created_at', { ascending: false });

        if (paymentError) {
          console.error('Error fetching payment history:', paymentError);
        } else {
          setPaymentHistory(payments || []);
        }
      } catch (error) {
        console.error('Error in fetchPaymentData:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentData();
  }, [user]);

  const handleMakePayment = () => {
    // This would typically open a payment modal or redirect to payment gateway
    alert('Payment functionality would be integrated here');
  };

  if (loading) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading payment information...</span>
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
              <h1 className="text-3xl font-bold">Microloan Repayments</h1>
              <p className="text-muted-foreground mt-1">
                Manage your microloan repayments and payment history
              </p>
            </div>
          </div>

          {/* Active Loan Summary */}
          {activeLoan ? (
            <OnsenCard className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4">Current Microloan</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      NAD {activeLoan.loan_amount?.toLocaleString() || '0'}
                    </div>
                    <div className="text-sm text-green-700">Original Amount</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      NAD {activeLoan.monthly_payment?.toLocaleString() || '0'}
                    </div>
                    <div className="text-sm text-blue-700">Monthly Repayment</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {activeLoan.next_payment_date ? 
                        new Date(activeLoan.next_payment_date).toLocaleDateString() : 
                        'N/A'
                      }
                    </div>
                    <div className="text-sm text-purple-700">Next Payment Due</div>
                  </div>
                </div>
                <div className="mt-6 flex justify-center">
                  <OnsenButton 
                    type="primary" 
                    onClick={handleMakePayment}
                    className="px-8"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Make Repayment
                  </OnsenButton>
                </div>
              </div>
            </OnsenCard>
          ) : (
            <OnsenCard className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No active microloan</h3>
                <p className="text-muted-foreground mb-6">
                  You don't have any active microloans to repay at the moment.
                </p>
                <OnsenButton 
                  type="primary" 
                  onClick={() => navigate("/loan-application")}
                >
                  Apply for a Microloan
                </OnsenButton>
              </div>
            </OnsenCard>
          )}

          {/* Payment History */}
          <OnsenCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Payment History</h2>
              {paymentHistory.length > 0 ? (
                <OnsenList>
                  {paymentHistory.map((payment) => (
                    <OnsenListItem key={payment.id}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <div>
                            <div className="font-medium">
                              NAD {payment.amount?.toLocaleString() || '0'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(payment.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-green-600">
                            Completed
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ID: {payment.id}
                          </div>
                        </div>
                      </div>
                    </OnsenListItem>
                  ))}
                </OnsenList>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No payment history</h3>
                  <p className="text-muted-foreground">
                    Your payment history will appear here once you make repayments.
                  </p>
                </div>
              )}
            </div>
          </OnsenCard>

          {/* Payment Methods */}
          <OnsenCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Payment Methods</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="h-6 w-6 text-blue-500" />
                    <div>
                      <div className="font-medium">Bank Transfer</div>
                      <div className="text-sm text-muted-foreground">
                        Direct bank transfer to your account
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-6 w-6 text-green-500" />
                    <div>
                      <div className="font-medium">Mobile Money</div>
                      <div className="text-sm text-muted-foreground">
                        Pay via mobile money services
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </OnsenCard>
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default Payments;
