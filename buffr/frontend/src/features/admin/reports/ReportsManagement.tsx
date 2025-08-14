/**
 * Reports Management Component
 * 
 * Provides comprehensive reporting functionality for administrators.
 * Features:
 * - Generate financial reports
 * - View analytics and insights
 * - Export data for compliance
 * - Business intelligence dashboards
 * 
 * Location: /features/admin/reports/ReportsManagement.tsx
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { FileText, Download, BarChart3, TrendingUp, Users, DollarSign, Calendar, Filter, Eye, Download as DownloadIcon } from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface MonthlyDisbursement { month: string; amount: number }
interface StatusDistribution { status: string; count: number }
interface RevenueTrend { month: string; revenue: number }
interface UserGrowth { month: string; users: number }
interface LoanRow { id: string; created_at: string; loan_amount?: number | null; monthly_payment?: number | null; status?: string | null }

interface ReportData {
  totalLoans: number;
  totalAmount: number;
  activeLoans: number;
  pendingApplications: number;
  monthlyDisbursements: MonthlyDisbursement[];
  loanStatusDistribution: StatusDistribution[];
  revenueTrends: RevenueTrend[];
  userGrowth: UserGrowth[];
}

interface Report {
  id: string;
  title: string;
  report_type: string;
  generated_at: string;
  period_start: string;
  period_end: string;
  status: string;
  download_url?: string;
}

export const ReportsManagement = () => {
  const { toast } = useToast();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedReportType, setSelectedReportType] = useState('financial');

  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch loan statistics
      const { data: loanStats, error: loanError } = await supabase
        .from('loan_applications')
        .select('*');

      if (loanError) {
        console.error('Error fetching loan stats:', loanError);
        return;
      }

      // Calculate statistics
      const totalLoans = (loanStats as LoanRow[] | null)?.length || 0;
      const totalAmount = (loanStats as LoanRow[] | null)?.reduce((sum, loan) => sum + (loan.loan_amount || 0), 0) || 0;
      const activeLoans = (loanStats as LoanRow[] | null)?.filter(loan => loan.status === 'active').length || 0;
      const pendingApplications = (loanStats as LoanRow[] | null)?.filter(loan => loan.status === 'pending').length || 0;

      // Generate datasets
      const monthlyData = generateMonthlyData((loanStats as LoanRow[] | null) || []);
      const statusData = generateStatusDistribution((loanStats as LoanRow[] | null) || []);
      const revenueData = generateRevenueTrends((loanStats as LoanRow[] | null) || []);

      // Generate user growth data based on real profiles
      const seedUserData = generateUserGrowth();
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('created_at');
      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }
      const monthsAll = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul','Aug','Sep','Oct','Nov','Dec'];
      const userGrowth = (seedUserData || []).map((m) => {
        const index = monthsAll.indexOf(m.month);
        const count = (profiles || []).filter(p => new Date(p.created_at).getMonth() === index).length;
        return { ...m, users: count };
      });

      setReportData({
        totalLoans,
        totalAmount,
        activeLoans,
        pendingApplications,
        monthlyDisbursements: monthlyData,
        loanStatusDistribution: statusData,
        revenueTrends: revenueData,
        userGrowth
      });

    } catch (error) {
      console.error('Error fetching report data:', error);
      toast({
        title: "Error",
        description: "Failed to load report data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchReportData();
    void fetchReports();
  }, [selectedPeriod, fetchReportData]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      // Fetch loan statistics
      const { data: loanStats, error: loanError } = await supabase
        .from('loan_applications')
        .select('*');

      if (loanError) {
        console.error('Error fetching loan stats:', loanError);
        return;
      }

      // Calculate statistics
      const totalLoans = (loanStats as LoanRow[] | null)?.length || 0;
      const totalAmount = (loanStats as LoanRow[] | null)?.reduce((sum, loan) => sum + (loan.loan_amount || 0), 0) || 0;
      const activeLoans = (loanStats as LoanRow[] | null)?.filter(loan => loan.status === 'active').length || 0;
      const pendingApplications = (loanStats as LoanRow[] | null)?.filter(loan => loan.status === 'pending').length || 0;

      // Generate monthly disbursements data
      const monthlyData = generateMonthlyData((loanStats as LoanRow[] | null) || []);
      
      // Generate status distribution
      const statusData = generateStatusDistribution((loanStats as LoanRow[] | null) || []);
      
      // Generate revenue trends
      const revenueData = generateRevenueTrends((loanStats as LoanRow[] | null) || []);
      
      // Generate user growth data based on real profiles
      const seedUserData = generateUserGrowth();
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('created_at');
      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }
      const monthsAll = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul','Aug','Sep','Oct','Nov','Dec'];
      const userGrowth = (seedUserData || []).map((m) => {
        const index = monthsAll.indexOf(m.month);
        const count = (profiles || []).filter(p => new Date(p.created_at).getMonth() === index).length;
        return { ...m, users: count };
      });

      setReportData({
        totalLoans,
        totalAmount,
        activeLoans,
        pendingApplications,
        monthlyDisbursements: monthlyData,
        loanStatusDistribution: statusData,
        revenueTrends: revenueData,
        userGrowth
      });

    } catch (error) {
      console.error('Error fetching report data:', error);
      toast({
        title: "Error",
        description: "Failed to load report data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const { data: reportsData, error } = await supabase
        .from('reports')
        .select('*')
        .order('generated_at', { ascending: false });

      if (error) {
        console.error('Error fetching reports:', error);
        return;
      }

      setReports(reportsData || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const generateMonthlyData = (loans: LoanRow[]): MonthlyDisbursement[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      month,
      amount: loans
        .filter(loan => new Date(loan.created_at).getMonth() === index)
        .reduce((sum, loan) => sum + (loan.loan_amount || 0), 0)
    }));
  };

  const generateStatusDistribution = (loans: LoanRow[]): StatusDistribution[] => {
    const statuses = ['pending', 'approved', 'active', 'completed', 'rejected'];
    return statuses.map(status => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count: loans.filter(loan => loan.status === status).length
    })).filter(item => item.count > 0);
  };

  const generateRevenueTrends = (loans: LoanRow[]): RevenueTrend[] => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      revenue: loans
        .filter(loan => new Date(loan.created_at).getMonth() === index)
        .reduce((sum, loan) => sum + (loan.monthly_payment || 0), 0)
    }));
  };

  const generateUserGrowth = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month) => ({
      month,
      users: 0
    }));
  };

  const generateReport = async (type: string) => {
    try {
      const reportData = {
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${format(new Date(), 'PPP')}`,
        report_type: type,
        generated_at: new Date().toISOString(),
        period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        period_end: new Date().toISOString(),
        status: 'generated'
      };

      const { data: report, error } = await supabase
        .from('reports')
        .insert(reportData)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setReports(prev => [report, ...prev]);

      toast({
        title: "Report Generated",
        description: `${type} report has been generated successfully`,
      });
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      });
    }
  };

  const downloadReport = async (reportId: string) => {
    try {
      // In a real implementation, this would generate and download the report
      toast({
        title: "Download Started",
        description: "Report download has been initiated",
      });
    } catch (error) {
      console.error('Error downloading report:', error);
      toast({
        title: "Error",
        description: "Failed to download report",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NA', {
      style: 'currency',
      currency: 'NAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated': return 'bg-green-500';
      case 'processing': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Generate financial reports and view business analytics
          </p>
        </div>
        <div className="flex space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => generateReport(selectedReportType)}>
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {reportData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Loans</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reportData.totalLoans}</div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(reportData.totalAmount)} total disbursed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reportData.activeLoans}</div>
              <p className="text-xs text-muted-foreground">
                Currently active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reportData.pendingApplications}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Loan</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.totalLoans > 0 ? formatCurrency(reportData.totalAmount / reportData.totalLoans) : 'N$0'}
              </div>
              <p className="text-xs text-muted-foreground">
                Per application
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      {reportData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Disbursements</CardTitle>
              <CardDescription>Loan amounts disbursed by month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.monthlyDisbursements}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `N$${(value / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Amount']} />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loan Status Distribution</CardTitle>
              <CardDescription>Current loan application statuses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.loanStatusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="count"
                    label={({ status, count }) => `${status}: ${count}`}
                  >
                    {reportData.loanStatusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, 'Applications']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
              <CardDescription>Monthly revenue from loan payments</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportData.revenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `N$${(value / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value) => [formatCurrency(Number(value)), 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>User Growth</CardTitle>
              <CardDescription>New user registrations by month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [value, 'New Users']} />
                  <Bar dataKey="users" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Generated Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Generated Reports</CardTitle>
          <CardDescription>View and download previously generated reports</CardDescription>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No reports generated yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <h3 className="font-medium">{report.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Generated on {format(new Date(report.generated_at), 'PPP')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{report.report_type}</Badge>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(report.status)}`} />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadReport(report.id)}
                    >
                      <DownloadIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportsManagement; 