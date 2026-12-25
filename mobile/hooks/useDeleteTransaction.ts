import { useState } from 'react';
import { deleteTransaction } from '../financeDatabase';
import type { Transaction } from '../financeDatabase';

export function useDeleteTransaction(
  refreshData: () => Promise<void>,
  onRefreshError: (message: string) => void,
) {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  function request(next: Transaction) {
    setError('');
    setTransaction(next);
  }

  function cancel() {
    if (!deleting) {
      setTransaction(null);
    }
  }

  async function confirm() {
    if (!transaction) {
      return;
    }

    setDeleting(true);
    setError('');
    try {
      await deleteTransaction(transaction.id);
    } catch (deleteFailure: unknown) {
      setError(
        deleteFailure instanceof Error
          ? deleteFailure.message
          : 'Não foi possível excluir o lançamento.',
      );
      setDeleting(false);
      return;
    }

    setTransaction(null);
    try {
      await refreshData();
    } catch (refreshError: unknown) {
      onRefreshError(
        refreshError instanceof Error
          ? `Lançamento excluído, mas os dados não puderam ser atualizados: ${refreshError.message}`
          : 'Lançamento excluído, mas os dados não puderam ser atualizados.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return { transaction, deleting, error, request, cancel, confirm };
}
