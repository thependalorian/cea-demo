import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/lib/supabase/database.types';

type PartnerCompany = Database['public']['Tables']['partner_companies']['Row'];
type PartnerCompanyInsert = Database['public']['Tables']['partner_companies']['Insert'];
type PartnerCompanyUpdate = Database['public']['Tables']['partner_companies']['Update'];
type CompanyOnboardingRequest = Database['public']['Tables']['company_onboarding_requests']['Row'];
type CompanyOnboardingRequestInsert = Database['public']['Tables']['company_onboarding_requests']['Insert'];
type EmployeeReferral = Database['public']['Tables']['employee_referrals']['Row'];
type EmployeeReferralInsert = Database['public']['Tables']['employee_referrals']['Insert'];

// Search for companies by name
export const useSearchCompanies = (searchTerm: string | undefined) => {
  return useQuery({
    queryKey: ['companies', 'search', searchTerm],
    queryFn: async () => {
      if (!searchTerm || searchTerm.length < 2) return [];
      
      const { data, error } = await supabase
        .from('partner_companies')
        .select('*')
        .ilike('company_name', `%${searchTerm}%`)
        .order('company_name', { ascending: true });
        
      if (error) throw error;
      return (data || []) as PartnerCompany[];
    },
    enabled: !!searchTerm && searchTerm.length >= 2,
  });
};

// Get all partner companies
export const usePartnerCompanies = (filters?: {
  status?: string;
  industry?: string;
}) => {
  return useQuery({
    queryKey: ['companies', 'all', filters],
    queryFn: async () => {
      let query = supabase
        .from('partner_companies')
        .select('*');
      
      // Apply filters if provided
      if (filters?.status) {
        query = query.eq('partnership_status', filters.status);
      }
      
      if (filters?.industry) {
        query = query.eq('industry_sector', filters.industry);
      }
      
      const { data, error } = await query
        .order('company_name', { ascending: true });
        
      if (error) throw error;
      return (data || []) as PartnerCompany[];
    },
  });
};

// Get a company by ID
export const useCompany = (companyId: string | undefined) => {
  return useQuery({
    queryKey: ['company', companyId],
    queryFn: async () => {
      if (!companyId) return null;
      
      const { data, error } = await supabase
        .from('partner_companies')
        .select('*')
        .eq('id', companyId)
        .single();
        
      if (error) {
        if (error.code === 'PGRST116') return null; // Record not found
        throw error;
      }
      
      return data as PartnerCompany;
    },
    enabled: !!companyId,
  });
};

// Create a new partner company
export const useCreatePartnerCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (companyData: PartnerCompanyInsert) => {
      const { data, error } = await supabase
        .from('partner_companies')
        .insert({
          ...companyData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          partnership_status: companyData.partnership_status || 'pending',
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as PartnerCompany;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast({
        title: 'Company Created',
        description: `${data.company_name} has been added successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to create company: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Update a partner company
export const useUpdatePartnerCompany = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PartnerCompanyUpdate }) => {
      const { data: updatedData, error } = await supabase
        .from('partner_companies')
        .update({
          ...data,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return updatedData as PartnerCompany;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company', data.id] });
      toast({
        title: 'Company Updated',
        description: `${data.company_name} has been updated successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to update company: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Check if a company is partnered with Buffr
export const useCheckCompanyPartnership = () => {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (companyName: string) => {
      // Using the RPC function defined in Supabase
      const { data, error } = await supabase.rpc(
        'check_company_partnership',
        { company_name_input: companyName }
      );
      
      if (error) throw error;
      return data || [];
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to check company partnership: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Log visitor eligibility check
export const useLogEligibilityCheck = () => {
  return useMutation({
    mutationFn: async (checkData: {
      company_searched: string;
      search_result: string;
      partner_company_id?: string;
      visitor_email?: string;
      visitor_phone?: string;
      visitor_action_taken?: string;
      utm_source?: string;
      utm_campaign?: string;
    }) => {
      const { error } = await supabase.rpc(
        'log_eligibility_check',
        {
          company_searched_input: checkData.company_searched,
          search_result_input: checkData.search_result,
          partner_company_id_input: checkData.partner_company_id,
          visitor_email_input: checkData.visitor_email,
          visitor_phone_input: checkData.visitor_phone,
          visitor_action_input: checkData.visitor_action_taken,
          utm_source_input: checkData.utm_source,
          utm_campaign_input: checkData.utm_campaign,
        }
      );
      
      if (error) throw error;
      return true;
    },
  });
};

// Get all company onboarding requests
export const useCompanyOnboardingRequests = (filters?: {
  status?: string;
  assignedTo?: string;
}) => {
  return useQuery({
    queryKey: ['company_onboarding_requests', filters],
    queryFn: async () => {
      let query = supabase
        .from('company_onboarding_requests')
        .select('*');
      
      // Apply filters if provided
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.assignedTo) {
        query = query.eq('assigned_to', filters.assignedTo);
      }
      
      const { data, error } = await query
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return (data || []) as CompanyOnboardingRequest[];
    },
  });
};

// Create a company onboarding request
export const useCreateCompanyOnboardingRequest = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (requestData: CompanyOnboardingRequestInsert) => {
      const { data, error } = await supabase
        .from('company_onboarding_requests')
        .insert({
          ...requestData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: requestData.status || 'new',
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as CompanyOnboardingRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company_onboarding_requests'] });
      toast({
        title: 'Request Submitted',
        description: 'Your company onboarding request has been submitted successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to submit request: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Submit a company referral
export const useSubmitCompanyReferral = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (referralData: EmployeeReferralInsert) => {
      const { data, error } = await supabase
        .from('employee_referrals')
        .insert({
          ...referralData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          referral_status: referralData.referral_status || 'new',
          referral_bonus_eligible: referralData.referral_bonus_eligible ?? true,
          referral_bonus_paid: referralData.referral_bonus_paid ?? false,
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as EmployeeReferral;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee_referrals'] });
      toast({
        title: 'Referral Submitted',
        description: 'Thank you for your referral! Our team will review it shortly.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to submit referral: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Get all employee referrals
export const useEmployeeReferrals = (filters?: {
  status?: string;
  assignedTo?: string;
}) => {
  return useQuery({
    queryKey: ['employee_referrals', filters],
    queryFn: async () => {
      let query = supabase
        .from('employee_referrals')
        .select('*');
      
      // Apply filters if provided
      if (filters?.status) {
        query = query.eq('referral_status', filters.status);
      }
      
      if (filters?.assignedTo) {
        query = query.eq('assigned_to', filters.assignedTo);
      }
      
      const { data, error } = await query
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return (data || []) as EmployeeReferral[];
    },
  });
};