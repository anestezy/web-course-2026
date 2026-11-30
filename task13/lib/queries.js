import { db } from './db';

const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS category_type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

export function listCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY id').all();
}

export function createCategory(name, type) {
  const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
}

export function findTransaction(id) {
  return db.prepare(SELECT_WITH_CATEGORY + ' WHERE t.id = ?').get(id);
}

export function categoryExists(id) {
  return Boolean(db.prepare('SELECT id FROM categories WHERE id = ?').get(id));
}

export function listTransactions({ categoryId = null, type = null, from = null, to = null } = {}) {
  const conditions = [];
  const params = [];
  if (categoryId !== null) { conditions.push('t.category_id = ?'); params.push(categoryId); }
  if (type !== null) { conditions.push('c.type = ?'); params.push(type); }
  if (from !== null) { conditions.push('t.date >= ?'); params.push(from); }
  if (to !== null) { conditions.push('t.date <= ?'); params.push(to); }
  const where = conditions.length > 0 ? ' WHERE ' + conditions.join(' AND ') : '';
  return db.prepare(SELECT_WITH_CATEGORY + where + ' ORDER BY t.date DESC, t.id DESC').all(...params);
}

export function createTransaction({ amount, category_id, date, comment = null }) {
  const result = db.prepare(
    'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
  ).run(amount, category_id, date, comment);
  return findTransaction(result.lastInsertRowid);
}

export function updateTransaction(id, { amount, category_id, date, comment = null }) {
  db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
    .run(amount, category_id, date, comment, id);
  return findTransaction(id);
}

export function deleteTransaction(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes;
}