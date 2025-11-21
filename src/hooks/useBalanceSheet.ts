import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";
import type { BalanceSheetData, HookResult } from "../types";
import { indexedDBService } from "../services/indexeddb.service";

export const useBalanceSheet = (
  startDate?: Date
): HookResult<BalanceSheetData> => {
  const [data, setData] = useState<BalanceSheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchBalanceSheet = async () => {
      try {
        setLoading(true);

        const cached = await indexedDBService.getCachedReport("balance-sheet");
        if (cached) {
          setData(cached as BalanceSheetData);
          setLoading(false);
          return;
        }

        const loansSnapshot = await getDocs(collection(db, "loans"));
        const savingsSnapshot = await getDocs(collection(db, "savings"));
        const transactionsSnapshot = await getDocs(
          collection(db, "transactions")
        );

        let cash = 0;
        let loansReceivable = 0;
        let customerSavings = 0;

        loansSnapshot.forEach((doc) => {
          const loan = doc.data();
          if (loan.status === "active") {
            loansReceivable += loan.outstanding_principal || 0;
          }
        });

        savingsSnapshot.forEach((doc) => {
          const saving = doc.data();
          customerSavings += saving.balance || 0;
        });

        transactionsSnapshot.forEach((doc) => {
          const txn = doc.data();
          if (txn.type === "deposit" || txn.type === "installment") {
            cash += txn.amount;
          } else if (
            txn.type === "withdrawal" ||
            txn.type === "disbursement" ||
            txn.type === "expense"
          ) {
            cash -= txn.amount;
          }
        });

        const totalAssets = cash + loansReceivable;
        const totalLiabilities = customerSavings;
        const retainedEarnings = totalAssets - totalLiabilities;

        const balanceSheet: BalanceSheetData = {
          assets: {
            cash,
            loans_receivable: loansReceivable,
            total: totalAssets,
          },
          liabilities: {
            customer_savings: customerSavings,
            total: totalLiabilities,
          },
          equity: {
            retained_earnings: retainedEarnings,
            total: retainedEarnings,
          },
          date: new Date(),
        };

        await indexedDBService.cacheReport("balance-sheet", balanceSheet);
        setData(balanceSheet);
        setError(null);
      } catch (err) {
        setError(err as Error);

        const cached = await indexedDBService.getCachedReport("balance-sheet");
        if (cached && Object.keys(cached).length > 0) {
          setData(cached as BalanceSheetData);
        } else {
          setData(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBalanceSheet();
  }, [startDate]);

  return { data, loading, error };
};
