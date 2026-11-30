'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api-client';
import { todayIso } from '@/lib/format';
import CategoryForm from './CategoryForm';

export default function TransactionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    amount: '', type: 'expense', category_id: '', date: '', comment: '',
  });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm((prev) => (prev.date ? prev : { ...prev, date: todayIso() }));
    api.getCategories()
      .then(setCategories)
      .catch((err) => setStatus({ message: err.message, kind: 'error' }));
  }, []);

  useEffect(() => {
    if (!editId) return;
    api.getTransaction(editId)
      .then((tx) => setForm({
        amount: String(tx.amount),
        type: tx.category_type,
        category_id: String(tx.category_id),
        date: tx.date,
        comment: tx.comment ?? '',
      }))
      .catch((err) => setStatus({ message: err.message, kind: 'error' }));
  }, [editId]);

  const visibleCategories = categories.filter((c) => c.type === form.type);

  function setField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'type') next.category_id = '';
      return next;
    });
  }

  async function onSubmit(event) {
    event.preventDefault();
    const payload = {
      amount: Number(form.amount),
      category_id: form.category_id === '' ? null : Number(form.category_id),
      date: form.date,
      comment: form.comment.trim() === '' ? null : form.comment.trim(),
    };

    const problems = [];
    if (form.amount === '' || !Number.isFinite(payload.amount) || payload.amount <= 0) {
      problems.push('сумма должна быть числом больше 0');
    }
    if (!payload.category_id) problems.push('выберите категорию');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) problems.push('укажите дату');
    if (problems.length > 0) {
      setStatus({ message: 'Проверьте форму: ' + problems.join(', '), kind: 'error' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      if (editId) await api.updateTransaction(editId, payload);
      else await api.createTransaction(payload);
      router.push('/');
    } catch (err) {
      setStatus({ message: err.message, kind: 'error' });
      setSaving(false);
    }
  }

  return (
    <>
      <section className="block">
        <h2>{editId ? 'Редактирование операции #' + editId : 'Добавить операцию'}</h2>
        {status && <div className={'status ' + status.kind}>{status.message}</div>}
        <form className="row" onSubmit={onSubmit} noValidate>
          <label>Сумма
            <input
              type="number" step="0.01" min="0.01" placeholder="0.00"
              value={form.amount}
              onChange={(e) => setField('amount', e.target.value)}
            />
          </label>
          <label>Тип
            <select value={form.type} onChange={(e) => setField('type', e.target.value)}>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
          <label>Категория
            <select value={form.category_id} onChange={(e) => setField('category_id', e.target.value)}>
              <option value="">— выберите —</option>
              {visibleCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>Дата
            <input type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} />
          </label>
          <label>Комментарий
            <input
              type="text" maxLength={120} placeholder="необязательно"
              value={form.comment}
              onChange={(e) => setField('comment', e.target.value)}
            />
          </label>
          <button type="submit" disabled={saving}>
            {editId ? 'Сохранить' : 'Добавить'}
          </button>
          {editId && (
            <button type="button" className="secondary" onClick={() => router.push('/')}>
              Отмена
            </button>
          )}
        </form>
      </section>

      <CategoryForm onCreated={(c) => setCategories((prev) => [...prev, c])} />
    </>
  );
}