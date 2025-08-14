import React from 'react';
import { ThemeToggle } from '@/components/theme-toggle';

const Header = ({ children }: { children?: React.ReactNode }) => (
  <header className="flex items-center justify-between p-6 border-b border-border/60 bg-card/70 backdrop-blur-md supports-[backdrop-filter]:bg-card/60 rounded-b-2xl">
    <div className="flex items-center gap-3">
      <img src="/logo.png" alt="Buffr" className="h-8 w-auto" />
      <span className="text-sm text-muted-foreground font-medium">Financial Inclusion Platform</span>
    </div>
    <nav className="flex items-center gap-6">
      {children}
      <ThemeToggle />
    </nav>
  </header>
);

export default Header;