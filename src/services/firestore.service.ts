import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';
import type {   Customer, Loan, Savings, Transaction } from '../types';

const convertTimestamps = (data: any) => {
  const converted = { ...data };
  Object.keys(converted).forEach(key => {
    if (converted[key] instanceof Timestamp) {
      converted[key] = converted[key].toDate();
    }
  });
  return converted;
};

export const firestoreService = {
  // Customers
  async getCustomers(): Promise<Customer[]> {
    const q = query(collection(db, 'customers'), orderBy('created_at', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => convertTimestamps({ ...doc.data(), customer_id: doc.id }) as Customer);
  },

  async getCustomer(id: string): Promise<Customer | null> {
    const docRef = doc(db, 'customers', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? convertTimestamps({ ...docSnap.data(), customer_id: docSnap.id }) as Customer : null;
  },

  async createCustomer(customer: Omit<Customer, 'customer_id' | 'created_at' | 'updated_at'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'customers'), {
      ...customer,
      created_at: Timestamp.now(),
      updated_at: Timestamp.now(),
    });
    return docRef.id;
  },

  async updateCustomer(id: string, data: Partial<Customer>): Promise<void> {
    const docRef = doc(db, 'customers', id);
    await updateDoc(docRef, {
      ...data,
      updated_at: Timestamp.now(),
    });
  },

  async deleteCustomer(id: string): Promise<void> {
    await deleteDoc(doc(db, 'customers', id));
  },

  // Loans
  async getLoans(customerId?: string): Promise<Loan[]> {
    const constraints: QueryConstraint[] = [orderBy('created_at', 'desc')];
    if (customerId) {
      constraints.unshift(where('customer_id', '==', customerId));
    }
    const q = query(collection(db, 'loans'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => convertTimestamps({ ...doc.data(), loan_id: doc.id }) as Loan);
  },

  async getLoan(id: string): Promise<Loan | null> {
    const docRef = doc(db, 'loans', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? convertTimestamps({ ...docSnap.data(), loan_id: docSnap.id }) as Loan : null;
  },

  async createLoan(loan: Omit<Loan, 'loan_id' | 'created_at' | 'updated_at'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'loans'), {
      ...loan,
      disbursement_date: Timestamp.fromDate(loan.disbursement_date),
      schedule: loan.schedule.map(item => ({
        ...item,
        due_date: Timestamp.fromDate(item.due_date),
      })),
      created_at: Timestamp.now(),
      updated_at: Timestamp.now(),
    });
    return docRef.id;
  },

  async updateLoan(id: string, data: Partial<Loan>): Promise<void> {
    const docRef = doc(db, 'loans', id);
    const updateData: any = { ...data, updated_at: Timestamp.now() };
    
    if (data.schedule) {
      updateData.schedule = data.schedule.map(item => ({
        ...item,
        due_date: Timestamp.fromDate(item.due_date),
      }));
    }
    
    await updateDoc(docRef, updateData);
  },

  // Savings
  async getSavings(customerId?: string, type?: 'regular' | 'holiday'): Promise<Savings[]> {
    const constraints: QueryConstraint[] = [orderBy('created_at', 'desc')];
    if (customerId) {
      constraints.unshift(where('customer_id', '==', customerId));
    }
    if (type) {
      constraints.unshift(where('type', '==', type));
    }
    const q = query(collection(db, 'savings'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => convertTimestamps({ ...doc.data(), saving_id: doc.id }) as Savings);
  },

  async getSaving(id: string): Promise<Savings | null> {
    const docRef = doc(db, 'savings', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? convertTimestamps({ ...docSnap.data(), saving_id: docSnap.id }) as Savings : null;
  },

  async createSaving(saving: Omit<Savings, 'saving_id' | 'created_at' | 'updated_at'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'savings'), {
      ...saving,
      maturity_date: saving.maturity_date ? Timestamp.fromDate(saving.maturity_date) : null,
      created_at: Timestamp.now(),
      updated_at: Timestamp.now(),
    });
    return docRef.id;
  },

  async updateSaving(id: string, data: Partial<Savings>): Promise<void> {
    const docRef = doc(db, 'savings', id);
    const updateData: any = { ...data, updated_at: Timestamp.now() };
    
    if (data.maturity_date) {
      updateData.maturity_date = Timestamp.fromDate(data.maturity_date);
    }
    
    await updateDoc(docRef, updateData);
  },

  // Transactions
  async getTransactions(customerId?: string, startDate?: Date, endDate?: Date): Promise<Transaction[]> {
    const constraints: QueryConstraint[] = [orderBy('created_at', 'desc')];
    
    if (customerId) {
      constraints.unshift(where('customer_id', '==', customerId));
    }
    if (startDate) {
      constraints.push(where('created_at', '>=', Timestamp.fromDate(startDate)));
    }
    if (endDate) {
      constraints.push(where('created_at', '<=', Timestamp.fromDate(endDate)));
    }
    
    const q = query(collection(db, 'transactions'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => convertTimestamps({ ...doc.data(), transaction_id: doc.id }) as Transaction);
  },

  async createTransaction(transaction: Omit<Transaction, 'transaction_id' | 'created_at'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'transactions'), {
      ...transaction,
      created_at: Timestamp.now(),
      synced: true,
    });
    return docRef.id;
  },
};
