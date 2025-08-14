import React, { useEffect, useState } from 'react';
import { OnsenCard } from '@/components/ui/onsen-card';
import { OnsenButton } from '@/components/ui/onsen-button';
import PageContainer from '@/components/layout/PageContainer';
import PageSection from '@/components/layout/PageSection';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

// Page: Profile
// Purpose: User profile management (details, security, sessions)
// Location: src/pages/Profile.tsx

type ProfileRecord = {
  id: string;
  full_name?: string;
  phone?: string;
  is_admin?: boolean;
};

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (error) throw error;
        setProfile(data as ProfileRecord);
      } catch (e) {
        console.error('Profile load error', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const onSave = async () => {
    if (!user || !profile) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: profile.full_name, phone: profile.phone })
        .eq('id', user.id);
      if (error) throw error;
    } catch (e) {
      console.error('Profile save error', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer className="py-0">
      <PageSection>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <OnsenCard>
            <div>
              <div className="text-lg font-semibold">Personal Details</div>
              <div className="text-muted-foreground text-sm">Update your basic information</div>
            </div>
            <div>
              {loading ? (
                <div className="space-y-3">
                  <div className="h-10 bg-muted rounded animate-pulse" />
                  <div className="h-10 bg-muted rounded animate-pulse" />
                </div>
              ) : (
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
                  <div className="form-control">
                    <label className="label"><span className="label-text">Full name</span></label>
                    <input className="input" value={profile?.full_name || ''} onChange={(e) => setProfile((p) => ({ ...(p as ProfileRecord), full_name: e.target.value }))} />
                  </div>
                  <div className="form-control">
                    <label className="label"><span className="label-text">Phone</span></label>
                    <input className="input" value={profile?.phone || ''} onChange={(e) => setProfile((p) => ({ ...(p as ProfileRecord), phone: e.target.value }))} />
                  </div>
                  <OnsenButton type="primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</OnsenButton>
                </form>
              )}
            </div>
          </OnsenCard>

          <OnsenCard className="lg:col-span-2">
            <div>
              <div className="text-lg font-semibold">Security</div>
              <div className="text-muted-foreground text-sm">Manage authentication and sessions</div>
            </div>
            <div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-base-content/70">{user?.email}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Two-factor auth</div>
                  <div className="text-base-content/70">Coming soon</div>
                </div>
              </div>
              <div className="divider" />
              <div className="space-y-2">
                <div className="text-sm font-medium">Active sessions</div>
                <div className="text-base-content/70">Device/session management coming soon</div>
              </div>
            </div>
          </OnsenCard>
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default Profile;


