import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/lib/supabase/database.types';

type NamfisaCompliance = Database['public']['Tables']['namfisa_compliance']['Row'];
type NamfisaReport = Database['public']['Tables']['namfisa_reports']['Row'];
type NamfisaReportInsert = Database['public']['Tables']['namfisa_reports']['Insert'];

// Get NAMFISA compliance status
export const useNamfisaComplianceStatus = () => {
  return useQuery({
    queryKey: ['namfisa_compliance'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('namfisa_compliance')
        .select('*')
        .single();
        
      if (error) {
        if (error.code === 'PGRST116') { // Record not found
          return null;
        }
        throw error;
      }
      
      return data as NamfisaCompliance;
    },
  });
};

// Update NAMFISA compliance status
export const useUpdateNamfisaCompliance = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (complianceData: Partial<NamfisaCompliance>) => {
      // Check if record exists first
      const { data: existingData, error: checkError } = await supabase
        .from('namfisa_compliance')
        .select('id')
        .maybeSingle();
        
      if (checkError) throw checkError;
      
      let result;
      
      if (existingData?.id) {
        // Update existing record
        const { data, error } = await supabase
          .from('namfisa_compliance')
          .update({
            ...complianceData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingData.id)
          .select()
          .single();
          
        if (error) throw error;
        result = data;
      } else {
        // Insert new record
        const { data, error } = await supabase
          .from('namfisa_compliance')
          .insert({
            ...complianceData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();
          
        if (error) throw error;
        result = data;
      }
      
      return result as NamfisaCompliance;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['namfisa_compliance'] });
      toast({
        title: 'Compliance Updated',
        description: 'NAMFISA compliance information has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Update Error',
        description: `Failed to update compliance information: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Get NAMFISA reports
export const useNamfisaReports = (filters?: {
  reportType?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
}) => {
  return useQuery({
    queryKey: ['namfisa_reports', filters],
    queryFn: async () => {
      let query = supabase
        .from('namfisa_reports')
        .select('*');
      
      // Apply filters if provided
      if (filters?.reportType) {
        query = query.eq('report_type', filters.reportType);
      }
      
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.fromDate) {
        query = query.gte('reporting_period', filters.fromDate);
      }
      
      if (filters?.toDate) {
        query = query.lte('reporting_period', filters.toDate);
      }
      
      const { data, error } = await query
        .order('reporting_period', { ascending: false });
        
      if (error) throw error;
      return (data || []) as NamfisaReport[];
    },
  });
};

// Get a single NAMFISA report
export const useNamfisaReport = (reportId: string | undefined) => {
  return useQuery({
    queryKey: ['namfisa_report', reportId],
    queryFn: async () => {
      if (!reportId) return null;
      
      const { data, error } = await supabase
        .from('namfisa_reports')
        .select('*')
        .eq('id', reportId)
        .single();
        
      if (error) {
        if (error.code === 'PGRST116') return null; // Record not found
        throw error;
      }
      
      return data as NamfisaReport;
    },
    enabled: !!reportId,
  });
};

// Create a new NAMFISA report
export const useCreateNamfisaReport = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (reportData: NamfisaReportInsert) => {
      const { data, error } = await supabase
        .from('namfisa_reports')
        .insert({
          ...reportData,
          created_at: new Date().toISOString(),
          status: reportData.status || 'draft',
        })
        .select()
        .single();
        
      if (error) throw error;
      return data as NamfisaReport;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['namfisa_reports'] });
      toast({
        title: 'Report Created',
        description: `NAMFISA report for ${data.reporting_period} has been created successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to create report: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Update a NAMFISA report
export const useUpdateNamfisaReport = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<NamfisaReport> }) => {
      const { data: updatedData, error } = await supabase
        .from('namfisa_reports')
        .update({
          ...data,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return updatedData as NamfisaReport;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['namfisa_reports'] });
      queryClient.invalidateQueries({ queryKey: ['namfisa_report', data.id] });
      toast({
        title: 'Report Updated',
        description: `NAMFISA report for ${data.reporting_period} has been updated successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Update Error',
        description: `Failed to update report: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Submit a NAMFISA report
export const useSubmitNamfisaReport = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (reportId: string) => {
      const { data, error } = await supabase
        .from('namfisa_reports')
        .update({
          status: 'submitted',
          submission_date: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', reportId)
        .select()
        .single();
        
      if (error) throw error;
      return data as NamfisaReport;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['namfisa_reports'] });
      queryClient.invalidateQueries({ queryKey: ['namfisa_report', data.id] });
      
      // Also update compliance status to reflect latest report submission
      queryClient.invalidateQueries({ queryKey: ['namfisa_compliance'] });
      
      toast({
        title: 'Report Submitted',
        description: `NAMFISA report for ${data.reporting_period} has been submitted successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Submission Error',
        description: `Failed to submit report: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};