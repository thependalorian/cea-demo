import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Building, CreditCard, Shield, Bell, Camera } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile, useUpdateProfile } from '@/services/user';

export const ProfileManagement: React.FC = () => {
  const { user } = useAuth();
  const { data: profile, isLoading } = useUserProfile(user?.id);
  const updateProfile = useUpdateProfile();
  const [activeTab, setActiveTab] = useState('personal');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="text-lg">
                  {profile?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                </AvatarFallback>
              </Avatar>
              <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0">
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{profile?.full_name || 'User Profile'}</h1>
              <p className="text-slate-600">{profile?.email || user?.email}</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant={profile?.kyc_status === 'approved' ? 'default' : 'secondary'}>
                  {profile?.kyc_status === 'approved' ? 'KYC Verified' : 'KYC Pending'}
                </Badge>
                {profile?.created_at && (
                  <Badge variant="outline">Member since {new Date(profile?.created_at).getFullYear()}</Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="personal" className="flex items-center gap-2"><User className="h-4 w-4" />Personal</TabsTrigger>
          <TabsTrigger value="employment" className="flex items-center gap-2"><Building className="h-4 w-4" />Employment</TabsTrigger>
          <TabsTrigger value="banking" className="flex items-center gap-2"><CreditCard className="h-4 w-4" />Banking</TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2"><Shield className="h-4 w-4" />Security</TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2"><Bell className="h-4 w-4" />Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input defaultValue={profile?.full_name || ''} onBlur={(e) => profile?.id && updateProfile.mutate({ id: profile.id, data: { full_name: e.target.value } })} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input defaultValue={profile?.phone || ''} onBlur={(e) => profile?.id && updateProfile.mutate({ id: profile.id, data: { phone: e.target.value } })} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="employment" className="mt-4">
          <p className="text-sm text-slate-600">Employment details form coming soon.</p>
        </TabsContent>

        <TabsContent value="banking" className="mt-4">
          <p className="text-sm text-slate-600">Banking details form coming soon.</p>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <p className="text-sm text-slate-600">Security settings coming soon.</p>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <p className="text-sm text-slate-600">Notification preferences coming soon.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfileManagement;
