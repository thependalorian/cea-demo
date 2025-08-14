import React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/hooks/useAdmin";

const MobileNav = () => {
  const base = "flex-1 py-2 text-sm font-medium text-center";
  const { isAdmin } = useAdmin();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-card/70 backdrop-blur-md supports-[backdrop-filter]:bg-card/60 md:hidden">
      <ul className="flex items-center">
        <li className="flex-1">
          {isAdmin ? (
            <NavLink to="/admin" className={({ isActive }) => cn(base, isActive && "text-primary")}>Admin</NavLink>
          ) : (
            <NavLink to="/dashboard" className={({ isActive }) => cn(base, isActive && "text-primary")}>Dashboard</NavLink>
          )}
        </li>
        <li className="flex-1">
          <NavLink to="/chat" className={({ isActive }) => cn(base, isActive && "text-primary")}>Chat</NavLink>
        </li>
        <li className="flex-1">
          <NavLink to="/loans" className={({ isActive }) => cn(base, isActive && "text-primary")}>Apply</NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default MobileNav;

