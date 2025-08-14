import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
};

const CardShell = ({ children, className = "" }: Props) => (
  <div
    className={cn(
      "rounded-md border border-border bg-card text-card-foreground shadow-buffr-sm p-6",
      className
    )}
  >
    {children}
  </div>
);

export default CardShell;

