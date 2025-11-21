import type { LoanScheduleItem } from "../types";

export const calculateLoanSchedule = (
  principal: number,
  marginRate: number,
  tenorMonths: number,
  disbursementDate: Date
): LoanScheduleItem[] => {
  const totalMargin = principal * (marginRate / 100);
  const totalAmount = principal + totalMargin;
  const monthlyPayment = totalAmount / tenorMonths;
  const monthlyPrincipal = principal / tenorMonths;
  const monthlyMargin = totalMargin / tenorMonths;

  const schedule: LoanScheduleItem[] = [];
  let balance = principal;

  for (let i = 1; i <= tenorMonths; i++) {
    const dueDate = new Date(disbursementDate);
    dueDate.setMonth(dueDate.getMonth() + i);

    balance -= monthlyPrincipal;

    schedule.push({
      installment_number: i,
      due_date: dueDate,
      principal: monthlyPrincipal,
      margin: monthlyMargin,
      total_payment: monthlyPayment,
      balance: Math.max(0, balance),
      status: "pending",
    });
  }

  return schedule;
};

export const calculateOutstandingPrincipal = (
  schedule: LoanScheduleItem[]
): number => {
  const paidInstallments = schedule.filter((item) => item.status === "paid");
  const totalPaidPrincipal = paidInstallments.reduce(
    (sum, item) => sum + item.principal,
    0
  );
  const totalPrincipal = schedule.reduce(
    (sum, item) => sum + item.principal,
    0
  );
  return totalPrincipal - totalPaidPrincipal;
};

export const calculateTotalMargin = (schedule: LoanScheduleItem[]): number => {
  return schedule.reduce((sum, item) => sum + item.margin, 0);
};

export const calculatePaidAmount = (schedule: LoanScheduleItem[]): number => {
  const paidInstallments = schedule.filter((item) => item.status === "paid");
  return paidInstallments.reduce((sum, item) => sum + item.total_payment, 0);
};
