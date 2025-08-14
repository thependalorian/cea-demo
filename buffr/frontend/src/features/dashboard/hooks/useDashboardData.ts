import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard','summary'],
    queryFn: async () => {
      const { data: loans } = await supabase.from('loan_applications').select('id');
      const { data: profiles } = await supabase.from('profiles').select('id');
      return {
        totalLoans: loans?.length ?? 0,
        totalUsers: profiles?.length ?? 0,
      };
    },
  });
}
