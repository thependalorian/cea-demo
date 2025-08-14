import { create } from 'zustand';

interface LoanUIState {
  selectedLoanId?: string;
  setSelectedLoanId: (id?: string) => void;
}

export const useLoanStore = create<LoanUIState>((set) => ({
  selectedLoanId: undefined,
  setSelectedLoanId: (id) => set({ selectedLoanId: id }),
}));
