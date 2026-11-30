'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api-client';
import { formatMoney } from '@/lib/format';

export default function TransactionPage() {
  const { id } = useParams();
  const [tx, setTx] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getTransaction(id)
      .then(setTx)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <section className="status error">{error}</section>;
  if (!tx) return <section className="block">Загрузка…</section>;

  return (
    <section className="block">
      <h2>Операция #{tx.id}</h2>
      <dl className="detail">
        <dt>Дата</dt><dd>{tx.date}</dd>
        <dt>Категория</dt><dd>{tx.category_name}</dd>
        <dt>Тип</dt><dd>{tx.category_type === 'income' ? 'Доход' : 'Расход'}</dd>
        <dt>Сумма</dt>
        <dd>
          <strong className={tx.category_type}>
            {tx.category_type === 'income' ? '+' : '−'}{formatMoney(tx.amount)}
          </strong>
        </dd>
        <dt>Комментарий</dt><dd>{tx.comment || '—'}</dd>
      </dl>
      <p><Link href="/">← К списку операций</Link></p>
    </section>
  );
}