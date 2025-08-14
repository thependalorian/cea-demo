import React from 'react';

// Component: Footer
// Purpose: Global footer with brand tone and neutral background
// Location: src/components/layout/Footer.tsx

const Footer = () => (
  <footer className="p-6 border-t border-border/60 bg-card/70 backdrop-blur-md supports-[backdrop-filter]:bg-card/60 rounded-t-2xl">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="Buffr" className="h-6 w-auto" />
        <span className="text-sm text-base-content/70">Accelerating Financial Inclusion</span>
      </div>
      <div className="flex items-center gap-6 text-sm text-base-content/70">
        <span>&copy; 2025 Buffr Financial Services. All rights reserved.</span>
        <span>•</span>
        <span>NAMFISA Licensed</span>
        <span>•</span>
        <span>Bank-level Security</span>
      </div>
    </div>
  </footer>
);

export default Footer;