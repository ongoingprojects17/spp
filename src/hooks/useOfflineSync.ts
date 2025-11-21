import { useEffect, useState } from "react";
import { indexedDBService } from "../services/indexeddb.service";
import { firestoreService } from "../services/firestore.service";

export const useOfflineSync = () => {
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const syncTransactions = async () => {
    if (syncing) return;

    try {
      setSyncing(true);
      const unsynced = await indexedDBService.getUnsyncedTransactions();
      setPendingCount(unsynced.length);

      for (const txn of unsynced) {
        try {
          const { localId, ...transactionData } = txn;
          const remoteId = await firestoreService.createTransaction(
            transactionData
          );
          await indexedDBService.markTransactionSynced(localId, remoteId);
          setPendingCount((prev) => prev - 1);
        } catch (err) {
          console.error("Failed to sync transaction:", err);
        }
      }
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const checkPending = async () => {
      const unsynced = await indexedDBService.getUnsyncedTransactions();
      setPendingCount(unsynced.length);
    };

    checkPending();

    const interval = setInterval(() => {
      if (navigator.onLine) {
        syncTransactions();
      }
    }, 30000);

    window.addEventListener("online", syncTransactions);

    return () => {
      clearInterval(interval);
      window.removeEventListener("online", syncTransactions);
    };
  }, []);

  return { syncing, pendingCount, syncTransactions };
};
