import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@supabase/supabase-js';

export type KYCDocumentStatus = 'not_submitted' | 'pending' | 'verified' | 'rejected';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  idNumber?: string;
  employerId?: string;
  employerName?: string;
  jobTitle?: string;
  monthlyIncome?: number;
  kycStatus: {
    identityDocument: KYCDocumentStatus;
    proofOfIncome: KYCDocumentStatus;
    proofOfAddress: KYCDocumentStatus;
    selfie: KYCDocumentStatus;
    overall: KYCDocumentStatus;
  };
  isComplete: boolean;
}

interface UserState {
  currentUser: User | null;
  profile: UserProfile | null;
  isProfileLoading: boolean;
  error: string | null;

  // Actions
  setCurrentUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  setProfileLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      currentUser: null,
      profile: null,
      isProfileLoading: false,
      error: null,

      setCurrentUser: (user) => set({ currentUser: user }),
      
      setProfile: (profile) => set({ profile }),
      
      updateProfile: (data) => set((state) => ({
        profile: state.profile ? { ...state.profile, ...data } : null,
      })),
      
      setProfileLoading: (isProfileLoading) => set({ isProfileLoading }),
      
      setError: (error) => set({ error }),
      
      reset: () => set({
        currentUser: null,
        profile: null,
        error: null,
      }),
    }),
    {
      name: 'buffr-user-storage',
      partialize: (state) => ({
        // We don't persist sensitive information
        profile: state.profile ? {
          id: state.profile.id,
          fullName: state.profile.fullName,
          email: state.profile.email,
          isComplete: state.profile.isComplete,
        } : null,
      }),
    }
  )
);