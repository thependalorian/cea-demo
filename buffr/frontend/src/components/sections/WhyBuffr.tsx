import React from 'react';
import PageContainer from '@/components/layout/PageContainer';
import { IOSCard } from '@/components/ui/ios-card';

// Component: WhyBuffr
// Purpose: Feature highlights in three iOS-styled cards
// Location: src/components/sections/WhyBuffr.tsx

export const WhyBuffr: React.FC = () => (
  <section className="py-20 bg-base-200/50 text-base-content">
    <PageContainer>
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold tracking-tight mb-4">Why Choose Buffr Lend?</h2>
        <p className="text-xl text-base-content/70 max-w-3xl mx-auto">
          Experience the future of financial inclusion with AI-powered micro-lending
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <IOSCard className="p-8">
          <div className="rounded-full bg-primary/10 p-4 mb-6 w-16 h-16 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-primary">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-3">Competitive Rates</h3>
          <p className="text-base-content/70">15% once-off interest rate - the most affordable micro-lender in Namibia</p>
        </IOSCard>
        <IOSCard className="p-8">
          <div className="rounded-full bg-success/10 p-4 mb-6 w-16 h-16 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-success">
              <path d="M9 12l2 2 4-4"></path>
              <path d="M21 12c-1 0-4-1-4-4s3-4 4-4"></path>
              <path d="M3 12c1 0 4-1 4-4s-3-4-4-4"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-3">AI-Powered</h3>
          <p className="text-base-content/70">Advanced AI technology for faster processing and better risk assessment</p>
        </IOSCard>
        <IOSCard className="p-8">
          <div className="rounded-full bg-warning/10 p-4 mb-6 w-16 h-16 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-warning">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>
              <circle cx="9" cy="9" r="2"></circle>
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-3">Transparent</h3>
          <p className="text-base-content/70">Clear terms, no hidden fees, and complete transparency in all transactions</p>
        </IOSCard>
      </div>
    </PageContainer>
  </section>
);

export default WhyBuffr;


