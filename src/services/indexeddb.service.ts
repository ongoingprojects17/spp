import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Transaction } from "../types";

// tipe record khusus untuk di IndexedDB
type TransactionRecord = Transaction & {
  localId: string;
  synced: boolean;
};

interface LoanSavingsDB extends DBSchema {
  transactions: {
    key: string;
    value: TransactionRecord;
    indexes: { "by-synced": number };
  };
  reports: {
    key: "balance-sheet" | "profit-loss" | "cashflow";
    value: {
      type: "balance-sheet" | "profit-loss" | "cashflow";
      data: unknown;
      timestamp: number;
    };
  };
}

class IndexedDBService {
  private db: IDBPDatabase<LoanSavingsDB> | null = null;

  private async ensureDB(): Promise<IDBPDatabase<LoanSavingsDB>> {
    if (this.db) return this.db;

    this.db = await openDB<LoanSavingsDB>("loan-savings-db", 1, {
      upgrade(db) {
        const transactionStore = db.createObjectStore("transactions", {
          keyPath: "localId",
        });

        // index boolean harus diubah menjadi string agar valid sebagai index
        transactionStore.createIndex("by-synced", "syncedIndex");

        db.createObjectStore("reports", { keyPath: "type" });
      },
    });

    return this.db;
  }

  private generateLocalId(): string {
    return typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }

  async addTransaction(
    transaction: Omit<Transaction, "transaction_id" | "synced">
  ): Promise<string> {
    const db = await this.ensureDB();

    const localId = this.generateLocalId();

    const record: TransactionRecord = {
      ...transaction,
      transaction_id: localId,
      localId,
      synced: false,
      syncedIndex: 0,
    };

    await db.add("transactions", record);
    return localId;
  }

  async getUnsyncedTransactions(): Promise<TransactionRecord[]> {
    const db = await this.ensureDB();

    const index = db.transaction("transactions").store.index("by-synced");
    return index.getAll(0); // angka, bukan boolean
  }

  async markTransactionSynced(
    localId: string,
    remoteId: string
  ): Promise<void> {
    const db = await this.ensureDB();

    const tx = db.transaction("transactions", "readwrite");
    const store = tx.store;

    const record = await store.get(localId);
    if (!record) return;

    record.synced = true;
    record.transaction_id = remoteId;
    record.syncedIndex = 1; // tandai sebagai sudah sinkron

    await store.put(record);
    await tx.done;
  }

  async removeTransaction(localId: string): Promise<void> {
    const db = await this.ensureDB();
    await db.delete("transactions", localId);
  }

  async cacheReport(
    type: "balance-sheet" | "profit-loss" | "cashflow",
    data: unknown
  ): Promise<void> {
    const db = await this.ensureDB();

    await db.put("reports", {
      type,
      data,
      timestamp: Date.now(),
    });
  }

  async getCachedReport(
    type: "balance-sheet" | "profit-loss" | "cashflow"
  ): Promise<unknown | null> {
    const db = await this.ensureDB();

    const report = await db.get("reports", type);
    if (!report) return null;

    const age = Date.now() - report.timestamp;
    const MAX_AGE = 5 * 60 * 1000;

    if (age > MAX_AGE) return null;

    return report.data;
  }
}

export const indexedDBService = new IndexedDBService();
