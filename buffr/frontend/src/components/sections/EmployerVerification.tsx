import React from 'react';
import PageContainer from '@/components/layout/PageContainer';
import { IOSCard } from '@/components/ui/ios-card';
import CompanyLookup from '@/features/landing/CompanyLookup';

// Component: EmployerVerification
// Purpose: Employer verification CTA and input wrapped in iOS-styled card
// Location: src/components/sections/EmployerVerification.tsx

export const EmployerVerification: React.FC = () => (
  <section className="py-20 bg-gradient-to-b from-base-100 to-base-200/40 text-base-content">
    <PageContainer>
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold tracking-tight mb-4">Employer Verification</h2>
        <p className="text-xl text-base-content/70 max-w-2xl mx-auto">
          Verify your employer to ensure eligibility for Buffr Lend's micro-lending services
        </p>
      </div>
      <div className="flex justify-center">
        <IOSCard className="w-full max-w-2xl p-6">
          <CompanyLookup />
        </IOSCard>
      </div>
    </PageContainer>
  </section>
);

export default EmployerVerification;


