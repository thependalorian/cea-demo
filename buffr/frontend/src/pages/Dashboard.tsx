import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserDashboard from "@/features/dashboard/UserDashboard";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { OnsenButton } from "@/components/ui/onsen-button";
import { OnsenCard } from "@/components/ui/onsen-card";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  type UserProfile = { is_admin?: boolean; credit_limit?: number; kyc_status?: string } | null;
  const [userProfile, setUserProfile] = useState<UserProfile>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      try {
        // Fetch user profile from Supabase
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

        // Check if user is admin and redirect accordingly
        if (profile?.is_admin) {
          console.log('User is admin, redirecting to admin dashboard');
          navigate('/admin');
          return;
        }

      } catch (error) {
        console.error('Error in fetchUserProfile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [user, navigate]);

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0];

  if (loading) {
    return (
      <PageContainer className="py-0">
        <div className="p-6 grid gap-6 md:grid-cols-3">
          <OnsenCard className="h-24">
            <div className="buffr-loading-text"></div>
          </OnsenCard>
          <OnsenCard className="h-24">
            <div className="buffr-loading-text"></div>
          </OnsenCard>
          <OnsenCard className="h-24">
            <div className="buffr-loading-text"></div>
          </OnsenCard>
        </div>
        <div className="px-6 pb-6 grid gap-6 md:grid-cols-2">
          <OnsenCard className="h-64">
            <div className="buffr-loading-text"></div>
          </OnsenCard>
          <OnsenCard className="h-64">
            <div className="buffr-loading-text"></div>
          </OnsenCard>
        </div>
      </PageContainer>
    );
  }

  // If user is admin, they should be redirected to /admin
  // This is a fallback in case the redirect didn't work
  if (userProfile?.is_admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <OnsenCard className="p-8 text-center">
          <div className="buffr-loading-text">Redirecting to admin dashboard...</div>
        </OnsenCard>
      </div>
    );
  }

  return (
      <PageContainer className="py-0">
      {userProfile ? (
        <PageSection>
          <UserDashboard userName={userName} userProfile={userProfile} />
        </PageSection>
      ) : (
        <PageSection>
          <OnsenCard className="mx-auto max-w-2xl">
            <div className="p-8 text-center">
              <h2 className="text-2xl font-semibold mb-4">Complete your profile</h2>
              <p className="text-muted-foreground mb-6">
                We couldn't find your profile details. Complete your profile to unlock your dashboard insights and start your loan application.
              </p>
              <div className="flex justify-center">
                <OnsenButton type="primary" onClick={() => navigate("/loan-application")}>
                  Start loan application
                </OnsenButton>
              </div>
            </div>
          </OnsenCard>
        </PageSection>
      )}
    </PageContainer>
  );
};

export default Dashboard;