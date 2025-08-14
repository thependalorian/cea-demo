/**
 * Admin Applications Page
 * For managing loan applications
 * Location: /pages/AdminApplications.tsx
 */

import React, { useEffect, useState } from "react";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenList, OnsenListItem } from "@/components/ui/onsen-list";
import { FileText, Clock, CheckCircle, XCircle, Eye, Loader } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";
import { supabase } from "@/lib/supabase";

const AdminApplications = () => {
  type Application = {
    id: string;
    status: string;
    loan_amount?: number | null;
    created_at: string;
    profiles?: { email?: string | null; full_name?: string | null } | null;
  };
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data: applications, error } = await supabase
          .from('loan_applications')
          .select(`
            *,
            profiles:user_id (
              email,
              full_name
            )
          `)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching applications:', error);
        } else {
          setApplications(applications || []);
        }
      } catch (error) {
        console.error('Error in fetchApplications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading applications...</span>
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
              <h1 className="text-3xl font-bold">Loan Applications</h1>
              <p className="text-muted-foreground mt-1">
                Manage and review microloan applications
              </p>
            </div>
          </div>

          <OnsenCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Applications</h2>
              <OnsenList>
                {applications.map((app) => (
                  <OnsenListItem key={app.id}>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(app.status)}
                        <div>
                          <div className="font-medium">{app.profiles?.email || 'Unknown User'}</div>
                          <div className="text-sm text-muted-foreground">
                            NAD {app.loan_amount?.toLocaleString() || '0'} • Microloan
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${
                          app.status === 'approved' ? 'text-green-600' :
                          app.status === 'rejected' ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(app.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </OnsenListItem>
                ))}
              </OnsenList>
            </div>
          </OnsenCard>
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default AdminApplications;
