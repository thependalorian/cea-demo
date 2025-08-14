export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          admin_role: string
          created_at: string | null
          department: string | null
          id: string
          is_active: boolean | null
          last_login: string | null
          permissions: Json | null
          phone: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          admin_role: string
          created_at?: string | null
          department?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          permissions?: Json | null
          phone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_role?: string
          created_at?: string | null
          department?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          permissions?: Json | null
          phone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      // AML Tables
      aml_alerts: {
        Row: {
          alert_id: string
          alert_type: string
          assigned_to: string | null
          created_at: string | null
          escalated_to: string | null
          escalation_reason: string | null
          false_positive_reason: string | null
          id: string
          investigation_completed: string | null
          investigation_started: string | null
          resolution: string | null
          resolution_notes: string | null
          risk_score: number | null
          rule_id: string
          severity: string
          status: string
          transaction_id: string | null
          triggered_data: Json
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          alert_id: string
          alert_type: string
          assigned_to?: string | null
          created_at?: string | null
          escalated_to?: string | null
          escalation_reason?: string | null
          false_positive_reason?: string | null
          id?: string
          investigation_completed?: string | null
          investigation_started?: string | null
          resolution?: string | null
          resolution_notes?: string | null
          risk_score?: number | null
          rule_id: string
          severity: string
          status?: string
          transaction_id?: string | null
          triggered_data: Json
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          alert_id?: string
          alert_type?: string
          assigned_to?: string | null
          created_at?: string | null
          escalated_to?: string | null
          escalation_reason?: string | null
          false_positive_reason?: string | null
          id?: string
          investigation_completed?: string | null
          investigation_started?: string | null
          resolution?: string | null
          resolution_notes?: string | null
          risk_score?: number | null
          rule_id?: string
          severity?: string
          status?: string
          transaction_id?: string | null
          triggered_data?: Json
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aml_alerts_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "aml_monitoring_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      aml_customer_due_diligence: {
        Row: {
          adverse_media_check_date: string | null
          adverse_media_checked: boolean | null
          created_at: string | null
          enhanced_dd_completed: boolean | null
          enhanced_dd_required: boolean | null
          id: string
          last_review_date: string
          next_review_date: string
          notes: string | null
          pep_status: boolean | null
          reviewed_by: string | null
          risk_factors: Json | null
          risk_rating: string
          sanctions_check_date: string | null
          sanctions_checked: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          adverse_media_check_date?: string | null
          adverse_media_checked?: boolean | null
          created_at?: string | null
          enhanced_dd_completed?: boolean | null
          enhanced_dd_required?: boolean | null
          id?: string
          last_review_date?: string
          next_review_date: string
          notes?: string | null
          pep_status?: boolean | null
          reviewed_by?: string | null
          risk_factors?: Json | null
          risk_rating: string
          sanctions_check_date?: string | null
          sanctions_checked?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          adverse_media_check_date?: string | null
          adverse_media_checked?: boolean | null
          created_at?: string | null
          enhanced_dd_completed?: boolean | null
          enhanced_dd_required?: boolean | null
          id?: string
          last_review_date?: string
          next_review_date?: string
          notes?: string | null
          pep_status?: boolean | null
          reviewed_by?: string | null
          risk_factors?: Json | null
          risk_rating?: string
          sanctions_check_date?: string | null
          sanctions_checked?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      aml_suspicious_activity_reports: {
        Row: {
          activity_date: string
          activity_type: string
          amount_involved: number | null
          created_at: string | null
          currency: string | null
          description: string
          fic_reference_number: string | null
          fic_submission_date: string | null
          id: string
          investigation_notes: string | null
          priority: string
          reported_by: string
          reported_date: string | null
          resolution_notes: string | null
          sar_number: string
          status: string
          suspicion_indicators: Json
          transaction_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          activity_date: string
          activity_type: string
          amount_involved?: number | null
          created_at?: string | null
          currency?: string | null
          description: string
          fic_reference_number?: string | null
          fic_submission_date?: string | null
          id?: string
          investigation_notes?: string | null
          priority?: string
          reported_by: string
          reported_date?: string | null
          resolution_notes?: string | null
          sar_number: string
          status?: string
          suspicion_indicators?: Json
          transaction_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          activity_date?: string
          activity_type?: string
          amount_involved?: number | null
          created_at?: string | null
          currency?: string | null
          description?: string
          fic_reference_number?: string | null
          fic_submission_date?: string | null
          id?: string
          investigation_notes?: string | null
          priority?: string
          reported_by?: string
          reported_date?: string | null
          resolution_notes?: string | null
          sar_number?: string
          status?: string
          suspicion_indicators?: Json
          transaction_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      // Core Business Tables
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          phone: string | null
          id_number: string | null
          address: string | null
          date_of_birth: string | null
          employment_status: string | null
          monthly_income: number | null
          created_at: string | null
          updated_at: string | null
          is_admin: boolean | null
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          id_number?: string | null
          address?: string | null
          date_of_birth?: string | null
          employment_status?: string | null
          monthly_income?: number | null
          created_at?: string | null
          updated_at?: string | null
          is_admin?: boolean | null
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          id_number?: string | null
          address?: string | null
          date_of_birth?: string | null
          employment_status?: string | null
          monthly_income?: number | null
          created_at?: string | null
          updated_at?: string | null
          is_admin?: boolean | null
        }
        Relationships: []
      }
      companies: {
        Row: {
          id: string
          name: string
          industry: string | null
          employee_count: number | null
          address: string | null
          contact_person: string | null
          contact_email: string | null
          contact_phone: string | null
          partnership_status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          industry?: string | null
          employee_count?: number | null
          address?: string | null
          contact_person?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          partnership_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          industry?: string | null
          employee_count?: number | null
          address?: string | null
          contact_person?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          partnership_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      loan_applications: {
        Row: {
          id: string
          user_id: string
          company_id: string | null
          loan_amount: number
          loan_term: number
          purpose: string | null
          status: string
          application_date: string
          approval_date: string | null
          disbursement_date: string | null
          interest_rate: number | null
          monthly_payment: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          company_id?: string | null
          loan_amount: number
          loan_term: number
          purpose?: string | null
          status?: string
          application_date?: string
          approval_date?: string | null
          disbursement_date?: string | null
          interest_rate?: number | null
          monthly_payment?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          company_id?: string | null
          loan_amount?: number
          loan_term?: number
          purpose?: string | null
          status?: string
          application_date?: string
          approval_date?: string | null
          disbursement_date?: string | null
          interest_rate?: number | null
          monthly_payment?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loan_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_applications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          }
        ]
      }
      transactions: {
        Row: {
          id: string
          loan_application_id: string | null
          user_id: string
          transaction_type: string
          amount: number
          status: string
          reference_number: string | null
          description: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          loan_application_id?: string | null
          user_id: string
          transaction_type: string
          amount: number
          status?: string
          reference_number?: string | null
          description?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          loan_application_id?: string | null
          user_id?: string
          transaction_type?: string
          amount?: number
          status?: string
          reference_number?: string | null
          description?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          }
        ]
      }
      aml_monitoring_rules: {
        Row: {
          id: string
          rule_name: string
          description: string | null
          rule_type: string
          threshold_value: number | null
          risk_weight: number | null
          is_active: boolean
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          rule_name: string
          description?: string | null
          rule_type: string
          threshold_value?: number | null
          risk_weight?: number | null
          is_active?: boolean
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          rule_name?: string
          description?: string | null
          rule_type?: string
          threshold_value?: number | null
          risk_weight?: number | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      aml_transaction_monitoring: {
        Row: {
          id: string
          transaction_id: string | null
          user_id: string | null
          risk_score: number | null
          risk_factors: Json | null
          amount: number | null
          flagged_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          transaction_id?: string | null
          user_id?: string | null
          risk_score?: number | null
          risk_factors?: Json | null
          amount?: number | null
          flagged_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          transaction_id?: string | null
          user_id?: string | null
          risk_score?: number | null
          risk_factors?: Json | null
          amount?: number | null
          flagged_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aml_transaction_monitoring_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aml_transaction_monitoring_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [view: string]: unknown
    }
    Functions: {
      [functionName: string]: unknown
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T] extends { Row: infer R } ? R : never
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T] extends { Insert: infer I } ? I : never
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T] extends { Update: infer U } ? U : never