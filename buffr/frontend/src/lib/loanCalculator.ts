// frontend/src/lib/loanCalculator.ts

/**
 * Calculates the monthly payment for a loan.
 * @param principal The total amount of the loan.
 * @param annualInterestRate The annual interest rate (e.g., 0.05 for 5%).
 * @param loanTermMonths The term of the loan in months.
 * @returns The monthly payment amount.
 */
export const calculateMonthlyPayment = (
  principal: number,
  annualInterestRate: number,
  loanTermMonths: number
): number => {
  if (annualInterestRate <= 0) {
    return principal / loanTermMonths; // Simple division if no interest
  }

  const monthlyInterestRate = annualInterestRate / 12;
  const numerator = principal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths);
  const denominator = Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1;

  return numerator / denominator;
};

/**
 * Calculates the total amount paid over the life of the loan.
 * @param monthlyPayment The monthly payment amount.
 * @param loanTermMonths The term of the loan in months.
 * @returns The total amount paid.
 */
export const calculateTotalPayment = (
  monthlyPayment: number,
  loanTermMonths: number
): number => {
  return monthlyPayment * loanTermMonths;
};

/**
 * Calculates the total interest paid over the life of the loan.
 * @param totalPayment The total amount paid.
 * @param principal The original loan principal.
 * @returns The total interest paid.
 */
export const calculateTotalInterest = (
  totalPayment: number,
  principal: number
): number => {
  return totalPayment - principal;
};

/**
 * Calculates the remaining balance of a loan at a given month.
 * @param principal The total amount of the loan.
 * @param annualInterestRate The annual interest rate (e.g., 0.05 for 5%).
 * @param loanTermMonths The term of the loan in months.
 * @param paymentsMade The number of payments already made.
 * @returns The remaining loan balance.
 */
export const calculateRemainingBalance = (
  principal: number,
  annualInterestRate: number,
  loanTermMonths: number,
  paymentsMade: number
): number => {
  if (paymentsMade >= loanTermMonths) {
    return 0; // Loan is fully paid
  }

  const monthlyInterestRate = annualInterestRate / 12;
  const monthlyPayment = calculateMonthlyPayment(principal, annualInterestRate, loanTermMonths);

  const numerator = principal * Math.pow(1 + monthlyInterestRate, paymentsMade) - monthlyPayment * (Math.pow(1 + monthlyInterestRate, paymentsMade) - 1) / monthlyInterestRate;
  
  return numerator;
};
