/**
 * CRM Dashboard Component
 * Purpose: Customer relationship management overview with analytics and insights
 * Functionality: Customer analytics, communication tracking, and business metrics
 * Location: Admin dashboard - CRM section
 */

import React, { useState } from 'react';
import {
  Users,
  TrendingUp,
  DollarSign,
  MessageSquare,
  Calendar,
  BarChart3,
  Target,
  Mail,
  Phone,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  useCRMDashboard, 
  useCustomerAnalytics, 
  useCustomerSegments 
} from '@/services/crm';

export const CRMDashboard = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedSegment, setSelectedSegment] = useState('all');

  const { data: dashboardData, isLoading: dashboardLoading, refetch } = useCRMDashboard({
    timeRange,
    segment: selectedSegment
  });

  const { data: customerAnalytics, isLoading: analyticsLoading } = useCustomerAnalytics('overall');

  // Note: Communication campaigns will use a different data structure
  const campaigns = [];
  const { data: segments, isLoading: segmentsLoading } = useCustomerSegments();

  const getSegmentBadgeVariant = (segment: string) => {
    switch (segment) {
      case 'VIP': return 'default';
      case 'HIGH_VALUE': return 'secondary';
      case 'RISK_CUSTOMER': return 'destructive';
      case 'NEW_CUSTOMER': return 'outline';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number) => `N$${amount.toLocaleString()}`;

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  const getRevenueData = () => {
    // Generate sample revenue data based on timeRange
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      revenue: dashboardData?.revenueThisPeriod ? 
        (dashboardData.revenueThisPeriod * (0.8 + Math.random() * 0.4)) / 6 :
        50000 + (index * 10000) + (Math.random() * 20000)
    }));
  };

  const getCustomerGrowthData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      customers: dashboardData?.totalCustomers ? 
        Math.floor((dashboardData.totalCustomers * (0.6 + (index * 0.1))) / 6) :
        100 + (index * 25) + Math.floor(Math.random() * 50)
    }));
  };

  if (dashboardLoading || analyticsLoading) {
    return (
      <div className="p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-0 pb-2">
                <div className="h-4 bg-gray-200 rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">CRM Dashboard</h1>
          <p className="text-gray-600">Customer relationship management and business analytics</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {dashboardData?.totalCustomers?.toLocaleString() || '0'}
            </div>
            <p className="text-xs text-gray-600">
              +{dashboardData?.newCustomersThisPeriod || 0} this period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Lifetime Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(dashboardData?.averageCustomerLifetimeValue || 0)}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.clvTrend === 'up' ? '↑' : '↓'} 
              {formatPercentage(dashboardData?.clvChangePercent || 0)} vs last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <MessageSquare className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {dashboardData?.activeCampaigns || 0}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.campaignEngagementRate || 0}% avg engagement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue This Period</CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(dashboardData?.revenueThisPeriod || 0)}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.revenueTrend === 'up' ? '↑' : '↓'} 
              {formatPercentage(dashboardData?.revenueChangePercent || 0)} vs last period
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="segments">Customer Segments</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Customer Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Customer Segments
                </CardTitle>
                <CardDescription>Distribution of customers by segment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {customerAnalytics?.segmentDistribution?.map((segment) => (
                    <div key={segment.segment} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={getSegmentBadgeVariant(segment.segment)}>
                          {segment.segment.replace('_', ' ')}
                        </Badge>
                        <span className="text-sm">{segment.count} customers</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {formatCurrency(segment.averageValue)}
                        </span>
                        <span className="text-xs text-gray-500">avg value</span>
                      </div>
                    </div>
                  )) || []}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Activities
                </CardTitle>
                <CardDescription>Latest customer interactions and milestones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData?.recentActivities?.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="mt-1">
                        {activity.type === 'email' && <Mail className="h-4 w-4 text-blue-500" />}
                        {activity.type === 'call' && <Phone className="h-4 w-4 text-green-500" />}
                        {activity.type === 'loan' && <DollarSign className="h-4 w-4 text-yellow-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-gray-600">{activity.customerName}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )) || []}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Key business indicators and trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Customer Acquisition Rate</span>
                    <span className="text-sm text-green-600">
                      +{formatPercentage(dashboardData?.customerAcquisitionRate || 0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${Math.min(dashboardData?.customerAcquisitionRate || 0, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Customer Retention Rate</span>
                    <span className="text-sm text-blue-600">
                      {formatPercentage(dashboardData?.customerRetentionRate || 0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${dashboardData?.customerRetentionRate || 0}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Campaign Success Rate</span>
                    <span className="text-sm text-purple-600">
                      {formatPercentage(dashboardData?.campaignSuccessRate || 0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full" 
                      style={{ width: `${dashboardData?.campaignSuccessRate || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Segments</CardTitle>
              <CardDescription>Detailed breakdown of customer segments and their characteristics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {segments?.map((segment) => (
                  <div key={segment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={getSegmentBadgeVariant(segment.name)}>
                          {segment.name.replace('_', ' ')}
                        </Badge>
                        <span className="font-medium">{segment.description}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {segment.count} customers • Avg Value: {formatCurrency(segment.averageValue)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Target className="h-3 w-3 mr-1" />
                        Target Campaign
                      </Button>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                )) || []}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Communication Campaigns</CardTitle>
              <CardDescription>Active and recent marketing campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns?.map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={campaign.status === 'ACTIVE' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                        <span className="font-medium">{campaign.name}</span>
                      </div>
                      <p className="text-sm text-gray-600">{campaign.description}</p>
                      <p className="text-xs text-gray-500">
                        Sent to: {campaign.recipientCount} customers • 
                        Open Rate: {formatPercentage(campaign.openRate || 0)} • 
                        Response Rate: {formatPercentage(campaign.responseRate || 0)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        View Report
                      </Button>
                      {campaign.status === 'ACTIVE' && (
                        <Button size="sm" variant="destructive">
                          Pause
                        </Button>
                      )}
                    </div>
                  </div>
                )) || []}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>Revenue performance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getRevenueData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `N$${(value / 1000).toFixed(0)}k`} />
                      <Tooltip 
                        formatter={(value) => [`N$${Number(value).toLocaleString()}`, 'Revenue']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        dot={{ fill: '#8884d8' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Customer Growth</CardTitle>
                <CardDescription>Customer acquisition and retention trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getCustomerGrowthData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value) => [value, 'New Customers']}
                      />
                      <Bar dataKey="customers" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CRMDashboard;