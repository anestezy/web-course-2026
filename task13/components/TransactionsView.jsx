'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { formatMoney } from '@/lib/format';

const FILTERS_KEY = 'zenMoney.filters';
const EMPTY_FILTERS = { category_id: '', type: '', from: '', to: '' };

function readSavedFilters() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FILTERS_KEY) ?? 'null');
    return parsed && typeof parsed === 'object' ? { ...EMPTY_FILTERS, ...parsed } : EMPTY_FILTERS;
  } catch {
    return EMPTY_FILTERS;
  }
}

export default function TransactionsView() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [status, setStatus] = useState(null);

  const loadTransactions = useCallback(async (currentFilters) => {
    try {
      setTransactions(await api.getTransactions(currentFilters));
    } catch (err) {
      setStatus({ message: err.message, kind: 'error' });
    }
  }, []);

  useEffect(() => {
    const saved = readSavedFilters();
    setFilters(saved);
    api.getCategories()
      .then(setCategories)
      .catch((err) => setStatus({ message: err.message, kind: 'error' }));
    loadTransactions(saved);
  }, [loadTransactions]);

  function setFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function applyFilters() {
    localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
    setStatus(null);
    loadTransactions(filters);
  }

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
    localStorage.setItem(FILTERS_KEY, JSON.stringify(EMPTY_FILTERS));
    setStatus(null);
    loadTransactions(EMPTY_FILTERS);
  }

  async function remove(id) {
    if (!window.confirm('Удалить операцию #' + id + '?')) return;
    try {
      await api.deleteTransaction(id);
      setStatus({ message: 'Операция удалена', kind: 'success' });
      await loadTransactions(filters);
    } catch (err) {
      setStatus({ message: err.message, kind: 'error' });
    }
  }

  const income = transactions.reduce((s, tx) => (tx.category_type === 'income' ? s + tx.amount : s), 0);
  const expense = transactions.reduce((s, tx) => (tx.category_type === 'expense' ? s + tx.amount : s), 0);
  const balance = income - expense;

  return (
    <>
      {status && <section className={'status ' + status.kind}>{status.message}</section>}

      <section className="summary">
        <div className="summary-card">
          <span>Доходы</span>
          <strong className="income">{formatMoney(income)}</strong>
        </div>
        <div className="summary-card">
          <span>Расходы</span>
          <strong className="expense">{formatMoney(expense)}</strong>
        </div>
        <div className="summary-card">
          <span>Баланс</span>
          <strong className={balance < 0 ? 'negative' : ''}>{formatMoney(balance)}</strong>
        </div>
      </section>

      <section className="block">
        <h2>Фильтры</h2>
        <div className="row">
          <label>Категория
            <select value={filters.category_id} onChange={(e) => setFilter('category_id', e.target.value)}>
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>Тип
            <select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
              <option value="">Любой</option>
              <option value="income">Доходы</option>
              <option value="expense">Расходы</option>
            </select>
          </label>
          <label>С
            <input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
          </label>
          <label>По
            <input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
          </label>
          <button type="button" onClick={applyFilters}>Применить</button>
          <button type="button" className="secondary" onClick={resetFilters}>Сбросить</button>
        </div>
      </section>

      <section className="block">
        <h2>Операции</h2>
        <table className="transactions">
          <thead>
            <tr><th>Дата</th><th>Категория</th><th>Комментарий</th><th>Сумма</th><th></th></tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={5}>Операций не найдено — добавьте первую или измените фильтры.</td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.date}</td>
                  <td><Link href={'/transaction/' + tx.id}>{tx.category_name}</Link></td>
                  <td>{tx.comment || '—'}</td>
                  <td className={'amount ' + tx.category_type}>
                    {tx.category_type === 'income' ? '+' : '−'}{formatMoney(tx.amount)}
                  </td>
                  <td className="actions">
                    <button type="button" onClick={() => router.push('/add?edit=' + tx.id)}>
                      Изменить
                    </button>
                    <button type="button" onClick={() => remove(tx.id)}>Удалить</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}