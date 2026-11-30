import { Suspense } from 'react';
import TransactionForm from '@/components/TransactionForm';

export default function AddPage() {
  return (
    <Suspense fallback={<section className="block">Загрузка формы…</section>}>
      <TransactionForm />
    </Suspense>
  );
}