export interface LoanApplication { id: string; application_id: string; user_id: string; company_id?: string; loan_amount: number; loan_term: number; status: string; created_at?: string }
