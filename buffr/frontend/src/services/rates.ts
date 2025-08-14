/**
 * Rates Service
 * 
 * Provides functions to fetch and manage loan rates, fees, and charges.
 * Includes NAMFISA levies, RealPay fees, bank fees, and responsible lending practices.
 * 
 * Location: /services/rates.ts
 */

import { supabase } from '@/lib/supabase';

export interface LoanRates {
  base_interest_rate: number;
  namfisa_levy: number;
  realpay_processing_fee: number;
  realpay_transaction_fee: number;
  realpay_monthly_fee: number;
  admin_fee: number;
  late_payment_fee: number;
  early_repayment_fee: number;
  insurance_fee: number;
  compliance_fee: number;
  // Bank fees for transparency
  bank_processing_fee: number;
  bank_monthly_fee: number;
  bank_transaction_fee: number;
  bank_setup_fee: number;
  // Responsible lending limits
  max_dti_ratio: number;
  max_loan_amount: number;
  max_loan_term: number;
  min_monthly_income: number;
  namfisa_mls4_compliant: boolean;
  responsible_lending_enabled: boolean;
  transparency_requirements: boolean;
  created_at: string;
  updated_at: string;
}

export interface FeeBreakdown {
  principal: number;
  interest: number;
  namfisa_levy: number;
  realpay_fees: number;
  bank_fees: number;
  admin_fee: number;
  insurance_fee: number;
  compliance_fee: number;
  total_fees: number;
  total_amount: number;
  monthly_payment: number;
  apr: number;
  // Responsible lending metrics
  dti_ratio?: number;
  affordability_score?: number;
  risk_category?: 'low' | 'medium' | 'high' | 'unknown';
  namfisa_compliant?: boolean;
  responsible_lending_compliant?: boolean;
}

export interface ResponsibleLendingPolicy {
  id: string;
  policy_name: string;
  policy_type: 'dti_limit' | 'income_requirement' | 'loan_limit' | 'term_limit' | 'fee_cap';
  policy_value: number;
  policy_description: string;
  namfisa_guideline?: string;
  is_active: boolean;
}

export interface AffordabilityCalculation {
  id: string;
  user_id: string;
  loan_application_id?: string;
  monthly_income: number;
  monthly_expenses: number;
  existing_debt_obligations: number;
  discretionary_income: number;
  dti_ratio: number;
  affordability_score: number;
  risk_category: 'low' | 'medium' | 'high';
  recommendation?: string;
  namfisa_compliant: boolean;
}

export const useLoanRates = () => {
  const fetchRates = async (): Promise<LoanRates | null> => {
    try {
      const { data, error } = await supabase
        .from('loan_rates')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        console.error('Error fetching loan rates:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching loan rates:', error);
      return null;
    }
  };

  const fetchResponsibleLendingPolicies = async (): Promise<ResponsibleLendingPolicy[]> => {
    try {
      const { data, error } = await supabase
        .from('responsible_lending_policies')
        .select('*')
        .eq('is_active', true)
        .order('policy_type');

      if (error) {
        console.error('Error fetching responsible lending policies:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching responsible lending policies:', error);
      return [];
    }
  };

  const calculateLoanBreakdown = (
    principal: number,
    term: number,
    rates: LoanRates,
    monthlyIncome?: number,
    monthlyExpenses?: number
  ): FeeBreakdown => {
    // Calculate base interest
    const monthlyRate = rates.base_interest_rate / 100 / 12;
    const monthlyPayment = principal * 
      (monthlyRate * Math.pow(1 + monthlyRate, term)) / 
      (Math.pow(1 + monthlyRate, term) - 1);
    
    const totalInterest = (monthlyPayment * term) - principal;
    
    // Calculate all fees
    const namfisaLevy = principal * (rates.namfisa_levy / 100);
    const realpayFees = rates.realpay_processing_fee + (rates.realpay_monthly_fee * term);
    const bankFees = rates.bank_processing_fee + (rates.bank_monthly_fee * term) + rates.bank_setup_fee;
    const adminFee = rates.admin_fee;
    const insuranceFee = rates.insurance_fee;
    const complianceFee = rates.compliance_fee;
    
    const totalFees = namfisaLevy + realpayFees + bankFees + adminFee + insuranceFee + complianceFee;
    const totalAmount = principal + totalInterest + totalFees;
    
    // Calculate APR
    const totalCost = totalAmount - principal;
    const apr = ((totalCost / principal) / (term / 12)) * 100;
    
    const result: FeeBreakdown = {
      principal,
      interest: totalInterest,
      namfisa_levy: namfisaLevy,
      realpay_fees: realpayFees,
      bank_fees: bankFees,
      admin_fee: adminFee,
      insurance_fee: insuranceFee,
      compliance_fee: complianceFee,
      total_fees: totalFees,
      total_amount: totalAmount,
      monthly_payment: monthlyPayment + (totalFees / term),
      apr
    };

    // Add responsible lending calculations if income data provided
    if (monthlyIncome && monthlyExpenses !== undefined) {
      const discretionaryIncome = monthlyIncome - monthlyExpenses;
      const dtiRatio = (result.monthly_payment / monthlyIncome) * 100;
      
      // Calculate affordability score (0-100, lower is better)
      let affordabilityScore = 100;
      
      // DTI ratio impact (40% weight)
      if (dtiRatio > 33.33) {
        affordabilityScore -= 40;
      } else if (dtiRatio > 25) {
        affordabilityScore -= 20;
      }
      
      // Discretionary income impact (30% weight)
      if (discretionaryIncome < result.monthly_payment) {
        affordabilityScore -= 30;
      } else if (discretionaryIncome < result.monthly_payment * 1.5) {
        affordabilityScore -= 15;
      }
      
      // Loan amount impact (20% weight)
      if (principal > 100000) {
        affordabilityScore -= 20;
      } else if (principal > 50000) {
        affordabilityScore -= 10;
      }
      
      // Loan term impact (10% weight)
      if (term > 24) {
        affordabilityScore -= 10;
      } else if (term > 12) {
        affordabilityScore -= 5;
      }
      
      // Ensure score is within bounds
      affordabilityScore = Math.max(0, Math.min(100, affordabilityScore));
      
      // Determine risk category
      let riskCategory: 'low' | 'medium' | 'high' | 'unknown';
      if (affordabilityScore >= 70) {
        riskCategory = 'low';
      } else if (affordabilityScore >= 40) {
        riskCategory = 'medium';
      } else {
        riskCategory = 'high';
      }
      
      result.dti_ratio = dtiRatio;
      result.affordability_score = affordabilityScore;
      result.risk_category = riskCategory;
      result.namfisa_compliant = dtiRatio <= 33.33;
      result.responsible_lending_compliant = affordabilityScore >= 40;
    } else {
      result.risk_category = 'unknown';
    }

    return result;
  };

  const validateResponsibleLending = (
    principal: number,
    term: number,
    monthlyIncome?: number,
    monthlyExpenses?: number,
    rates?: LoanRates
  ): { compliant: boolean; violations: string[]; recommendations: string[] } => {
    const violations: string[] = [];
    const recommendations: string[] = [];
    
    if (!rates) {
      return { compliant: false, violations: ['Rates not available'], recommendations: ['Please contact support'] };
    }

    // Check loan amount limit
    if (principal > rates.max_loan_amount) {
      violations.push(`Loan amount (N$${principal.toLocaleString()}) exceeds maximum limit (N$${rates.max_loan_amount.toLocaleString()})`);
      recommendations.push('Reduce loan amount to meet responsible lending guidelines');
    }

    // Check loan term limit
    if (term > rates.max_loan_term) {
      violations.push(`Loan term (${term} months) exceeds maximum limit (${rates.max_loan_term} months)`);
      recommendations.push('Choose a shorter loan term to reduce interest burden');
    }

    // Check minimum income requirement
    if (monthlyIncome && monthlyIncome < rates.min_monthly_income) {
      violations.push(`Monthly income (N$${monthlyIncome.toLocaleString()}) below minimum requirement (N$${rates.min_monthly_income.toLocaleString()})`);
      recommendations.push('Income must meet minimum requirements for loan approval');
    }

    // Check DTI ratio if income provided
    if (monthlyIncome && monthlyExpenses !== undefined) {
      const breakdown = calculateLoanBreakdown(principal, term, rates, monthlyIncome, monthlyExpenses);
      if (breakdown.dti_ratio && breakdown.dti_ratio > rates.max_dti_ratio) {
        violations.push(`Debt-to-income ratio (${breakdown.dti_ratio.toFixed(1)}%) exceeds maximum (${rates.max_dti_ratio}%)`);
        recommendations.push('Reduce loan amount or increase income to improve affordability');
      }
    }

    return {
      compliant: violations.length === 0,
      violations,
      recommendations
    };
  };

  const saveAffordabilityCalculation = async (
    userId: string,
    loanApplicationId: string,
    monthlyIncome: number,
    monthlyExpenses: number,
    breakdown: FeeBreakdown
  ): Promise<AffordabilityCalculation | null> => {
    try {
      const discretionaryIncome = monthlyIncome - monthlyExpenses;
      
      const { data, error } = await supabase
        .from('affordability_calculations')
        .insert({
          user_id: userId,
          loan_application_id: loanApplicationId,
          monthly_income: monthlyIncome,
          monthly_expenses: monthlyExpenses,
          existing_debt_obligations: 0, // Would be calculated from existing loans
          discretionary_income: discretionaryIncome,
          dti_ratio: breakdown.dti_ratio || 0,
          affordability_score: breakdown.affordability_score || 0,
          risk_category: breakdown.risk_category || 'unknown',
          recommendation: breakdown.risk_category === 'high' ? 'Manual review recommended' : 'Application meets criteria',
          namfisa_compliant: breakdown.namfisa_compliant || false
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving affordability calculation:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error saving affordability calculation:', error);
      return null;
    }
  };

  const getFeeDescription = (feeType: string): string => {
    const descriptions = {
      namfisa_levy: 'NAMFISA Regulatory Levy',
      realpay_fees: 'RealPay Processing & Monthly Fees',
      bank_fees: 'Bank Processing & Account Fees',
      admin_fee: 'Administrative Fee',
      insurance_fee: 'Loan Insurance Fee',
      compliance_fee: 'Compliance & Monitoring Fee',
      late_payment_fee: 'Late Payment Penalty',
      early_repayment_fee: 'Early Repayment Fee'
    };
    
    return descriptions[feeType as keyof typeof descriptions] || feeType;
  };

  const getResponsibleLendingGuidelines = (): string[] => {
    return [
      'Maximum debt-to-income ratio: 33.33% (1/3 of income)',
      'Minimum monthly income: N$5,000',
      'Maximum loan amount: N$150,000',
      'Maximum loan term: 36 months',
      'All fees must be transparent and disclosed upfront',
      'Affordability checks required for all applications',
      'NAMFISA ML.S.4 guidelines compliance mandatory'
    ];
  };

  return {
    fetchRates,
    fetchResponsibleLendingPolicies,
    calculateLoanBreakdown,
    validateResponsibleLending,
    saveAffordabilityCalculation,
    getFeeDescription,
    getResponsibleLendingGuidelines
  };
};

export default useLoanRates; 