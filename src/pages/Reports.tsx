import React, { useState } from "react";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { useBalanceSheet } from "../hooks/useBalanceSheet";
import { useProfitLoss } from "../hooks/useProfitLoss";
import { useCashflow } from "../hooks/useCashflow";
import { formatCurrency } from "../utils/formatters";

type ReportType = "balance-sheet" | "profit-loss" | "cashflow";

export const Reports: React.FC = () => {
  const [activeReport, setActiveReport] = useState<ReportType>("balance-sheet");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const {
    data: balanceSheet,
    loading: balanceLoading,
    error: balanceError,
  } = useBalanceSheet(startDate ? new Date(startDate) : undefined);
  const {
    data: profitLoss,
    loading: profitLoading,
    error: profitError,
  } = useProfitLoss(
    startDate ? new Date(startDate) : undefined,
    endDate ? new Date(endDate) : undefined
  );
  const {
    data: cashflow,
    loading: cashflowLoading,
    error: cashflowError,
  } = useCashflow(
    startDate ? new Date(startDate) : undefined,
    endDate ? new Date(endDate) : undefined
  );

  const renderBalanceSheet = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Balance Sheet</h2>
      {balanceLoading ? (
        <div className="text-center py-8">Loading balance sheet...</div>
      ) : balanceError ? (
        <div className="text-center py-8 text-red-600">
          Error loading balance sheet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Assets">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Cash</span>
                <span>{formatCurrency(balanceSheet?.assets?.cash || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Loans Receivable</span>
                <span>
                  {formatCurrency(balanceSheet?.assets?.loans_receivable || 0)}
                </span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total Assets</span>
                <span>{formatCurrency(balanceSheet?.assets.total || 0)}</span>
              </div>
            </div>
          </Card>

          <Card title="Liabilities & Equity">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Customer Savings</span>
                <span>
                  {formatCurrency(
                    balanceSheet?.liabilities?.customer_savings || 0
                  )}
                </span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between">
                <span>Retained Earnings</span>
                <span>
                  {formatCurrency(balanceSheet?.equity?.retained_earnings || 0)}
                </span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total Equity</span>
                <span>{formatCurrency(balanceSheet?.equity.total || 0)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );

  const renderProfitLoss = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Profit & Loss</h2>
      {profitLoading ? (
        <div className="text-center py-8">Loading profit & loss...</div>
      ) : profitError ? (
        <div className="text-center py-8 text-red-600">
          Error loading profit & loss
        </div>
      ) : (
        <Card>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span>Revenue (Margin Realized)</span>
              <span>{formatCurrency(profitLoss?.revenue.total || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Operating Costs</span>
              <span>
                {formatCurrency(profitLoss?.expenses.operational_costs || 0)}
              </span>
            </div>
            <hr />
            <div className="flex justify-between font-semibold text-lg">
              <span>Net Profit</span>
              <span
                className={
                  (profitLoss?.net_profit ?? 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {formatCurrency(profitLoss?.net_profit ?? 0)}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );

  const renderCashflow = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Cash Flow Statement</h2>
      {cashflowLoading ? (
        <div className="text-center py-8">Loading cash flow...</div>
      ) : cashflowError ? (
        <div className="text-center py-8 text-red-600">
          Error loading cash flow
        </div>
      ) : (
        <Card>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span>Total Inflows</span>
              <span className="text-green-600">
                {formatCurrency(cashflow?.inflows.total || 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total Outflows</span>
              <span className="text-red-600">
                {formatCurrency(cashflow?.inflows.total || 0)}
              </span>
            </div>
            <hr />
            <div className="flex justify-between font-semibold text-lg">
              <span>Net Cash Flow</span>
              <span
                className={
                  (cashflow?.net_cashflow ?? 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {formatCurrency(cashflow?.net_cashflow || 0)}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Reports</h1>

      <Card>
        <div className="flex flex-wrap gap-4 mb-6">
          <Button
            variant={activeReport === "balance-sheet" ? "primary" : "secondary"}
            onClick={() => setActiveReport("balance-sheet")}
          >
            Balance Sheet
          </Button>
          <Button
            variant={activeReport === "profit-loss" ? "primary" : "secondary"}
            onClick={() => setActiveReport("profit-loss")}
          >
            Profit & Loss
          </Button>
          <Button
            variant={activeReport === "cashflow" ? "primary" : "secondary"}
            onClick={() => setActiveReport("cashflow")}
          >
            Cash Flow
          </Button>
        </div>

        <div className="flex gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
            />
          </div>
          {(activeReport === "profit-loss" || activeReport === "cashflow") && (
            <div>
              <label className="block text-sm font-medium mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
              />
            </div>
          )}
        </div>

        {activeReport === "balance-sheet" && renderBalanceSheet()}
        {activeReport === "profit-loss" && renderProfitLoss()}
        {activeReport === "cashflow" && renderCashflow()}
      </Card>
    </div>
  );
};
