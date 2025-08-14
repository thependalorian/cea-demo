import React from "react";
import { Helmet } from "react-helmet-async";
import HeroSection from "@/features/landing/HeroSection";
import { Separator } from "@/components/ui/separator";
import PageContainer from "@/components/layout/PageContainer";
import Stats from "@/features/landing/Stats";
import HowItWorks from "@/components/sections/HowItWorks";
import CalculatorSection from "@/components/sections/CalculatorSection";
import EmployerVerification from "@/components/sections/EmployerVerification";
import Partners from "@/components/sections/Partners";
import WhyBuffr from "@/components/sections/WhyBuffr";

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Helmet>
        <title>Buffr Lend — Namibia's Most Affordable Micro-Lender | Financial Inclusion Platform</title>
        <meta name="description" content="Apply for transparent, affordable loans with 15% competitive rates. Calculate repayments, verify your employer, and receive funds quickly with Buffr Lend's AI-powered financial inclusion platform." />
        <link rel="canonical" href={typeof window !== 'undefined' ? window.location.origin : 'https://www.lend.buffr.ai'} />
        <meta property="og:title" content="Buffr Lend — Financial Inclusion Platform" />
        <meta property="og:description" content="Transparent, affordable micro-loans powered by AI. Verify employer, apply, and receive funds fast." />
        <meta property="og:image" content={`${typeof window !== 'undefined' ? window.location.origin : ''}/og-image.png`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      <HeroSection />
      
      <HowItWorks />
      
      <section className="py-12 bg-base-100 text-base-content">
        <PageContainer>
          <Stats />
        </PageContainer>
      </section>

      <CalculatorSection />
      
      <Separator className="bg-border" />
      
      <EmployerVerification />
      
      <Separator className="bg-border" />
      
      <Partners />
      <WhyBuffr />



      
    </div>
  );
};

export default LandingPage;