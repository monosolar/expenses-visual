import { create } from "zustand";

const useTransactionStore = create((set) => ({
  tables: [],
  addTables: (data) =>
    set((state) => ({
      tables: [...data, ...state.tables],
    })),
  setTables: (data) => set(() => ({ tables: data })),
  updateTransaction: (tableId, isBlocked, transactionId, updatedFields) =>
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId && table.isBlocked === isBlocked
          ? {
              ...table,
              transactions: table.transactions.map((transaction) =>
                transaction.id === transactionId
                  ? { ...transaction, ...updatedFields }
                  : transaction
              ),
            }
          : table
      ),
    })),
}));
export default useTransactionStore;
