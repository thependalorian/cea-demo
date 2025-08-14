/**
 * Transaction Monitoring Component
 * Purpose: Real-time transaction monitoring interface
 * Functionality: Risk score visualization, trend analysis, and monitoring rules management
 * Location: Admin dashboard - AML Transaction Monitoring section
 */

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Filter,
  Search,
  RefreshCw,
  Settings,
  Download,
  Eye,
  Flag
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTransactionMonitoring, useAMLAlerts } from '@/services/aml';
import AMLRulesManagement from './AMLRulesManagement';

export const TransactionMonitoring = () => {
  const [timeRange, setTimeRange] = useState('24h');
  const [riskFilter, setRiskFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: monitoringData, isLoading: monitoringLoading, refetch } = useTransactionMonitoring({
    riskScoreMin: riskFilter === 'high' ? 80 : riskFilter === 'medium' ? 60 : undefined,
    limit: 100
  });

  const { data: alerts, isLoading: alertsLoading } = useAMLAlerts();

  const getRiskBadgeVariant = (riskScore: number) => {
    if (riskScore >= 80) return 'destructive';
    if (riskScore >= 60) return 'default';
    if (riskScore >= 40) return 'secondary';
    return 'outline';
  };

  const getRiskLevel = (riskScore: number) => {
    if (riskScore >= 80) return 'HIGH';
    if (riskScore >= 60) return 'MEDIUM';
    if (riskScore >= 40) return 'LOW';
    return 'MINIMAL';
  };

  const formatCurrency = (amount: number) => `N$${amount.toLocaleString()}`;

  const getRiskDistributionData = () => {
    if (!monitoringData || monitoringData.length === 0) {
      return [
        { riskLevel: 'Low (0-39)', count: 0 },
        { riskLevel: 'Medium (40-69)', count: 0 },
        { riskLevel: 'High (70-89)', count: 0 },
        { riskLevel: 'Critical (90+)', count: 0 }
      ];
    }

    const distribution = {
      low: monitoringData.filter(t => (t.risk_score || 0) < 40).length,
      medium: monitoringData.filter(t => (t.risk_score || 0) >= 40 && (t.risk_score || 0) < 70).length,
      high: monitoringData.filter(t => (t.risk_score || 0) >= 70 && (t.risk_score || 0) < 90).length,
      critical: monitoringData.filter(t => (t.risk_score || 0) >= 90).length
    };

    return [
      { riskLevel: 'Low (0-39)', count: distribution.low },
      { riskLevel: 'Medium (40-69)', count: distribution.medium },
      { riskLevel: 'High (70-89)', count: distribution.high },
      { riskLevel: 'Critical (90+)', count: distribution.critical }
    ];
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transaction Monitoring</h1>
          <p className="text-gray-600">Real-time surveillance of transaction patterns and risk indicators</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure Rules
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Input
                placeholder="Search transactions, customers, or reference numbers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
            </div>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High Risk Only</SelectItem>
                <SelectItem value="medium">Medium+ Risk</SelectItem>
                <SelectItem value="low">Low Risk Only</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="rules">Monitoring Rules</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transactions Monitored</CardTitle>
                <Activity className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {monitoringData?.length?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-gray-600">
                  Total monitored transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Risk Transactions</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {monitoringData?.filter(t => (t.risk_score || 0) >= 80).length || 0}
                </div>
                <p className="text-xs text-gray-600">
                  {monitoringData?.length ? 
                    (((monitoringData.filter(t => (t.risk_score || 0) >= 80).length) / monitoringData.length) * 100).toFixed(1) 
                    : 0}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Risk Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {monitoringData?.length ? 
                    (monitoringData.reduce((sum, t) => sum + (t.risk_score || 0), 0) / monitoringData.length).toFixed(1) 
                    : '0.0'}
                </div>
                <p className="text-xs text-gray-600">
                  Risk assessment average
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Transaction Value</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(monitoringData?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0)}
                </div>
                <p className="text-xs text-gray-600">
                  Monitored volume
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Risk Distribution Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Risk Score Distribution</CardTitle>
              <CardDescription>Transaction risk levels over the selected time period</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getRiskDistributionData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="riskLevel" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [value, name === 'count' ? 'Transactions' : name]}
                    />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest transactions with risk scoring and monitoring status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monitoringData?.slice(0, 10).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <span className="font-medium">{transaction.transaction_id || 'N/A'}</span>
                        <span className="text-sm text-gray-600">
                          User: {transaction.user_id || 'Unknown'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium">{formatCurrency(transaction.amount || 0)}</span>
                        <span className="text-sm text-gray-600">Risk: {transaction.risk_score || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={getRiskBadgeVariant(transaction.risk_score || 0)}>
                        Risk: {getRiskLevel(transaction.risk_score || 0)} ({transaction.risk_score || 0})
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {transaction.created_at ? new Date(transaction.created_at).toLocaleString() : 'N/A'}
                      </span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        {(transaction.risk_score || 0) >= 80 && (
                          <Button size="sm" variant="destructive">
                            <Flag className="h-3 w-3 mr-1" />
                            Flag
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )) || []}
                {(!monitoringData || monitoringData.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No transactions found for the selected criteria
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monitoring Rules</CardTitle>
              <CardDescription>Configure automated transaction monitoring rules and thresholds</CardDescription>
            </CardHeader>
            <CardContent>
              <AMLRulesManagement />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaction Alerts</CardTitle>
              <CardDescription>Alerts generated by monitoring rules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts?.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={alert.severity === 'HIGH' ? 'destructive' : 'default'}>
                          {alert.severity}
                        </Badge>
                        <span className="font-medium">{alert.alert_type}</span>
                      </div>
                      <p className="text-sm text-gray-600">{alert.alert_type}</p>
                      <p className="text-xs text-gray-500">
                        Transaction: {alert.transaction_id || 'N/A'} | 
                        Score: {alert.risk_score || 'N/A'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs text-gray-500">
                        {alert.created_at ? new Date(alert.created_at).toLocaleString() : 'N/A'}
                      </span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          Investigate
                        </Button>
                        <Button size="sm" variant="destructive">
                          <Flag className="h-3 w-3 mr-1" />
                          Escalate
                        </Button>
                      </div>
                    </div>
                  </div>
                )) || []}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TransactionMonitoring;