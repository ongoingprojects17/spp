import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../services/firebase";
import type { ProfitLossData, HookResult } from "../types";
import { indexedDBService } from "../services/indexeddb.service";

export const useProfitLoss = (
  startDate?: Date,
  endDate?: Date
): HookResult<ProfitLossData> => {
  const [data, setData] = useState<ProfitLossData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchProfitLoss = async () => {
      try {
        setLoading(true);

        const cached = await indexedDBService.getCachedReport("profit-loss");
        if (
          cached &&
          Object.keys(cached).length > 0 &&
          !startDate &&
          !endDate
        ) {
          setData(cached as ProfitLossData);
          setLoading(false);
          return;
        }

        const start = startDate || new Date(new Date().getFullYear(), 0, 1);
        const end = endDate || new Date();

        const constraints = [
          where("created_at", ">=", Timestamp.fromDate(start)),
          where("created_at", "<=", Timestamp.fromDate(end)),
        ];

        const transactionsSnapshot = await getDocs(
          query(collection(db, "transactions"), ...constraints)
        );

        let marginIncome = 0;
        const otherIncome = 0;
        let operationalCosts = 0;
        let otherExpenses = 0;

        transactionsSnapshot.forEach((doc) => {
          const txn = doc.data();

          if (txn.type === "installment" && txn.meta?.margin) {
            marginIncome += txn.meta.margin;
          } else if (txn.type === "deposit") {
            // Could add interest income here
          } else if (txn.type === "expense") {
            if (txn.meta?.category === "operational") {
              operationalCosts += txn.amount;
            } else {
              otherExpenses += txn.amount;
            }
          }
        });

        const totalRevenue = marginIncome + otherIncome;
        const totalExpenses = operationalCosts + otherExpenses;
        const netProfit = totalRevenue - totalExpenses;

        const profitLoss: ProfitLossData = {
          revenue: {
            margin_income: marginIncome,
            other_income: otherIncome,
            total: totalRevenue,
          },
          expenses: {
            operational_costs: operationalCosts,
            other_expenses: otherExpenses,
            total: totalExpenses,
          },
          net_profit: netProfit,
          period: {
            start,
            end,
          },
        };

        if (!startDate && !endDate) {
          await indexedDBService.cacheReport("profit-loss", profitLoss);
        }

        setData(profitLoss);
        setError(null);
      } catch (err) {
        setError(err as Error);

        const cached = await indexedDBService.getCachedReport("profit-loss");
        if (cached && Object.keys(cached).length > 0) {
          setData(cached as ProfitLossData);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfitLoss();
  }, [startDate, endDate]);

  return { data, loading, error };
};
