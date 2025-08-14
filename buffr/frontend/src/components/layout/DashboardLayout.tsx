import React from 'react';
import Sidebar from './Sidebar';
import MobileNav from '@/components/navigation/MobileNav';
import { useAuth } from '@/hooks/useAuth';
import { OnsenButton } from '@/components/ui/onsen-button';
import { OnsenWrapper } from '@/components/ui/onsen-wrapper';
import { Home, CreditCard, User, MessageSquare } from 'lucide-react';

// Component: DashboardLayout
// Purpose: Authenticated app shell using brand/DaisyUI base tokens
// Location: src/components/layout/DashboardLayout.tsx

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { signOut } = useAuth();

  return (
    <OnsenWrapper 
      title="Dashboard"
      toolbarContent={
        <OnsenButton type="outline" size="small" onClick={signOut}>
          Logout
        </OnsenButton>
      }
    >
      <div className="flex min-h-screen bg-background/90 text-base-content backdrop-blur-md">
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </OnsenWrapper>
  );
};

export default DashboardLayout;