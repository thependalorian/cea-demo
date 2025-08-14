/**
 * Admin Users Page
 * For managing users
 * Location: /pages/AdminUsers.tsx
 */

import React, { useEffect, useState } from "react";
import { OnsenCard } from "@/components/ui/onsen-card";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenList, OnsenListItem } from "@/components/ui/onsen-list";
import { User, Shield, Mail, Calendar, Loader, CheckCircle, XCircle } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";
import { supabase } from "@/lib/supabase";

const AdminUsers = () => {
  type AdminUser = {
    id: string;
    email?: string | null;
    full_name?: string | null;
    is_admin?: boolean | null;
    kyc_status?: string | null;
    created_at: string;
  };
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data: users, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching users:', error);
        } else {
          setUsers(users || []);
        }
      } catch (error) {
        console.error('Error in fetchUsers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const getKYCStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <XCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <XCircle className="h-5 w-5 text-red-500" />;
    }
  };

  if (loading) {
    return (
      <PageContainer className="py-8">
        <PageSection>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading users...</span>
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
              <h1 className="text-3xl font-bold">User Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage Buffr Lend users and their accounts
              </p>
            </div>
          </div>

          <OnsenCard>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">All Users</h2>
              <OnsenList>
                {users.map((user) => (
                  <OnsenListItem key={user.id}>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          {user.is_admin ? (
                            <Shield className="h-5 w-5 text-blue-500" />
                          ) : (
                            <User className="h-5 w-5 text-gray-500" />
                          )}
                          {getKYCStatusIcon(user.kyc_status)}
                        </div>
                        <div>
                          <div className="font-medium">{user.email}</div>
                          <div className="text-sm text-muted-foreground">
                            {user.full_name || 'No name provided'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${
                          user.kyc_status === 'verified' ? 'text-green-600' :
                          user.kyc_status === 'pending' ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {user.kyc_status?.charAt(0).toUpperCase() + user.kyc_status?.slice(1) || 'Not Verified'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(user.created_at).toLocaleDateString()}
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

export default AdminUsers;
