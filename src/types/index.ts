export type UserRole = "admin" | "teller" | "customer";

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
}

export interface Customer {
  customer_id: string;
  name: string;
  national_id: string;
  address: string;
  phone: string;
  status: "active" | "inactive";
  created_at: Date;
  updated_at: Date;
}

export interface LoanScheduleItem {
  installment_number: number;
  due_date: Date;
  principal: number;
  margin: number;
  total_payment: number;
  balance: number;
  status: "pending" | "paid" | "overdue";
}

export interface Loan {
  loan_id: string;
  customer_id: string;
  principal: number;
  margin: number;
  tenor_months: number;
  disbursement_date: Date;
  status: "pending" | "active" | "completed" | "defaulted";
  outstanding_principal: number;
  schedule: LoanScheduleItem[];
  created_at: Date;
  updated_at: Date;
}

export type SavingsType = "regular" | "holiday";

export interface Savings {
  saving_id: string;
  customer_id: string;
  type: SavingsType;
  balance: number;
  interest_rate?: number;
  maturity_date?: Date;
  created_at: Date;
  updated_at: Date;
}

export type TransactionType =
  | "deposit"
  | "withdrawal"
  | "installment"
  | "disbursement"
  | "expense";

export interface Transaction {
  transaction_id: string;
  customer_id: string;
  type: TransactionType;
  amount: number;
  reference_id?: string;
  description?: string;
  created_at: Date;
  created_by: string;
  meta?: Record<string, any>;
  synced: boolean;
  syncedIndex: number; // untuk index
}

export interface BalanceSheetData {
  assets: {
    cash: number;
    loans_receivable: number;
    total: number;
  };
  liabilities: {
    customer_savings: number;
    total: number;
  };
  equity: {
    retained_earnings: number;
    total: number;
  };
  date: Date;
}

export interface ProfitLossData {
  revenue: {
    margin_income: number;
    other_income: number;
    total: number;
  };
  expenses: {
    operational_costs: number;
    other_expenses: number;
    total: number;
  };
  net_profit: number;
  period: {
    start: Date;
    end: Date;
  };
}

export interface CashflowData {
  inflows: {
    deposits: number;
    installments: number;
    other: number;
    total: number;
  };
  outflows: {
    disbursements: number;
    withdrawals: number;
    expenses: number;
    other: number;
    total: number;
  };
  net_cashflow: number;
  period: {
    start: Date;
    end: Date;
  };
}

export interface HookResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}
