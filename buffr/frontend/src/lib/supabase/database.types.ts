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
      affordability_calculations: {
        Row: {
          affordability_score: number
          created_at: string | null
          discretionary_income: number
          dti_ratio: number
          existing_debt_obligations: number
          id: string
          loan_application_id: string | null
          monthly_expenses: number
          monthly_income: number
          namfisa_compliant: boolean
          recommendation: string | null
          risk_category: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          affordability_score: number
          created_at?: string | null
          discretionary_income: number
          dti_ratio: number
          existing_debt_obligations?: number
          id?: string
          loan_application_id?: string | null
          monthly_expenses: number
          monthly_income: number
          namfisa_compliant?: boolean
          recommendation?: string | null
          risk_category: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          affordability_score?: number
          created_at?: string | null
          discretionary_income?: number
          dti_ratio?: number
          existing_debt_obligations?: number
          id?: string
          loan_application_id?: string | null
          monthly_expenses?: number
          monthly_income?: number
          namfisa_compliant?: boolean
          recommendation?: string | null
          risk_category?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affordability_calculations_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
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
      aml_compliance_reports: {
        Row: {
          alerts_generated: number | null
          compliance_score: number | null
          created_at: string | null
          generated_by: string
          id: string
          report_data: Json
          report_type: string
          reporting_period_end: string
          reporting_period_start: string
          reviewed_by: string | null
          sars_filed: number | null
          status: string | null
          submission_date: string | null
          submission_reference: string | null
          total_amount: number | null
          total_transactions: number | null
          updated_at: string | null
        }
        Insert: {
          alerts_generated?: number | null
          compliance_score?: number | null
          created_at?: string | null
          generated_by: string
          id?: string
          report_data?: Json
          report_type: string
          reporting_period_end: string
          reporting_period_start: string
          reviewed_by?: string | null
          sars_filed?: number | null
          status?: string | null
          submission_date?: string | null
          submission_reference?: string | null
          total_amount?: number | null
          total_transactions?: number | null
          updated_at?: string | null
        }
        Update: {
          alerts_generated?: number | null
          compliance_score?: number | null
          created_at?: string | null
          generated_by?: string
          id?: string
          report_data?: Json
          report_type?: string
          reporting_period_end?: string
          reporting_period_start?: string
          reviewed_by?: string | null
          sars_filed?: number | null
          status?: string | null
          submission_date?: string | null
          submission_reference?: string | null
          total_amount?: number | null
          total_transactions?: number | null
          updated_at?: string | null
        }
        Relationships: []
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
      aml_monitoring_rules: {
        Row: {
          alert_severity: string
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          rule_name: string
          rule_parameters: Json
          rule_type: string
          updated_at: string | null
        }
        Insert: {
          alert_severity?: string
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          rule_name: string
          rule_parameters: Json
          rule_type: string
          updated_at?: string | null
        }
        Update: {
          alert_severity?: string
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          rule_name?: string
          rule_parameters?: Json
          rule_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      aml_sanctions_lists: {
        Row: {
          country: string | null
          effective_date: string | null
          entity_name: string
          entity_type: string | null
          id: string
          identifiers: Json | null
          is_active: boolean | null
          last_updated: string | null
          list_name: string
          list_type: string
          risk_level: string | null
          source: string
        }
        Insert: {
          country?: string | null
          effective_date?: string | null
          entity_name: string
          entity_type?: string | null
          id?: string
          identifiers?: Json | null
          is_active?: boolean | null
          last_updated?: string | null
          list_name: string
          list_type: string
          risk_level?: string | null
          source: string
        }
        Update: {
          country?: string | null
          effective_date?: string | null
          entity_name?: string
          entity_type?: string | null
          id?: string
          identifiers?: Json | null
          is_active?: boolean | null
          last_updated?: string | null
          list_name?: string
          list_type?: string
          risk_level?: string | null
          source?: string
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
      aml_training_records: {
        Row: {
          certificate_number: string | null
          completion_date: string
          created_at: string | null
          expiry_date: string | null
          id: string
          status: string | null
          training_hours: number | null
          training_provider: string | null
          training_type: string
          user_id: string
        }
        Insert: {
          certificate_number?: string | null
          completion_date: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          status?: string | null
          training_hours?: number | null
          training_provider?: string | null
          training_type: string
          user_id: string
        }
        Update: {
          certificate_number?: string | null
          completion_date?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          status?: string | null
          training_hours?: number | null
          training_provider?: string | null
          training_type?: string
          user_id?: string
        }
        Relationships: []
      }
      aml_transaction_monitoring: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          destination_account: string | null
          flagged_rules: Json | null
          id: string
          monitoring_status: string | null
          review_date: string | null
          review_notes: string | null
          reviewed_by: string | null
          risk_score: number | null
          source_account: string | null
          transaction_date: string
          transaction_id: string
          transaction_type: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          destination_account?: string | null
          flagged_rules?: Json | null
          id?: string
          monitoring_status?: string | null
          review_date?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          risk_score?: number | null
          source_account?: string | null
          transaction_date: string
          transaction_id: string
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          destination_account?: string | null
          flagged_rules?: Json | null
          id?: string
          monitoring_status?: string | null
          review_date?: string | null
          review_notes?: string | null
          reviewed_by?: string | null
          risk_score?: number | null
          source_account?: string | null
          transaction_date?: string
          transaction_id?: string
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          admin_id: string | null
          application_id: string | null
          company_id: string | null
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          event_data: Json | null
          event_description: string | null
          event_type: string
          id: string
          ip_address: unknown | null
          new_values: Json | null
          old_values: Json | null
          request_headers: Json | null
          retention_period: number | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          admin_id?: string | null
          application_id?: string | null
          company_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_data?: Json | null
          event_description?: string | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          request_headers?: Json | null
          retention_period?: number | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          admin_id?: string | null
          application_id?: string | null
          company_id?: string | null
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          event_data?: Json | null
          event_description?: string | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          request_headers?: Json | null
          retention_period?: number | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_schedules: {
        Row: {
          attempt_count: number | null
          collected_amount: number | null
          collection_amount: number
          collection_method: string | null
          collection_type: string
          company_id: string | null
          created_at: string | null
          failure_reason: string | null
          id: string
          loan_application_id: string | null
          processed_at: string | null
          scheduled_date: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          attempt_count?: number | null
          collected_amount?: number | null
          collection_amount: number
          collection_method?: string | null
          collection_type: string
          company_id?: string | null
          created_at?: string | null
          failure_reason?: string | null
          id?: string
          loan_application_id?: string | null
          processed_at?: string | null
          scheduled_date: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          attempt_count?: number | null
          collected_amount?: number | null
          collection_amount?: number
          collection_method?: string | null
          collection_type?: string
          company_id?: string | null
          created_at?: string | null
          failure_reason?: string | null
          id?: string
          loan_application_id?: string | null
          processed_at?: string | null
          scheduled_date?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_schedules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_schedules_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_transactions: {
        Row: {
          collection_date: string | null
          created_at: string | null
          deduction_amount: number
          deduction_percentage: number | null
          employee_id: string | null
          employer_id: string | null
          failure_reason: string | null
          gross_salary: number | null
          id: string
          loan_application_id: string | null
          net_salary: number | null
          processed_date: string | null
          reference_number: string | null
          schedule_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          collection_date?: string | null
          created_at?: string | null
          deduction_amount?: number
          deduction_percentage?: number | null
          employee_id?: string | null
          employer_id?: string | null
          failure_reason?: string | null
          gross_salary?: number | null
          id?: string
          loan_application_id?: string | null
          net_salary?: number | null
          processed_date?: string | null
          reference_number?: string | null
          schedule_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          collection_date?: string | null
          created_at?: string | null
          deduction_amount?: number
          deduction_percentage?: number | null
          employee_id?: string | null
          employer_id?: string | null
          failure_reason?: string | null
          gross_salary?: number | null
          id?: string
          loan_application_id?: string | null
          net_salary?: number | null
          processed_date?: string | null
          reference_number?: string | null
          schedule_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_transactions_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_transactions_loan_application_id_fkey"
            columns: ["loan_application_id"]
            isOneToOne: false
            referencedRelation: "loan_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      company_onboarding_requests: {
        Row: {
          assigned_to: string | null
          company_name: string
          company_size: string | null
          contact_email: string
          contact_name: string
          contact_phone: string | null
          contact_title: string | null
          created_at: string | null
          current_employee_benefits: string | null
          estimated_loan_volume: number | null
          follow_up_date: string | null
          id: string
          industry: string | null
          marketing_campaign: string | null
          notes: string | null
          number_of_employees: number | null
          preferred_loan_terms: string | null
          reason_for_interest: string | null
          referral_source: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          company_name: string
          company_size?: string | null
          contact_email: string
          contact_name: string
          contact_phone?: string | null
          contact_title?: string | null
          created_at?: string | null
          current_employee_benefits?: string | null
          estimated_loan_volume?: number | null
          follow_up_date?: string | null
          id?: string
          industry?: string | null
          marketing_campaign?: string | null
          notes?: string | null
          number_of_employees?: number | null
          preferred_loan_terms?: string | null
          reason_for_interest?: string | null
          referral_source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          company_name?: string
          company_size?: string | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string | null
          contact_title?: string | null
          created_at?: string | null
          current_employee_benefits?: string | null
          estimated_loan_volume?: number | null
          follow_up_date?: string | null
          id?: string
          industry?: string | null
          marketing_campaign?: string | null
          notes?: string | null
          number_of_employees?: number | null
          preferred_loan_terms?: string | null
          reason_for_interest?: string | null
          referral_source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_company_onboarding_assigned_to"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      company_partnership_lookup: {
        Row: {
          company_aliases: string[] | null
          company_domain: string | null
          company_name: string
          company_size: string | null
          created_at: string | null
          headquarters_location: string | null
          id: string
          industry_sector: string | null
          is_public_searchable: boolean | null
          normalized_company_name: string
          partner_company_id: string | null
          partnership_status: string | null
          updated_at: string | null
        }
        Insert: {
          company_aliases?: string[] | null
          company_domain?: string | null
          company_name: string
          company_size?: string | null
          created_at?: string | null
          headquarters_location?: string | null
          id?: string
          industry_sector?: string | null
          is_public_searchable?: boolean | null
          normalized_company_name: string
          partner_company_id?: string | null
          partnership_status?: string | null
          updated_at?: string | null
        }
        Update: {
          company_aliases?: string[] | null
          company_domain?: string | null
          company_name?: string
          company_size?: string | null
          created_at?: string | null
          headquarters_location?: string | null
          id?: string
          industry_sector?: string | null
          is_public_searchable?: boolean | null
          normalized_company_name?: string
          partner_company_id?: string | null
          partnership_status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_partnership_lookup_partner_company_id_fkey"
            columns: ["partner_company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          access_level: string | null
          application_id: string | null
          bucket_name: string | null
          cdn_url: string | null
          checksum: string | null
          company_id: string | null
          created_at: string | null
          document_metadata: Json | null
          document_type: string
          encrypted_key: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          ocr_extracted_text: string | null
          storage_region: string | null
          updated_at: string | null
          uploaded_by: string | null
          user_id: string
          verification_notes: string | null
          verification_score: number | null
          verification_status: string | null
          verified_by: string | null
        }
        Insert: {
          access_level?: string | null
          application_id?: string | null
          bucket_name?: string | null
          cdn_url?: string | null
          checksum?: string | null
          company_id?: string | null
          created_at?: string | null
          document_metadata?: Json | null
          document_type: string
          encrypted_key?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          ocr_extracted_text?: string | null
          storage_region?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          user_id: string
          verification_notes?: string | null
          verification_score?: number | null
          verification_status?: string | null
          verified_by?: string | null
        }
        Update: {
          access_level?: string | null
          application_id?: string | null
          bucket_name?: string | null
          cdn_url?: string | null
          checksum?: string | null
          company_id?: string | null
          created_at?: string | null
          document_metadata?: Json | null
          document_type?: string
          encrypted_key?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          ocr_extracted_text?: string | null
          storage_region?: string | null
          updated_at?: string | null
          uploaded_by?: string | null
          user_id?: string
          verification_notes?: string | null
          verification_score?: number | null
          verification_status?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_referrals: {
        Row: {
          additional_notes: string | null
          assigned_to: string | null
          company_email: string | null
          company_name: string
          company_phone: string | null
          conversion_to_onboarding_request: string | null
          created_at: string | null
          estimated_employee_count: number | null
          follow_up_date: string | null
          hr_contact_email: string | null
          hr_contact_name: string | null
          id: string
          reason_for_referral: string | null
          referral_bonus_amount: number | null
          referral_bonus_eligible: boolean | null
          referral_bonus_paid: boolean | null
          referral_status: string | null
          referrer_email: string
          referrer_name: string
          referrer_phone: string | null
          referrer_position: string | null
          updated_at: string | null
        }
        Insert: {
          additional_notes?: string | null
          assigned_to?: string | null
          company_email?: string | null
          company_name: string
          company_phone?: string | null
          conversion_to_onboarding_request?: string | null
          created_at?: string | null
          estimated_employee_count?: number | null
          follow_up_date?: string | null
          hr_contact_email?: string | null
          hr_contact_name: string
          id?: string
          reason_for_referral?: string | null
          referral_bonus_amount?: number | null
          referral_bonus_eligible?: boolean | null
          referral_bonus_paid?: boolean | null
          referral_status?: string | null
          referrer_email: string
          referrer_name: string
          referrer_phone?: string | null
          referrer_position?: string | null
          updated_at?: string | null
        }
        Update: {
          additional_notes?: string | null
          assigned_to?: string | null
          company_email?: string | null
          company_name?: string
          company_phone?: string | null
          conversion_to_onboarding_request?: string | null
          created_at?: string | null
          estimated_employee_count?: number | null
          follow_up_date?: string | null
          hr_contact_email?: string | null
          hr_contact_name?: string
          id?: string
          reason_for_referral?: string | null
          referral_bonus_amount?: number | null
          referral_bonus_eligible?: boolean | null
          referral_bonus_paid?: boolean | null
          referral_status?: string | null
          referrer_email?: string
          referrer_name?: string
          referrer_phone?: string | null
          referrer_position?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_referrals_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_referrals_conversion_to_onboarding_request_fkey"
            columns: ["conversion_to_onboarding_request"]
            isOneToOne: false
            referencedRelation: "company_onboarding_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_verifications: {
        Row: {
          company_id: string
          created_at: string | null
          department: string | null
          eligibility_reason: string | null
          employee_id: string
          employment_end_date: string | null
          employment_letter_path: string | null
          employment_start_date: string
          employment_type: string | null
          gross_monthly_salary: number | null
          id: string
          is_eligible_for_loans: boolean | null
          job_title: string | null
          net_monthly_salary: number | null
          payslip_paths: Json | null
          salary_currency: string | null
          updated_at: string | null
          user_id: string
          verification_method: string | null
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          department?: string | null
          eligibility_reason?: string | null
          employee_id: string
          employment_end_date?: string | null
          employment_letter_path?: string | null
          employment_start_date: string
          employment_type?: string | null
          gross_monthly_salary?: number | null
          id?: string
          is_eligible_for_loans?: boolean | null
          job_title?: string | null
          net_monthly_salary?: number | null
          payslip_paths?: Json | null
          salary_currency?: string | null
          updated_at?: string | null
          user_id: string
          verification_method?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          department?: string | null
          eligibility_reason?: string | null
          employee_id?: string
          employment_end_date?: string | null
          employment_letter_path?: string | null
          employment_start_date?: string
          employment_type?: string | null
          gross_monthly_salary?: number | null
          id?: string
          is_eligible_for_loans?: boolean | null
          job_title?: string | null
          net_monthly_salary?: number | null
          payslip_paths?: Json | null
          salary_currency?: string | null
          updated_at?: string | null
          user_id?: string
          verification_method?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_verifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_reconciliations: {
        Row: {
          collection_period: string
          created_at: string | null
          employer_id: string | null
          expected_amount: number
          id: string
          received_amount: number
          reconciled_at: string | null
          reconciliation_notes: string | null
          status: string | null
          transactions_expected: number | null
          transactions_received: number | null
          updated_at: string | null
          variance: number
          variance_percentage: number
        }
        Insert: {
          collection_period: string
          created_at?: string | null
          employer_id?: string | null
          expected_amount?: number
          id?: string
          received_amount?: number
          reconciled_at?: string | null
          reconciliation_notes?: string | null
          status?: string | null
          transactions_expected?: number | null
          transactions_received?: number | null
          updated_at?: string | null
          variance?: number
          variance_percentage?: number
        }
        Update: {
          collection_period?: string
          created_at?: string | null
          employer_id?: string | null
          expected_amount?: number
          id?: string
          received_amount?: number
          reconciled_at?: string | null
          reconciliation_notes?: string | null
          status?: string | null
          transactions_expected?: number | null
          transactions_received?: number | null
          updated_at?: string | null
          variance?: number
          variance_percentage?: number
        }
        Relationships: [
          {
            foreignKeyName: "employer_reconciliations_employer_id_fkey"
            columns: ["employer_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_reports: {
        Row: {
          created_at: string | null
          generated_by: string | null
          id: string
          report_data: Json
          report_file_path: string | null
          report_name: string
          report_period_end: string
          report_period_start: string
          report_summary: Json | null
          report_type: string
          reviewed_by: string | null
          status: string | null
          submission_date: string | null
          submitted_to: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          generated_by?: string | null
          id?: string
          report_data?: Json
          report_file_path?: string | null
          report_name?: string
          report_period_end?: string
          report_period_start?: string
          report_summary?: Json | null
          report_type?: string
          reviewed_by?: string | null
          status?: string | null
          submission_date?: string | null
          submitted_to?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_reports_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_reports_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_verifications: {
        Row: {
          application_id: string
          audit_log: Json | null
          company_id: string | null
          created_at: string | null
          decision: string | null
          document_complexity_level: string | null
          document_metadata: Json | null
          employee_verification_id: string | null
          estimated_processing_time: string | null
          id: string
          llava_analysis: Json | null
          llava_confidence_score: number | null
          llava_processing_time: number | null
          llava_provider_used: string | null
          manual_review_assigned_to: string | null
          manual_review_completed_at: string | null
          manual_review_notes: string | null
          personal_info: Json | null
          risk_level: string | null
          risk_score: number | null
          updated_at: string | null
          user_id: string
          verification_results: Json
          vision_processing_status: string | null
        }
        Insert: {
          application_id: string
          audit_log?: Json | null
          company_id?: string | null
          created_at?: string | null
          decision?: string | null
          document_complexity_level?: string | null
          document_metadata?: Json | null
          employee_verification_id?: string | null
          estimated_processing_time?: string | null
          id?: string
          llava_analysis?: Json | null
          llava_confidence_score?: number | null
          llava_processing_time?: number | null
          llava_provider_used?: string | null
          manual_review_assigned_to?: string | null
          manual_review_completed_at?: string | null
          manual_review_notes?: string | null
          personal_info?: Json | null
          risk_level?: string | null
          risk_score?: number | null
          updated_at?: string | null
          user_id: string
          verification_results?: Json
          vision_processing_status?: string | null
        }
        Update: {
          application_id?: string
          audit_log?: Json | null
          company_id?: string | null
          created_at?: string | null
          decision?: string | null
          document_complexity_level?: string | null
          document_metadata?: Json | null
          employee_verification_id?: string | null
          estimated_processing_time?: string | null
          id?: string
          llava_analysis?: Json | null
          llava_confidence_score?: number | null
          llava_processing_time?: number | null
          llava_provider_used?: string | null
          manual_review_assigned_to?: string | null
          manual_review_completed_at?: string | null
          manual_review_notes?: string | null
          personal_info?: Json | null
          risk_level?: string | null
          risk_score?: number | null
          updated_at?: string | null
          user_id?: string
          verification_results?: Json
          vision_processing_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyc_verifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_verifications_employee_verification_id_fkey"
            columns: ["employee_verification_id"]
            isOneToOne: false
            referencedRelation: "employee_verifications"
            referencedColumns: ["id"]
          },
                 ]
       }
      loan_applications: {
        Row: {
          admin_notes: string | null
          affordability_score: number | null
          application_id: string
          approved_at: string | null
          assigned_to: string | null
          company_id: string
          completed_at: string | null
          created_at: string | null
          dti_ratio: number | null
          employee_verification_id: string
          employment_info: Json | null
          fee_breakdown: Json | null
          funded_at: string | null
          id: string
          interest_rate: number | null
          kyc_verification_id: string | null
          loan_amount: number
          loan_term: number
          monthly_expenses: number | null
          monthly_income: number | null
          monthly_payment: number | null
          namfisa_compliant: boolean | null
          payroll_deduction_amount: number | null
          payroll_deduction_start_date: string | null
          remaining_balance: number | null
          risk_category: string | null
          status: string | null
          total_repayment: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          affordability_score?: number | null
          application_id: string
          approved_at?: string | null
          assigned_to?: string | null
          company_id: string
          completed_at?: string | null
          created_at?: string | null
          dti_ratio?: number | null
          employee_verification_id: string
          employment_info?: Json | null
          fee_breakdown?: Json | null
          funded_at?: string | null
          id?: string
          interest_rate?: number | null
          kyc_verification_id?: string | null
          loan_amount: number
          loan_term: number
          monthly_expenses?: number | null
          monthly_income?: number | null
          monthly_payment?: number | null
          namfisa_compliant?: boolean | null
          payroll_deduction_amount?: number | null
          payroll_deduction_start_date?: string | null
          remaining_balance?: number | null
          risk_category?: string | null
          status?: string | null
          total_repayment?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          affordability_score?: number | null
          application_id?: string
          approved_at?: string | null
          assigned_to?: string | null
          company_id?: string
          completed_at?: string | null
          created_at?: string | null
          dti_ratio?: number | null
          employee_verification_id?: string
          employment_info?: Json | null
          fee_breakdown?: Json | null
          funded_at?: string | null
          id?: string
          interest_rate?: number | null
          kyc_verification_id?: string | null
          loan_amount?: number
          loan_term?: number
          monthly_expenses?: number | null
          monthly_income?: number | null
          monthly_payment?: number | null
          namfisa_compliant?: boolean | null
          payroll_deduction_amount?: number | null
          payroll_deduction_start_date?: string | null
          remaining_balance?: number | null
          risk_category?: string | null
          status?: string | null
          total_repayment?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loan_applications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "partner_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_applications_employee_verification_id_fkey"
            columns: ["employee_verification_id"]
            isOneToOne: false
            referencedRelation: "employee_verifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_applications_kyc_verification_id_fkey"
            columns: ["kyc_verification_id"]
            isOneToOne: false
            referencedRelation: "kyc_verifications"
            referencedColumns: ["id"]
          },
                 ]
       }
      loan_rates: {
        Row: {
          admin_fee: number
          bank_monthly_fee: number
          bank_processing_fee: number
          bank_setup_fee: number
          bank_transaction_fee: number
          base_interest_rate: number
          compliance_fee: number
          created_at: string | null
          early_repayment_fee: number
          id: string
          insurance_fee: number
          late_payment_fee: number
          max_dti_ratio: number
          max_loan_amount: number
          max_loan_term: number
          min_monthly_income: number
          namfisa_levy: number
          namfisa_mls4_compliant: boolean
          realpay_monthly_fee: number
          realpay_processing_fee: number
          realpay_transaction_fee: number
          responsible_lending_enabled: boolean
          transparency_requirements: boolean
          updated_at: string | null
        }
        Insert: {
          admin_fee?: number
          bank_monthly_fee?: number
          bank_processing_fee?: number
          bank_setup_fee?: number
          bank_transaction_fee?: number
          base_interest_rate?: number
          compliance_fee?: number
          created_at?: string | null
          early_repayment_fee?: number
          id?: string
          insurance_fee?: number
          late_payment_fee?: number
          max_dti_ratio?: number
          max_loan_amount?: number
          max_loan_term?: number
          min_monthly_income?: number
          namfisa_levy?: number
          namfisa_mls4_compliant?: boolean
          realpay_monthly_fee?: number
          realpay_processing_fee?: number
          realpay_transaction_fee?: number
          responsible_lending_enabled?: boolean
          transparency_requirements?: boolean
          updated_at?: string | null
        }
        Update: {
          admin_fee?: number
          bank_monthly_fee?: number
          bank_processing_fee?: number
          bank_setup_fee?: number
          bank_transaction_fee?: number
          base_interest_rate?: number
          compliance_fee?: number
          created_at?: string | null
          early_repayment_fee?: number
          id?: string
          insurance_fee?: number
          late_payment_fee?: number
          max_dti_ratio?: number
          max_loan_amount?: number
          max_loan_term?: number
          min_monthly_income?: number
          namfisa_levy?: number
          namfisa_mls4_compliant?: boolean
          realpay_monthly_fee?: number
          realpay_processing_fee?: number
          realpay_transaction_fee?: number
          responsible_lending_enabled?: boolean
          transparency_requirements?: boolean
          updated_at?: string | null
        }
        Relationships: [         ]
       }
      loan_terms: {
        Row: {
          approved_by: string | null
          company_tier: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          effective_date: string
          employment_type: string | null
          expiry_date: string | null
          id: string
          is_active: boolean | null
          loan_product: string | null
          namfisa_reference: string | null
          term_category: string
          term_name: string
          term_value: Json
          updated_at: string | null
        }
        Insert: {
          approved_by?: string | null
          company_tier?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          effective_date?: string
          employment_type?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          loan_product?: string | null
          namfisa_reference?: string | null
          term_category: string
          term_name: string
          term_value: Json
          updated_at?: string | null
        }
        Update: {
          approved_by?: string | null
          company_tier?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          effective_date?: string
          employment_type?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          loan_product?: string | null
          namfisa_reference?: string | null
          term_category?: string
          term_name?: string
          term_value?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loan_terms_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_terms_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
                 ]
       }
      rag_pipeline_state: {
        Row: {
          id: string
          pipeline_id: string
          pipeline_type: string
          last_check_time: string | null
          known_files: Json
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          pipeline_id: string
          pipeline_type: string
          last_check_time?: string | null
          known_files?: Json
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          pipeline_id?: string
          pipeline_type?: string
          last_check_time?: string | null
          known_files?: Json
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      document_metadata: {
        Row: {
          id: string
          file_title: string
          file_url: string | null
          file_path: string | null
          file_size: number | null
          mime_type: string | null
          last_modified: string | null
          document_schema: Json
          processing_status: string
          error_message: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          file_title: string
          file_url?: string | null
          file_path?: string | null
          file_size?: number | null
          mime_type?: string | null
          last_modified?: string | null
          document_schema?: Json
          processing_status?: string
          error_message?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          file_title?: string
          file_url?: string | null
          file_path?: string | null
          file_size?: number | null
          mime_type?: string | null
          last_modified?: string | null
          document_schema?: Json
          processing_status?: string
          error_message?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      document_rows: {
        Row: {
          id: string
          dataset_id: string
          row_data: Json
          row_index: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          dataset_id: string
          row_data: Json
          row_index?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          dataset_id?: string
          row_data?: Json
          row_index?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_rows_dataset_id_fkey"
            columns: ["dataset_id"]
            isOneToOne: false
            referencedRelation: "document_metadata"
            referencedColumns: ["id"]
          },
        ]
      }
      namfisa_compliance: {
        Row: {
          aml_compliance_status: string | null
          aml_policy_document: string | null
          annual_reporting_enabled: boolean | null
          application_date: string | null
          approval_date: string | null
          audit_findings: Json | null
          capital_adequacy_ratio: number | null
          capital_requirement: number | null
          compliance_certificates: Json | null
          compliance_officer_email: string | null
          compliance_officer_name: string | null
          compliance_officer_phone: string | null
          corrective_actions: Json | null
          created_at: string | null
          current_capital: number | null
          current_customer_count: number | null
          current_monthly_volume: number | null
          data_protection_policy: string | null
          data_protection_status: string | null
          expiry_date: string | null
          id: string
          kyc_compliance_status: string | null
          kyc_policy_document: string | null
          last_annual_report_date: string | null
          last_audit_date: string | null
          last_monthly_report_date: string | null
          last_quarterly_report_date: string | null
          license_certificate_path: string | null
          license_number: string | null
          license_status: string | null
          license_type: string | null
          max_customers: number | null
          max_monthly_volume: number | null
          max_transaction_amount: number | null
          monthly_reporting_enabled: boolean | null
          next_audit_date: string | null
          quarterly_reporting_enabled: boolean | null
          regulatory_correspondence: Json | null
          renewal_due_date: string | null
          risk_management_framework: string | null
          sandbox_conditions: Json | null
          sandbox_metrics: Json | null
          sandbox_phase: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          aml_compliance_status?: string | null
          aml_policy_document?: string | null
          annual_reporting_enabled?: boolean | null
          application_date?: string | null
          approval_date?: string | null
          audit_findings?: Json | null
          capital_adequacy_ratio?: number | null
          capital_requirement?: number | null
          compliance_certificates?: Json | null
          compliance_officer_email?: string | null
          compliance_officer_name?: string | null
          compliance_officer_phone?: string | null
          corrective_actions?: Json | null
          created_at?: string | null
          current_capital?: number | null
          current_customer_count?: number | null
          current_monthly_volume?: number | null
          data_protection_policy?: string | null
          data_protection_status?: string | null
          expiry_date?: string | null
          id?: string
          kyc_compliance_status?: string | null
          kyc_policy_document?: string | null
          last_annual_report_date?: string | null
          last_audit_date?: string | null
          last_monthly_report_date?: string | null
          last_quarterly_report_date?: string | null
          license_certificate_path?: string | null
          license_number?: string | null
          license_status?: string | null
          license_type?: string | null
          max_customers?: number | null
          max_monthly_volume?: number | null
          max_transaction_amount?: number | null
          monthly_reporting_enabled?: boolean | null
          next_audit_date?: string | null
          quarterly_reporting_enabled?: boolean | null
          regulatory_correspondence?: Json | null
          renewal_due_date?: string | null
          risk_management_framework?: string | null
          sandbox_conditions?: Json | null
          sandbox_metrics?: Json | null
          sandbox_phase?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          aml_compliance_status?: string | null
          aml_policy_document?: string | null
          annual_reporting_enabled?: boolean | null
          application_date?: string | null
          approval_date?: string | null
          audit_findings?: Json | null
          capital_adequacy_ratio?: number | null
          capital_requirement?: number | null
          compliance_certificates?: Json | null
          compliance_officer_email?: string | null
          compliance_officer_name?: string | null
          compliance_officer_phone?: string | null
          corrective_actions?: Json | null
          created_at?: string | null
          current_capital?: number | null
          current_customer_count?: number | null
          current_monthly_volume?: number | null
          data_protection_policy?: string | null
          data_protection_status?: string | null
          expiry_date?: string | null
          id?: string
          kyc_compliance_status?: string | null
          kyc_policy_document?: string | null
          last_annual_report_date?: string | null
          last_audit_date?: string | null
          last_monthly_report_date?: string | null
          last_quarterly_report_date?: string | null
          license_certificate_path?: string | null
          license_number?: string | null
          license_status?: string | null
          license_type?: string | null
          max_customers?: number | null
          max_monthly_volume?: number | null
          max_transaction_amount?: number | null
          monthly_reporting_enabled?: boolean | null
          next_audit_date?: string | null
          quarterly_reporting_enabled?: boolean | null
          regulatory_correspondence?: Json | null
          renewal_due_date?: string | null
          risk_management_framework?: string | null
          sandbox_conditions?: Json | null
          sandbox_metrics?: Json | null
          sandbox_phase?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "namfisa_compliance_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      kyc_analytics_with_llava: {
        Row: {
          analysis_date: string | null
          approved_count: number | null
          avg_llava_confidence: number | null
          avg_processing_time_ms: number | null
          avg_risk_score: number | null
          decision: string | null
          document_complexity_level: string | null
          llava_provider_used: string | null
          manual_review_count: number | null
          rejected_count: number | null
          risk_level: string | null
          total_verifications: number | null
          vision_processing_failures: number | null
          vision_processing_status: string | null
        }
        Relationships: []
      }
      user_dashboard_stats: {
        Row: {
          approved_loans: number | null
          last_application_date: string | null
          pending_loans: number | null
          rejected_loans: number | null
          total_approved_amount: number | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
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