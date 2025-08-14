import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/hooks/useAdmin';

// Component: Sidebar
// Purpose: Primary navigation with brand-aware active/hover states
// Location: src/components/layout/Sidebar.tsx

const Sidebar = () => {
  const { user } = useAuth();
  const { isAdmin, loading } = useAdmin();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center py-2 px-4 rounded-xl transition-colors ${
      isActive ? 'bg-primary/15 text-primary' : 'hover:bg-card/60 hover:backdrop-blur-sm hover:text-base-content/90'
    }`;

  if (loading) {
    return (
    <aside className="w-64 p-4 flex flex-col border-r border-border/60 bg-card/60 backdrop-blur-xl text-base-content">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-primary">BUFFR</h2>
          <p className="text-xs text-muted-foreground">Loading...</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 p-4 flex flex-col border-r border-border/60 bg-card/60 backdrop-blur-xl text-base-content">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-primary">BUFFR</h2>
        <p className="text-xs text-muted-foreground">
          {isAdmin ? 'Admin Dashboard' : 'Namibia\'s Most Affordable Micro-Lender'}
        </p>
      </div>
      <nav className="flex-1">
        <ul className="space-y-2">
          {/* Admin Navigation */}
          {isAdmin ? (
            <>
              <li>
                <NavLink to="/admin" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z" />
                  </svg>
                  Admin Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/chat" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Admin Chat
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/applications" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Applications
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/users" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                  User Management
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/fees" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  Fee Management
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/reports" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Reports
                </NavLink>
              </li>
            </>
          ) : (
            /* User Navigation */
            <>
              <li>
                <NavLink to="/dashboard" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z" />
                  </svg>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/profile" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Profile
                </NavLink>
              </li>
              <li>
                <NavLink to="/loans" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  Loans
                </NavLink>
              </li>
              <li>
                <NavLink to="/kyc" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  KYC Verification
                </NavLink>
              </li>
              <li>
                <NavLink to="/chat" className={linkClass}>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  AI Chat
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </nav>
      <div className="border-t pt-4">
        <p className="text-center text-sm text-muted-foreground">{user?.email}</p>
        <p className="text-center text-xs text-muted-foreground mt-1">
          {isAdmin ? 'Admin User' : 'Currency: NAD'}
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;