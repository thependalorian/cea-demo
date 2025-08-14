import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

// Local types to avoid coupling when generated types lag behind schema
export type RealPayTransaction = {
  id: string;
  realpay_transaction_id?: string | null;
  buffr_reference: string;
  loan_application_id?: string | null;
  user_id?: string | null;
  transaction_type: 'disbursement' | 'collection' | 'refund' | 'reversal' | string;
  amount: number;
  currency?: string | null;
  description?: string | null;
  recipient_bank_code?: string | null;
  recipient_account_number?: string | null;
  recipient_account_holder?: string | null;
  recipient_branch_code?: string | null;
  realpay_status?: string | null;
  failure_reason?: string | null;
  api_request_payload?: unknown;
  api_response_payload?: unknown;
  webhook_payload?: unknown;
  status?: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'reversed' | string | null;
  realpay_fee?: number | null;
  buffr_fee?: number | null;
  total_fees?: number | null;
  initiated_at?: string | null;
  processed_at?: string | null;
  completed_at?: string | null;
  retry_count?: number | null;
  max_retries?: number | null;
  compliance_checked?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
};
type RealPayTransactionInsert = Partial<Omit<RealPayTransaction, 'id' | 'buffr_reference' | 'transaction_type' | 'amount'>> &
  Pick<RealPayTransaction, 'buffr_reference' | 'transaction_type' | 'amount'>;

// Get all RealPay transactions
export const useRealPayTransactions = (filters?: {
  status?: string;
  transaction_type?: string;
  fromDate?: string;
  toDate?: string;
  userId?: string;
  loanApplicationId?: string;
}) => {
  return useQuery({
    queryKey: ['realpay_transactions', filters],
    queryFn: async () => {
      let query = supabase
        .from('realpay_transactions')
        .select('*');
      
      // Apply filters if provided
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.transaction_type) {
        query = query.eq('transaction_type', filters.transaction_type);
      }
      
      if (filters?.userId) {
        query = query.eq('user_id', filters.userId);
      }
      
      if (filters?.loanApplicationId) {
        query = query.eq('loan_application_id', filters.loanApplicationId);
      }
      
      if (filters?.fromDate) {
        query = query.gte('created_at', filters.fromDate);
      }
      
      if (filters?.toDate) {
        query = query.lte('created_at', filters.toDate);
      }
      
      const { data, error } = await query
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return (data || []) as RealPayTransaction[];
    },
  });
};

// Get a single RealPay transaction
export const useRealPayTransaction = (transactionId: string | undefined) => {
  return useQuery({
    queryKey: ['realpay_transaction', transactionId],
    queryFn: async () => {
      if (!transactionId) return null;
      
      const { data, error } = await supabase
        .from('realpay_transactions')
        .select('*')
        .eq('id', transactionId)
        .single();
        
      if (error) {
        if (error.code === 'PGRST116') return null; // Record not found
        throw error;
      }
      
      return data as RealPayTransaction;
    },
    enabled: !!transactionId,
  });
};

// Create a new RealPay transaction
export const useCreateRealPayTransaction = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (transactionData: RealPayTransactionInsert) => {
      const { data, error } = await supabase
        .from('realpay_transactions')
        .insert(transactionData)
        .select()
        .single();
        
      if (error) throw error;
      return data as RealPayTransaction;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['realpay_transactions'] });
      if (data.loan_application_id) {
        queryClient.invalidateQueries({ queryKey: ['loan', data.loan_application_id] });
      }
      
      toast({
        title: 'Transaction Created',
        description: `Transaction ${data.buffr_reference} has been created successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to create transaction: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Process a RealPay transaction (initiate payment)
export const useProcessRealPayTransaction = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (transactionId: string) => {
      // Mark as processing; downstream systems (Edge Function/webhook) should update status
      const { data, error } = await supabase
        .from('realpay_transactions')
        .update({
          status: 'processing',
          initiated_at: new Date().toISOString(),
        })
        .eq('id', transactionId)
        .select()
        .single();
      if (error) throw error;
      return data as RealPayTransaction;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['realpay_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['realpay_transaction', data.id] });
      
      toast({
        title: 'Processing Initiated',
        description: `Transaction ${data.buffr_reference} is now processing. Status will update automatically when completed.`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Processing Error',
        description: `Failed to process transaction: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};

// Get RealPay configuration
export const useRealPayConfig = () => {
  return useQuery({
    queryKey: ['realpay_config'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('realpay_config')
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data as unknown as Record<string, unknown>;
    },
  });
};

// Update RealPay configuration
export const useUpdateRealPayConfig = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      const allowedKeys = new Set([
        'realpay_api_key',
        'realpay_api_url',
        'realpay_merchant_id',
        'realpay_webhook_secret',
        'realpay_timeout_seconds',
      ]);
      if (!allowedKeys.has(key)) {
        throw new Error(`Unsupported RealPay config key: ${key}`);
      }

      // Ensure a single row exists
      const { data: existing, error: fetchError } = await supabase
        .from('realpay_config')
        .select('id')
        .limit(1)
        .maybeSingle();
      if (fetchError) throw fetchError;

      if (!existing) {
        const { error: insertError } = await supabase
          .from('realpay_config')
          .insert({});
        if (insertError) throw insertError;
      }

      const updatePayload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      updatePayload[key] = value;

      const { data, error } = await supabase
        .from('realpay_config')
        .update(updatePayload)
        .select()
        .limit(1)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['realpay_config'] });
      toast({
        title: 'Configuration Updated',
        description: 'RealPay configuration has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Update Error',
        description: `Failed to update configuration: ${(error as Error).message}`,
        variant: 'destructive',
      });
    },
  });
};