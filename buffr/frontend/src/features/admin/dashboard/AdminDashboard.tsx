import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLoanAnalytics, useQuickStats } from '@/services/loans';
import { AMLDashboard } from '@/features/admin/aml/AMLDashboard';
import { CRMDashboard } from '@/features/admin/crm/CRMDashboard';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export const AdminDashboard: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState('applications');
  const { data: analytics, isLoading: analyticsLoading } = useLoanAnalytics('30d');
  const { data: quickStats, isLoading: statsLoading } = useQuickStats();

  const monthlyDisbursements = [
    { month: 'Jan', amount: 45000 },
    { month: 'Feb', amount: 52000 },
    { month: 'Mar', amount: 48000 },
    { month: 'Apr', amount: 61000 },
    { month: 'May', amount: 55000 },
    { month: 'Jun', amount: 67000 },
  ];

  const applicationStatus = [
    { name: 'Approved', value: 156, color: '#10B981' },
    { name: 'Pending', value: 23, color: '#F59E0B' },
    { name: 'Rejected', value: 8, color: '#EF4444' },
    { name: 'Under Review', value: 12, color: '#6B7280' },
  ];

  if (analyticsLoading || statsLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Applications</p>
                <p className="text-2xl font-bold text-slate-900">{quickStats?.pendingApplications || 247}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+12% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Loans</p>
                <p className="text-2xl font-bold text-slate-900">{quickStats?.activeLoanCount || 89}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Disbursed</p>
                <p className="text-2xl font-bold text-slate-900">N${quickStats?.totalDisbursed?.toLocaleString() || '1,200,000'}</p>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+15% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Collection Rate</p>
                <p className="text-2xl font-bold text-slate-900">{quickStats?.collectionRate || '96.8'}%</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+2.1% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle>Monthly Disbursements</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyDisbursements}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`N$${value.toLocaleString()}`, 'Amount']} />
                <Bar dataKey="amount" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle>Application Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {applicationStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Sub-tabs */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle>Detailed Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="collections">Collections</TabsTrigger>
              <TabsTrigger value="aml">AML</TabsTrigger>
              <TabsTrigger value="crm">CRM</TabsTrigger>
            </TabsList>

            <TabsContent value="applications" className="mt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="font-semibold text-green-900">Approved</p>
                      <p className="text-2xl font-bold text-green-600">156</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-600" />
                    <div>
                      <p className="font-semibold text-yellow-900">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600">23</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg">
                    <XCircle className="h-8 w-8 text-red-600" />
                    <div>
                      <p className="font-semibold text-red-900">Rejected</p>
                      <p className="text-2xl font-bold text-red-600">8</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h4 className="text-lg font-semibold mb-4">Recent Applications</h4>
                  <div className="space-y-3">
                    {[
                      { id: 'BF20250813-L000001', name: 'John Doe', company: 'NamPower', amount: 'N$3,500', status: 'pending' },
                      { id: 'BF20250813-L000002', name: 'Mary Smith', company: 'Bank Windhoek', amount: 'N$2,800', status: 'approved' },
                      { id: 'BF20250813-L000003', name: 'Peter Jones', company: 'Telecom Namibia', amount: 'N$4,200', status: 'under_review' },
                    ].map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="font-medium">{app.name}</p>
                            <p className="text-sm text-slate-600">{app.id} • {app.company}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{app.amount}</span>
                          <Badge variant={app.status === 'approved' ? 'default' : app.status === 'pending' ? 'secondary' : 'outline'}>
                            {app.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="collections" className="mt-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold">Collection Performance by Company</h4>
                <div className="space-y-3">
                  {[
                    { company: 'NamPower', totalLoans: 45, collected: 43, rate: 95.6 },
                    { company: 'Bank Windhoek', totalLoans: 32, collected: 31, rate: 96.9 },
                    { company: 'Telecom Namibia', totalLoans: 28, collected: 27, rate: 96.4 },
                    { company: 'Standard Bank', totalLoans: 21, collected: 20, rate: 95.2 },
                  ].map((company) => (
                    <div key={company.company} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium">{company.company}</p>
                        <p className="text-sm text-slate-600">{company.totalLoans} total loans</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">{company.rate}%</p>
                        <p className="text-sm text-slate-600">{company.collected}/{company.totalLoans} collected</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="aml" className="mt-6">
              <AMLDashboard />
            </TabsContent>

            <TabsContent value="crm" className="mt-6">
              <CRMDashboard />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};