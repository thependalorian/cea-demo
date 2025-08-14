import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Lock, CreditCard, Zap, Users, TrendingUp } from "lucide-react";

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="relative z-10">
          <div className="max-w-3xl">
            {/* Logo */}
            <div className="mb-8">
              <img src="/logo.png" alt="Buffr" className="h-12 w-auto" />
            </div>

            {/* Badge */}
            <Badge className="mb-6 bg-blue-100 text-blue-800 hover:bg-blue-200">
              <Zap className="h-3 w-3 mr-1" />
              NAMFISA Licensed • 15% Interest Rate
            </Badge>

            {/* Main Headline */}
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
              Smart Loans for
              <span className="block text-blue-600">Namibian Workers</span>
            </h1>

            {/* Subheadline */}
            <p className="mt-6 text-xl text-slate-600 max-w-2xl leading-relaxed">
              Transparent 15% interest rate, instant decisions, and secure salary deduction 
              through your employer. No hidden fees, no surprises.
            </p>

            {/* Key Benefits */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2 p-3 bg-white/60 rounded-lg">
                <ShieldCheck className="h-5 w-5 text-green-600" />
                <span className="font-medium">NAMFISA Licensed</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-white/60 rounded-lg">
                <Lock className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Bank-level Security</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-white/60 rounded-lg">
                <CreditCard className="h-5 w-5 text-purple-600" />
                <span className="font-medium">RealPay Integration</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
              <Button 
                size="lg" 
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
                onClick={() => navigate("/loan-application")}
              >
                Apply for Loan
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto px-8 py-3"
                onClick={() => {
                  const calculatorElement = document.getElementById('loan-calculator');
                  if (calculatorElement) {
                    calculatorElement.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Calculate Repayments
              </Button>
            </div>

            {/* Social Proof */}
            <div className="mt-12 flex items-center gap-8 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>150+ Partner Employers</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span>92% Approval Rate</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                <span>4.8★ Customer Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background Elements */}
      <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-blue-100/50 to-transparent" aria-hidden="true" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" aria-hidden="true" />
      
      {/* Decorative shapes */}
      <div className="absolute top-20 right-20 w-32 h-32 bg-blue-200/30 rounded-full blur-xl" aria-hidden="true" />
      <div className="absolute bottom-20 right-40 w-24 h-24 bg-purple-200/30 rounded-full blur-xl" aria-hidden="true" />
    </div>
  );
};

export default HeroSection;