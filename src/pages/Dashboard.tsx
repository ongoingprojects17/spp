import { KPIWidget } from "../components/dashboard/KPIWidget";
import { useBalanceSheet } from "../hooks/useBalanceSheet";
import { useProfitLoss } from "../hooks/useProfitLoss";
import { useCashflow } from "../hooks/useCashflow";
import { formatCurrency } from "../utils/formatters";

export const Dashboard: React.FC = () => {
  const { data: balanceSheet, loading: balanceLoading } = useBalanceSheet();
  const { data: profitLoss, loading: profitLoading } = useProfitLoss();
  const { data: cashflow, loading: cashflowLoading } = useCashflow();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPIWidget
          title="Total Assets"
          value={
            balanceLoading
              ? "..."
              : formatCurrency(balanceSheet?.assets.total || 0)
          }
          icon="💰"
        />
        <KPIWidget
          title="Customer Savings"
          value={
            balanceLoading
              ? "..."
              : formatCurrency(balanceSheet?.liabilities?.customer_savings || 0)
          }
          icon="🏦"
        />
        <KPIWidget
          title="Net Profit"
          value={
            profitLoading ? "..." : formatCurrency(profitLoss?.net_profit || 0)
          }
          icon="📈"
        />
        <KPIWidget
          title="Cash Flow"
          value={
            cashflowLoading
              ? "..."
              : formatCurrency(cashflow?.net_cashflow || 0)
          }
          icon="💸"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
          <div className="text-center text-gray-500 py-8">
            Transaction list will be implemented
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Loan Overview</h3>
          <div className="text-center text-gray-500 py-8">
            Loan summary will be implemented
          </div>
        </div>
      </div>
    </div>
  );
};
