'use client';

import { useState } from 'react';
import { api } from '@/lib/api-client';

export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [status, setStatus] = useState(null);

  async function onSubmit(event) {
    event.preventDefault();
    if (name.trim() === '') {
      setStatus({ message: 'Введите название категории', kind: 'error' });
      return;
    }
    try {
      const created = await api.createCategory({ name: name.trim(), type });
      setName('');
      setStatus({ message: 'Категория «' + created.name + '» создана', kind: 'success' });
      if (onCreated) onCreated(created);
    } catch (err) {
      setStatus({ message: err.message, kind: 'error' });
    }
  }

  return (
    <section className="block">
      <h2>Новая категория</h2>
      {status && <div className={'status ' + status.kind}>{status.message}</div>}
      <form className="row" onSubmit={onSubmit} noValidate>
        <label>Название
          <input
            type="text"
            maxLength={40}
            placeholder="Например, Транспорт"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>Тип
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </label>
        <button type="submit">Создать</button>
      </form>
    </section>
  );
}