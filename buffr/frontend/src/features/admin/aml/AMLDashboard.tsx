/**
 * AML Dashboard Component
 * Purpose: Overview of AML status, alerts, and compliance metrics
 * Functionality: Quick access to pending investigations and SARs
 * Location: Admin dashboard - AML Compliance section
 */

import React from 'react';
import {
  AlertTriangle,
  Shield,
  TrendingUp,
  Users,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Bell,
  Eye,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAMLDashboard, useAMLAlerts, useSuspiciousActivityReports } from '@/services/aml';

export const AMLDashboard = () => {
  const { data: dashboardData, isLoading: dashboardLoading } = useAMLDashboard();
  const { data: alerts, isLoading: alertsLoading } = useAMLAlerts();
  const { data: pendingSARs, isLoading: sarsLoading } = useSuspiciousActivityReports({ 
    status: 'DRAFT' 
  });

  const getAlertBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'HIGH': return 'destructive';
      case 'MEDIUM': return 'default';
      case 'LOW': return 'secondary';
      default: return 'outline';
    }
  };

  const getSARStatusBadge = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return <Badge variant="default" className="bg-green-100 text-green-800">Submitted</Badge>;
      case 'UNDER_REVIEW': return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Under Review</Badge>;
      case 'DRAFT': return <Badge variant="outline">Draft</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (dashboardLoading || alertsLoading || sarsLoading) {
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
          <h1 className="text-3xl font-bold">AML Compliance Dashboard</h1>
          <p className="text-gray-600">Monitor anti-money laundering compliance and suspicious activities</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Investigation
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {dashboardData?.activeAlerts || 0}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.newAlertsToday || 0} new today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending SARs</CardTitle>
            <FileText className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {dashboardData?.pendingSARs || 0}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.overdueSARs || 0} overdue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risk Score Avg</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {dashboardData?.averageRiskScore?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardData?.riskTrend === 'up' ? '↑' : '↓'} vs last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {dashboardData?.complianceRate?.toFixed(1) || '0.0'}%
            </div>
            <p className="text-xs text-gray-600">
              Last 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recent Alerts
            </CardTitle>
            <CardDescription>Latest high-priority AML alerts requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts?.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getAlertBadgeVariant(alert.severity)}>
                        {alert.severity}
                      </Badge>
                      <span className="font-medium">{alert.alert_type}</span>
                    </div>
                    <p className="text-sm text-gray-600">{alert.description}</p>
                    <p className="text-xs text-gray-500">
                      Customer: {alert.customer_name || 'Unknown'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-gray-500">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </span>
                    <Button size="sm" variant="outline">
                      <Eye className="h-3 w-3 mr-1" />
                      Review
                    </Button>
                  </div>
                </div>
              ))}
              {(!alerts || alerts.length === 0) && (
                <div className="text-center py-6 text-gray-500">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  No active alerts
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pending SARs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Pending SARs
            </CardTitle>
            <CardDescription>Suspicious Activity Reports requiring completion</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingSARs?.slice(0, 5).map((sar) => (
                <div key={sar.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {getSARStatusBadge(sar.status)}
                      <span className="font-medium">SAR-{sar.id.slice(0, 8)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{sar.incident_description}</p>
                    <p className="text-xs text-gray-500">
                      Amount: N${sar.transaction_amount?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-gray-500">
                      Due: {new Date(sar.filing_deadline).toLocaleDateString()}
                    </span>
                    <Button size="sm" variant="outline">
                      <Eye className="h-3 w-3 mr-1" />
                      Complete
                    </Button>
                  </div>
                </div>
              ))}
              {(!pendingSARs || pendingSARs.length === 0) && (
                <div className="text-center py-6 text-gray-500">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  No pending SARs
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common AML compliance tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-20 flex-col">
              <FileText className="h-6 w-6 mb-2" />
              <span>Create SAR</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Users className="h-6 w-6 mb-2" />
              <span>Review CDD</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <TrendingUp className="h-6 w-6 mb-2" />
              <span>Risk Assessment</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Shield className="h-6 w-6 mb-2" />
              <span>Sanctions Check</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AMLDashboard;