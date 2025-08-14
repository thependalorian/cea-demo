import React from "react";
import { Helmet } from "react-helmet-async";
import KYCVerification from "@/features/kyc/KYCVerification";
import PageContainer from "@/components/layout/PageContainer";
import PageSection from "@/components/layout/PageSection";

const KYCVerificationPage = () => {
  return (
    <PageContainer className="py-8 text-foreground">
      <Helmet>
        <title>KYC Verification — Buffr Lend</title>
        <meta name="description" content="Complete your KYC verification with Buffr Lend for secure loan processing" />
      </Helmet>
      <PageSection>
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">KYC Verification</h1>
          <p className="text-muted-foreground">
            Complete your Know Your Customer verification for secure loan processing
          </p>
        </div>
        <KYCVerification />
      </PageSection>
    </PageContainer>
  );
};

export default KYCVerificationPage;