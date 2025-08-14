import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/lib/supabase/database.types';
import { useAuth } from '@/hooks/useAuth';

type Profile = Database['public']['Tables']['profiles']['Row'];
type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

// Get user profile
export const useUserProfile = (userId: string | undefined) => {
  const { user } = useAuth();
  const effectiveUserId = userId || user?.id;
  
  return useQuery({
    queryKey: ['profile', effectiveUserId],
    queryFn: async () => {
      if (!effectiveUserId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', effectiveUserId)
        .single();
        
      if (error) {
        if (error.code === 'PGRST116') { // Record not found
          // Create a new profile if one doesn't exist
          const newProfile = {
            id: effectiveUserId,
            full_name: user?.user_metadata?.full_name || null,
            email: user?.email || null,
          };
          
          const { data: createdProfile, error: createError } = await supabase
            .from('profiles')
            .insert(newProfile)
            .select()
            .single();
            
          if (createError) throw createError;
          return createdProfile as Profile;
        }
        throw error;
      }
      
      return data as Profile;
    },
    enabled: !!effectiveUserId,
  });
};

// Update user profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProfileUpdate }) => {
      const { data: updatedData, error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return updatedData as Profile;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['profile', data.id] });
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to update profile: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Get user dashboard stats
export const useUserDashboardStats = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['dashboardStats', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('user_dashboard_stats')
        .select('*')
        .eq('user_id', userId)
        .single();
        
      if (error) {
        // If view doesn't exist or no stats yet, return default values
        if (error.code === 'PGRST116') {
          return {
            user_id: userId,
            approved_loans: 0,
            pending_loans: 0,
            rejected_loans: 0,
            total_approved_amount: 0,
            last_application_date: null,
          };
        }
        throw error;
      }
      
      return data as Database['public']['Views']['user_dashboard_stats']['Row'];
    },
    enabled: !!userId,
  });
};