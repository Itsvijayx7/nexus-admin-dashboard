import { simulateAsync } from './apiClient';
import { INITIAL_TRANSACTIONS } from '../data/mockTransactions';
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage';

export function getSeededTransactions() {
  return readStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
}

export async function fetchTransactions() {
  return simulateAsync(() => getSeededTransactions(), 90);
}

export async function updateTransactionStatus(id, status, currentTransactions) {
  return simulateAsync(() => {
    let updated = null;
    const nextList = currentTransactions.map((tx) => {
      if (tx.id !== id) return tx;
      updated = { ...tx, status };
      return updated;
    });
    writeStorage(STORAGE_KEYS.TRANSACTIONS, nextList);
    return updated;
  }, 90);
}
