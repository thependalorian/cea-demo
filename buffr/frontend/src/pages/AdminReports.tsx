/**
 * Admin Reports Page
 * For viewing analytics and reports
 * Location: /pages/AdminReports.tsx
 */

import React, { useEffect, useState } from "react";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { BarChart3, TrendingUp, Users, DollarSign, Loader } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";
import { supabase } from "@/lib/supabase";

const AdminReports = () => {
  const [stats, setStats] = useState<{ totalUsers?: number; totalApplications?: number; approvedLoans?: number; totalAmount?: number }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch user count
        const { count: userCount, error: userError } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // Fetch loan applications count
        const { count: applicationCount, error: appError } = await supabase
          .from('loan_applications')
          .select('*', { count: 'exact', head: true });

        // Fetch approved loans
        const { count: approvedCount, error: approvedError } = await supabase
          .from('loan_applications')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'approved');

        // Fetch total loan amount
        const { data: loanData, error: loanError } = await supabase
          .from('loan_applications')
          .select('loan_amount')
          .eq('status', 'approved');

        const totalAmount = loanData?.reduce((sum, loan) => sum + (loan.loan_amount || 0), 0) || 0;

        if (userError || appError || approvedError || loanError) {
          console.error('Error fetching stats:', { userError, appError, approvedError, loanError });
        } else {
          setStats({
            totalUsers: userCount || 0,
            totalApplications: applicationCount || 0,
            approvedLoans: approvedCount || 0,
            totalAmount: totalAmount
          });
        }
      } catch (error) {
        console.error('Error in fetchStats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading reports...</span>
          </div>
        </PageSection>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8">
      <PageSection>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Reports & Analytics</h1>
              <p className="text-muted-foreground mt-1">
                Buffr Lend performance metrics and insights
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <OnsenCard>
              <div className="p-6 text-center">
                <Users className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
            </OnsenCard>

            <OnsenCard>
              <div className="p-6 text-center">
                <BarChart3 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.totalApplications}</div>
                <div className="text-sm text-muted-foreground">Total Applications</div>
              </div>
            </OnsenCard>

            <OnsenCard>
              <div className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.approvedLoans}</div>
                <div className="text-sm text-muted-foreground">Approved Loans</div>
              </div>
            </OnsenCard>

            <OnsenCard>
              <div className="p-6 text-center">
                <DollarSign className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">NAD {stats.totalAmount?.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">Total Amount Lent</div>
              </div>
            </OnsenCard>
          </div>

          {/* Additional Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OnsenCard>
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4">Application Status</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Approved</span>
                    <span className="font-semibold text-green-600">{stats.approvedLoans}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pending</span>
                    <span className="font-semibold text-yellow-600">
                      {stats.totalApplications - stats.approvedLoans}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total</span>
                    <span className="font-semibold">{stats.totalApplications}</span>
                  </div>
                </div>
              </div>
            </OnsenCard>

            <OnsenCard>
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Approval Rate</span>
                    <span className="font-semibold text-green-600">
                      {stats.totalApplications > 0 
                        ? Math.round((stats.approvedLoans / stats.totalApplications) * 100) 
                        : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Loan</span>
                    <span className="font-semibold">
                      NAD {stats.approvedLoans > 0 
                        ? Math.round(stats.totalAmount / stats.approvedLoans).toLocaleString() 
                        : '0'}
                    </span>
                  </div>
                </div>
              </div>
            </OnsenCard>
          </div>
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default AdminReports;
