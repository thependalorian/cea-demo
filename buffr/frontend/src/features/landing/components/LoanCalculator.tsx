import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Calculator, Info, AlertCircle, CheckCircle, DollarSign } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface LoanBreakdown {
  loanAdvanced: number;
  namfisaLevy: number;
  stampDuty: number;
  collectionDisbursementFee: number;
  totalPrincipal: number;
  interest: number;
  totalPayable: number;
  monthlyPayment: number;
}

interface LoanCalculatorProps {
  minAmount?: number;
  maxAmount?: number;
  minMonths?: number;
  maxMonths?: number;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  minAmount = 1000,
  maxAmount = 10000,
  minMonths = 1,
  maxMonths = 5,
}) => {
  const [loanAmount, setLoanAmount] = useState(3500);
  const [loanTerm, setLoanTerm] = useState(1);
  const [monthlyIncome, setMonthlyIncome] = useState<number | undefined>();
  const [breakdown, setBreakdown] = useState<LoanBreakdown | null>(null);
  const [isEligible, setIsEligible] = useState<boolean | null>(null);

  const calculateLoanBreakdown = (amount: number, term: number): LoanBreakdown => {
    const loanAdvanced = amount;
    const namfisaLevy = amount * 0.01; // 1% of loan advanced
    const stampDuty = 5.0; // Fixed N$5
    const collectionDisbursementFee = 15.0; // Fixed N$15
    const totalPrincipal = loanAdvanced + namfisaLevy + stampDuty + collectionDisbursementFee;
    const interest = loanAdvanced * 0.15; // 15% of loan advanced only
    const totalPayable = totalPrincipal + interest;
    const monthlyPayment = totalPayable / term;

    return {
      loanAdvanced,
      namfisaLevy,
      stampDuty,
      collectionDisbursementFee,
      totalPrincipal,
      interest,
      totalPayable,
      monthlyPayment,
    };
  };

  const checkEligibility = (monthlyPayment: number, income?: number): boolean | null => {
    if (!income) return null;
    const maxEligible = income / 3;
    return monthlyPayment <= maxEligible;
  };

  useEffect(() => {
    const newBreakdown = calculateLoanBreakdown(loanAmount, loanTerm);
    setBreakdown(newBreakdown);
    const eligible = checkEligibility(newBreakdown.monthlyPayment, monthlyIncome);
    setIsEligible(eligible);
  }, [loanAmount, loanTerm, monthlyIncome]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NA", {
      style: "currency",
      currency: "NAD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div id="loan-calculator" className="w-full max-w-4xl mx-auto">
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Calculator className="w-6 h-6 text-blue-600" />
            Loan Calculator
          </CardTitle>
          <CardDescription className="text-lg">
            Calculate your loan with our transparent 15% interest rate
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Loan Amount Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label htmlFor="loanAmount" className="text-base font-medium">
                Loan Amount
              </Label>
              <div className="text-right">
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency(loanAmount)}
                </span>
              </div>
            </div>
            <Slider
              id="loanAmount"
              min={minAmount}
              max={maxAmount}
              step={500}
              value={[loanAmount]}
              onValueChange={(vals) => setLoanAmount(vals[0])}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-slate-500">
              <span>{formatCurrency(minAmount)}</span>
              <span>{formatCurrency(maxAmount)}</span>
            </div>
          </div>

          {/* Loan Term Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label htmlFor="loanTerm" className="text-base font-medium">
                Repayment Period
              </Label>
              <div className="text-right">
                <span className="text-xl font-semibold">
                  {loanTerm} {loanTerm === 1 ? "month" : "months"}
                </span>
              </div>
            </div>
            <Slider
              id="loanTerm"
              min={minMonths}
              max={maxMonths}
              step={1}
              value={[loanTerm]}
              onValueChange={(vals) => setLoanTerm(vals[0])}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-slate-500">
              <span>{minMonths} month</span>
              <span>{maxMonths} months</span>
            </div>
          </div>

          {/* Monthly Income (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="monthlyIncome" className="text-base font-medium">
              Monthly Net Income (Optional)
            </Label>
            <Input
              id="monthlyIncome"
              type="number"
              placeholder="Enter your monthly net income..."
              value={monthlyIncome || ""}
              onChange={(e) => setMonthlyIncome(e.target.value ? parseFloat(e.target.value) : undefined)}
              className="text-lg"
            />
            <p className="text-sm text-slate-600">
              Used to check eligibility based on 1/3 of net pay rule
            </p>
          </div>

          {/* Results */}
          {breakdown && (
            <div className="space-y-6">
              {/* Monthly Payment Highlight */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                <div className="text-center">
                  <p className="text-sm font-medium text-blue-800 mb-2">Monthly Payment</p>
                  <p className="text-4xl font-bold text-blue-900">
                    {formatCurrency(breakdown.monthlyPayment)}
                  </p>
                  {isEligible !== null && (
                    <div className="mt-3">
                      <Badge
                        className={
                          isEligible
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }
                      >
                        {isEligible ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Eligible (within 1/3 of income)
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Exceeds 1/3 of income limit
                          </>
                        )}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="bg-slate-50 p-6 rounded-xl">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Complete Fee Breakdown
                </h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>Loan Advanced [1]</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-4 h-4 text-slate-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The amount you receive</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="font-semibold">{formatCurrency(breakdown.loanAdvanced)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>NAMFISA Levy [2] (1%)</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-4 h-4 text-slate-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Regulatory levy required by NAMFISA</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="font-semibold">{formatCurrency(breakdown.namfisaLevy)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>Stamp Duty [3]</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-4 h-4 text-slate-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Fixed government stamp duty</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="font-semibold">{formatCurrency(breakdown.stampDuty)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>Collection & Disbursement [4]</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-4 h-4 text-slate-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Processing and disbursement fee</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="font-semibold">{formatCurrency(breakdown.collectionDisbursementFee)}</span>
                  </div>

                  <hr className="my-3" />

                  <div className="flex justify-between items-center font-semibold">
                    <span>Total Principal [1+2+3+4]</span>
                    <span>{formatCurrency(breakdown.totalPrincipal)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span>Interest [5] (15% of [1])</span>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-4 h-4 text-slate-400" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>15% interest applied only to loan advanced amount</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span className="font-semibold">{formatCurrency(breakdown.interest)}</span>
                  </div>

                  <hr className="my-3" />

                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Payable</span>
                    <span className="text-blue-600">{formatCurrency(breakdown.totalPayable)}</span>
                  </div>
                </div>
              </div>

              {/* Key Information */}
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-3">Key Information</h4>
                <ul className="text-sm text-blue-800 space-y-2">
                  <li>• Interest is calculated only on the loan advanced amount</li>
                  <li>• All fees are transparent with no hidden charges</li>
                  <li>• Maximum loan amount is 1/3 of your net monthly income</li>
                  <li>• Repayment is automatically deducted from your salary</li>
                  <li>• Early repayment options available</li>
                </ul>
              </div>

              {/* CTA */}
              <div className="text-center pt-4">
                <Button 
                  size="lg" 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
                  onClick={() => (window.location.href = '/loan-application')}
                >
                  Apply for This Loan
                </Button>
                <p className="text-sm text-slate-600 mt-2">
                  * Final terms subject to approval and verification
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoanCalculator;