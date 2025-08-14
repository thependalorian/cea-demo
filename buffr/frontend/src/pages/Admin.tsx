import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, CreditCard, DollarSign, Building2, Shield, FileText } from 'lucide-react';
import { AdminDashboard } from '@/features/admin/dashboard/AdminDashboard';
import { ApplicationReview } from '@/features/admin/applications/ApplicationReview';
import { RateManagement } from '@/features/admin/rates/RateManagement';
import { CompanyManagement } from '@/features/admin/companies/CompanyManagement';
import { UserManagement } from '@/features/admin/users/UserManagement';
import { RealPayIntegration } from '@/features/admin/realpay/RealPayIntegration';
import { KYCManagement } from '@/features/admin/kyc/KYCManagement';
import { NamfisaCompliance } from '@/features/admin/compliance/NamfisaCompliance';
import { ReportsManagement } from '@/features/admin/reports/ReportsManagement';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { supabase } from '@/lib/supabase';

const adminTabs = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'loans', label: 'Loans', icon: CreditCard },
  { id: 'pricing', label: 'Pricing', icon: DollarSign },
  { id: 'partners', label: 'Partners', icon: Building2 },
  { id: 'kyc-compliance', label: 'KYC & Compliance', icon: Shield },
  { id: 'reports', label: 'Reports', icon: FileText }
];

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  type UserProfile = { is_admin?: boolean } | null;
  const [userProfile, setUserProfile] = useState<UserProfile>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminAccess = async () => {
      if (!user) {
        return;
      }

      try {
        // Fetch user profile to check admin status
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          return;
        }

        setUserProfile(profile);
      } catch (error) {
        console.error('Error in checkAdminAccess:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, [user]);

  // Show loading state
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Checking admin access...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Redirect if not admin
  if (!userProfile?.is_admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Buffr Admin Dashboard
            </h1>
            <p className="text-slate-600">
              Manage loans, partners, and compliance for Buffer Financial Services CC
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-6 bg-white/50 backdrop-blur-sm border border-slate-200">
              {adminTabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <AdminDashboard />
            </TabsContent>

            <TabsContent value="loans" className="space-y-6">
              <ApplicationReview />
            </TabsContent>

            <TabsContent value="pricing" className="space-y-6">
              <RateManagement />
            </TabsContent>

            <TabsContent value="partners" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <CompanyManagement />
                </div>
                <div className="lg:col-span-1">
                  <UserManagement />
                </div>
                <div className="lg:col-span-1">
                  <RealPayIntegration />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="kyc-compliance" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <KYCManagement />
                <NamfisaCompliance />
              </div>
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <ReportsManagement />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Admin;