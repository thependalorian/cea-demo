import React from 'react';
import Header from './Header';
import Footer from './Footer';

// Component: MarketingLayout
// Purpose: Public-facing layout wrapper that applies brand colors and spacing
// Location: src/components/layout/MarketingLayout.tsx

const MarketingLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-background/90 text-base-content backdrop-blur-md">
    <Header />
    <main className="buffr-fade-in">{children}</main>
    <Footer />
  </div>
);

export default MarketingLayout;