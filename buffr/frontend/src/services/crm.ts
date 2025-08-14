/**
 * CRM Service - Buffr Lend Frontend
 * =================================
 * 
 * Comprehensive Customer Relationship Management service including:
 * - Customer analytics and segmentation
 * - Communication management
 * - Performance metrics and KPIs
 * - Business intelligence and reporting
 * - Customer lifecycle management
 * 
 * Author: Senior Frontend Engineer (PhD MBA Stanford)
 * Date: 2025-01-24
 */

import { supabase } from '@/lib/supabase';
import { Database, Tables } from '@/lib/supabase/database.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Type definitions
type Customer = Tables<'profiles'>;
type LoanApplication = Tables<'loan_applications'>;
type PartnerCompany = Tables<'partner_companies'>;
type Notification = Tables<'notifications'>;

interface CustomerSegment {
  id: string;
  name: string;
  description: string;
  count: number;
  averageValue: number;
  criteria: Record<string, unknown>;
}

interface CustomerAnalytics {
  customerId: string;
  segment: 'HIGH_VALUE' | 'FREQUENT_BORROWER' | 'RELIABLE_PAYER' | 'RISK_CUSTOMER' | 'NEW_CUSTOMER' | 'INACTIVE' | 'VIP';
  lifetimeValue: number;
  totalLoans: number;
  approvedLoans: number;
  totalBorrowed: number;
  totalRepaid: number;
  outstandingBalance: number;
  paymentScore: number;
  riskScore: number;
  churnProbability: number;
  engagementScore: number;
  lastActivityDate: string;
  daysSinceLastLoan: number;
  averageLoanAmount: number;
  defaultRate: number;
  recommendations: string[];
}

interface BusinessMetrics {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  totalPortfolioValue: number;
  averageLoanAmount: number;
  approvalRate: number;
  defaultRate: number;
  customerAcquisitionCost: number;
  customerLifetimeValue: number;
  netPromoterScore: number;
  churnRate: number;
  monthlyRecurringRevenue: number;
}

interface CommunicationMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  emailsSent: number;
  emailOpenRate: number;
  emailClickRate: number;
  smssSent: number;
  smsDeliveryRate: number;
  whatsappMessagesSent: number;
  notificationsSent: number;
  engagementScore: number;
}

interface CustomerJourney {
  customerId: string;
  stages: Array<{
    stage: string;
    date: string;
    description: string;
    outcome: string;
    nextAction?: string;
  }>;
  currentStage: string;
  progression: number; // 0-100%
  bottlenecks: string[];
  recommendations: string[];
}

// Query Keys
const CRM_QUERY_KEYS = {
  dashboard: ['crm', 'dashboard'] as const,
  customers: ['crm', 'customers'] as const,
  customerDetail: (id: string) => ['crm', 'customers', id] as const,
  customerAnalytics: (id: string) => ['crm', 'analytics', id] as const,
  segments: ['crm', 'segments'] as const,
  businessMetrics: ['crm', 'business-metrics'] as const,
  communicationMetrics: ['crm', 'communication-metrics'] as const,
  customerJourney: (id: string) => ['crm', 'customer-journey', id] as const,
  campaigns: ['crm', 'campaigns'] as const,
  reports: ['crm', 'reports'] as const,
} as const;

/**
 * Hook for CRM Dashboard Overview
 */
export function useCRMDashboard() {
  return useQuery({
    queryKey: CRM_QUERY_KEYS.dashboard,
    queryFn: async () => {
      try {
        // Get business metrics
        const { data: businessMetrics } = await supabase.rpc('get_business_metrics');
        
        // Get recent customer activity
        const { data: recentActivity } = await supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);

        // Get active campaigns
        const { data: activeCampaigns } = await supabase
          .from('notifications')
          .select('*')
          .eq('sent_via_email', true)
          .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
          .limit(5);

        return {
          businessMetrics: businessMetrics || {},
          recentActivity: recentActivity || [],
          activeCampaigns: activeCampaigns || [],
          lastUpdated: new Date().toISOString()
        };
      } catch (error) {
        console.error('Error fetching CRM dashboard data:', error);
        throw new Error('Failed to load CRM dashboard');
      }
    },
    staleTime: 300000, // 5 minutes
    refetchInterval: 600000, // 10 minutes
  });
}

/**
 * Hook for Customer List with Search and Filtering
 */
export function useCustomers(filters?: {
  search?: string;
  segment?: string;
  status?: string;
  riskLevel?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: [...CRM_QUERY_KEYS.customers, filters],
    queryFn: async (): Promise<Customer[]> => {
      try {
        let query = supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (filters?.search) {
          query = query.or(`first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
        }

        if (filters?.limit) {
          query = query.limit(filters.limit);
        }

        if (filters?.offset) {
          query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data || [];
      } catch (error) {
        console.error('Error fetching customers:', error);
        throw new Error('Failed to load customers');
      }
    },
    staleTime: 30000,
  });
}

/**
 * Hook for Customer Analytics
 */
export function useCustomerAnalytics(customerId: string) {
  return useQuery({
    queryKey: CRM_QUERY_KEYS.customerAnalytics(customerId),
    queryFn: async (): Promise<CustomerAnalytics | null> => {
      try {
        const { data, error } = await supabase.rpc('get_customer_analytics', {
          p_customer_id: customerId
        });

        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Error fetching customer analytics:', error);
        throw new Error('Failed to load customer analytics');
      }
    },
    enabled: !!customerId,
    staleTime: 60000, // 1 minute
  });
}

/**
 * Hook for Customer Segments
 */
export function useCustomerSegments() {
  return useQuery({
    queryKey: CRM_QUERY_KEYS.segments,
    queryFn: async (): Promise<CustomerSegment[]> => {
      try {
        const { data, error } = await supabase.rpc('get_customer_segments');

        if (error) throw error;
        return data || [];
      } catch (error) {
        console.error('Error fetching customer segments:', error);
        throw new Error('Failed to load customer segments');
      }
    },
    staleTime: 300000, // 5 minutes
  });
}

/**
 * Hook for Business Metrics
 */
export function useBusinessMetrics(period?: 'day' | 'week' | 'month' | 'quarter' | 'year') {
  return useQuery({
    queryKey: [...CRM_QUERY_KEYS.businessMetrics, period],
    queryFn: async (): Promise<BusinessMetrics> => {
      try {
        const { data, error } = await supabase.rpc('get_business_metrics', {
          p_period: period || 'month'
        });

        if (error) throw error;
        return data || {};
      } catch (error) {
        console.error('Error fetching business metrics:', error);
        throw new Error('Failed to load business metrics');
      }
    },
    staleTime: 300000, // 5 minutes
  });
}

/**
 * Hook for Communication Metrics
 */
export function useCommunicationMetrics(period?: string) {
  return useQuery({
    queryKey: [...CRM_QUERY_KEYS.communicationMetrics, period],
    queryFn: async (): Promise<CommunicationMetrics> => {
      try {
        const { data, error } = await supabase.rpc('get_communication_metrics', {
          p_period: period || '30 days'
        });

        if (error) throw error;
        return data || {};
      } catch (error) {
        console.error('Error fetching communication metrics:', error);
        throw new Error('Failed to load communication metrics');
      }
    },
    staleTime: 300000, // 5 minutes
  });
}

/**
 * Hook for Customer Journey
 */
export function useCustomerJourney(customerId: string) {
  return useQuery({
    queryKey: CRM_QUERY_KEYS.customerJourney(customerId),
    queryFn: async (): Promise<CustomerJourney | null> => {
      try {
        const { data, error } = await supabase.rpc('get_customer_journey', {
          p_customer_id: customerId
        });

        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Error fetching customer journey:', error);
        throw new Error('Failed to load customer journey');
      }
    },
    enabled: !!customerId,
    staleTime: 60000, // 1 minute
  });
}

/**
 * Hook for Advanced Customer Search
 */
export function useAdvancedCustomerSearch() {
  return useMutation({
    mutationFn: async (searchCriteria: {
      segments?: string[];
      riskScoreRange?: [number, number];
      lifetimeValueRange?: [number, number];
      loanCountRange?: [number, number];
      lastActivityDays?: number;
      churnProbabilityThreshold?: number;
      geographicLocation?: string;
      employmentStatus?: string;
      paymentBehavior?: string;
    }): Promise<Customer[]> => {
      try {
        const { data, error } = await supabase.rpc('advanced_customer_search', {
          p_search_criteria: searchCriteria
        });

        if (error) throw error;
        return data || [];
      } catch (error) {
        console.error('Error performing advanced customer search:', error);
        throw new Error('Failed to perform advanced customer search');
      }
    },
  });
}

/**
 * Mutation for Creating Customer Communication Campaign
 */
export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campaignData: {
      name: string;
      type: 'email' | 'sms' | 'whatsapp' | 'push';
      targetSegment?: string;
      customerIds?: string[];
      subject: string;
      content: string;
      scheduledDate?: string;
      metadata?: Record<string, unknown>;
    }): Promise<{ campaignId: string; recipientCount: number }> => {
      try {
        const { data, error } = await supabase.rpc('create_communication_campaign', {
          p_campaign_data: campaignData
        });

        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Error creating campaign:', error);
        throw new Error('Failed to create campaign');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CRM_QUERY_KEYS.campaigns });
      queryClient.invalidateQueries({ queryKey: CRM_QUERY_KEYS.communicationMetrics });
      toast.success('Campaign created successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create campaign');
    },
  });
}

/**
 * Mutation for Updating Customer Segment
 */
export function useUpdateCustomerSegment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerId,
      newSegment,
      reason
    }: {
      customerId: string;
      newSegment: string;
      reason?: string;
    }): Promise<boolean> => {
      try {
        const { data, error } = await supabase.rpc('update_customer_segment', {
          p_customer_id: customerId,
          p_new_segment: newSegment,
          p_reason: reason
        });

        if (error) throw error;
        return data?.success || false;
      } catch (error) {
        console.error('Error updating customer segment:', error);
        throw new Error('Failed to update customer segment');
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CRM_QUERY_KEYS.customerAnalytics(variables.customerId) });
      queryClient.invalidateQueries({ queryKey: CRM_QUERY_KEYS.segments });
      toast.success('Customer segment updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update customer segment');
    },
  });
}

/**
 * Function for Generating CRM Report
 */
export async function generateCRMReport(reportType: string, parameters: Record<string, unknown>) {
  try {
    const { data, error } = await supabase.rpc('generate_crm_report', {
      p_report_type: reportType,
      p_parameters: parameters
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error generating CRM report:', error);
    throw new Error('Failed to generate CRM report');
  }
}

/**
 * Function for Customer Churn Prediction
 */
export async function predictCustomerChurn(customerId?: string) {
  try {
    const { data, error } = await supabase.rpc('predict_customer_churn', {
      p_customer_id: customerId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error predicting customer churn:', error);
    throw new Error('Failed to predict customer churn');
  }
}

/**
 * Function for Customer Lifetime Value Calculation
 */
export async function calculateCustomerLTV(customerId: string) {
  try {
    const { data, error } = await supabase.rpc('calculate_customer_ltv', {
      p_customer_id: customerId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error calculating customer LTV:', error);
    throw new Error('Failed to calculate customer lifetime value');
  }
}

/**
 * Function for A/B Testing Campaign Performance
 */
export async function analyzeCampaignPerformance(campaignId: string) {
  try {
    const { data, error } = await supabase.rpc('analyze_campaign_performance', {
      p_campaign_id: campaignId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error analyzing campaign performance:', error);
    throw new Error('Failed to analyze campaign performance');
  }
}

/**
 * Function for Customer Risk Assessment
 */
export async function assessCustomerRisk(customerId: string) {
  try {
    const { data, error } = await supabase.rpc('assess_customer_risk', {
      p_customer_id: customerId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error assessing customer risk:', error);
    throw new Error('Failed to assess customer risk');
  }
}

/**
 * Function for Real-time Customer Insights
 */
export async function getRealtimeCustomerInsights(customerId: string) {
  try {
    const { data, error } = await supabase.rpc('get_realtime_customer_insights', {
      p_customer_id: customerId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching realtime customer insights:', error);
    throw new Error('Failed to fetch realtime customer insights');
  }
}