import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type LoanStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'completed';

export interface LoanApplication {
  id?: string;
  amount: number;
  term: number;
  purpose: string;
  applicationDate: string;
  status: LoanStatus;
  employerId: string;
  userId: string;
}

interface LoanState {
  currentApplication: LoanApplication | null;
  draftApplication: Partial<LoanApplication>;
  loanCalculatorData: {
    amount: number;
    term: number;
    monthlyPayment: number;
    totalRepayment: number;
    interestRate: number;
  };
  
  // Actions
  setCurrentApplication: (application: LoanApplication | null) => void;
  updateDraftApplication: (data: Partial<LoanApplication>) => void;
  resetDraftApplication: () => void;
  updateLoanCalculatorData: (data: Partial<LoanState['loanCalculatorData']>) => void;
  calculateLoan: () => void;
}

// Initial state for draft application
const initialDraftApplication: Partial<LoanApplication> = {
  amount: 0,
  term: 1,
  purpose: '',
};

// Initial calculator data
const initialCalculatorData = {
  amount: 5000,
  term: 2,
  monthlyPayment: 0,
  totalRepayment: 0,
  interestRate: 5,
};

export const useLoanStore = create<LoanState>()(
  persist(
    (set, get) => ({
      currentApplication: null,
      draftApplication: initialDraftApplication,
      loanCalculatorData: initialCalculatorData,

      setCurrentApplication: (application) => set({ currentApplication: application }),
      
      updateDraftApplication: (data) => set((state) => ({
        draftApplication: { ...state.draftApplication, ...data },
      })),
      
      resetDraftApplication: () => set({
        draftApplication: initialDraftApplication,
      }),
      
      updateLoanCalculatorData: (data) => set((state) => ({
        loanCalculatorData: { ...state.loanCalculatorData, ...data },
      })),
      
      calculateLoan: () => {
        const { amount, term, interestRate } = get().loanCalculatorData;
        
        // Calculate monthly interest rate
        const monthlyInterestRate = interestRate / 100 / 12;
        
        // Calculate monthly payment using the formula: P × (r × (1 + r)^n) ÷ ((1 + r)^n - 1)
        const monthlyPayment = 
          (amount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, term)) / 
          (Math.pow(1 + monthlyInterestRate, term) - 1);
        
        const totalRepayment = monthlyPayment * term;
        
        set((state) => ({
          loanCalculatorData: {
            ...state.loanCalculatorData,
            monthlyPayment,
            totalRepayment,
          },
        }));
      },
    }),
    {
      name: 'buffr-loan-storage',
      partialize: (state) => ({
        draftApplication: state.draftApplication,
        loanCalculatorData: state.loanCalculatorData,
      }),
    }
  )
);