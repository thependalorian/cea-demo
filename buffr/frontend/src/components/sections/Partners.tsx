import React from 'react';
import PageContainer from '@/components/layout/PageContainer';
import { PartnerCarousel } from '@/components/ui/partner-carousel';

// Component: Partners
// Purpose: Displays partner employers with carousel
// Location: src/components/sections/Partners.tsx

export const Partners: React.FC = () => (
  <section className="py-20 bg-base-200/50 text-base-content">
    <PageContainer>
      <div className="mb-12">
        <h2 className="text-center text-2xl font-semibold mb-6">Partner Employers</h2>
        <PartnerCarousel
          partners={[
            { name: 'Namibia Telecom', logoSrc: '/logos/namibia-telecom.svg' },
            { name: 'Ministry of Finance', logoSrc: '/logos/ministry-finance.svg' },
            { name: 'Bank of Namibia', logoSrc: '/logos/bank-of-namibia.svg' },
            { name: 'Namibia Power Corp', logoSrc: '/logos/nam-power.svg' },
            { name: 'University of Namibia', logoSrc: '/logos/unam.svg' },
          ]}
        />
      </div>
    </PageContainer>
  </section>
);

export default Partners;


