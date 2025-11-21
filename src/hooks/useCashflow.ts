import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../services/firebase";
import type { CashflowData, HookResult } from "../types";
import { indexedDBService } from "../services/indexeddb.service";

export const useCashflow = (
  startDate?: Date,
  endDate?: Date
): HookResult<CashflowData> => {
  const [data, setData] = useState<CashflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchCashflow = async () => {
      try {
        setLoading(true);

        const cached = await indexedDBService.getCachedReport("cashflow");
        if (cached && !startDate && !endDate) {
          setData(cached as CashflowData);
          setLoading(false);
          return;
        }

        const start =
          startDate ||
          new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const end = endDate || new Date();

        const constraints = [
          where("created_at", ">=", Timestamp.fromDate(start)),
          where("created_at", "<=", Timestamp.fromDate(end)),
        ];

        const transactionsSnapshot = await getDocs(
          query(collection(db, "transactions"), ...constraints)
        );

        let deposits = 0;
        let installments = 0;
        const otherInflows = 0;
        let disbursements = 0;
        let withdrawals = 0;
        let expenses = 0;
        const otherOutflows = 0;

        transactionsSnapshot.forEach((doc) => {
          const txn = doc.data();

          switch (txn.type) {
            case "deposit":
              deposits += txn.amount;
              break;
            case "installment":
              installments += txn.amount;
              break;
            case "disbursement":
              disbursements += txn.amount;
              break;
            case "withdrawal":
              withdrawals += txn.amount;
              break;
            case "expense":
              expenses += txn.amount;
              break;
          }
        });

        const totalInflows = deposits + installments + otherInflows;
        const totalOutflows =
          disbursements + withdrawals + expenses + otherOutflows;
        const netCashflow = totalInflows - totalOutflows;

        const cashflow: CashflowData = {
          inflows: {
            deposits,
            installments,
            other: otherInflows,
            total: totalInflows,
          },
          outflows: {
            disbursements,
            withdrawals,
            expenses,
            other: otherOutflows,
            total: totalOutflows,
          },
          net_cashflow: netCashflow,
          period: {
            start,
            end,
          },
        };

        if (!startDate && !endDate) {
          await indexedDBService.cacheReport("cashflow", cashflow);
        }

        setData(cashflow);
        setError(null);
      } catch (err) {
        setError(err as Error);

        const cached = await indexedDBService.getCachedReport("cashflow");
        if (cached) {
          setData(cached as CashflowData);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCashflow();
  }, [startDate, endDate]);

  return { data, loading, error };
};
