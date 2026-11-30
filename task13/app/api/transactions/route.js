import { NextResponse } from 'next/server';
import { listTransactions, createTransaction, categoryExists } from '@/lib/queries';
import { isCorrectDate, validateTransactionBody } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category_id');
    const type = searchParams.get('type');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (categoryId !== null && !/^\d+$/.test(categoryId)) {
      return NextResponse.json({ error: 'Параметр "category_id": целое число' }, { status: 400 });
    }
    if (type !== null && type !== 'income' && type !== 'expense') {
      return NextResponse.json({ error: 'Параметр "type": "income" или "expense"' }, { status: 400 });
    }
    if (from !== null && !isCorrectDate(from)) {
      return NextResponse.json({ error: 'Параметр "from": дата YYYY-MM-DD' }, { status: 400 });
    }
    if (to !== null && !isCorrectDate(to)) {
      return NextResponse.json({ error: 'Параметр "to": дата YYYY-MM-DD' }, { status: 400 });
    }

    const rows = listTransactions({
      categoryId: categoryId === null ? null : Number(categoryId),
      type,
      from,
      to,
    });
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json(
      { error: 'Не удалось получить операции: ' + err.message },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const errors = validateTransactionBody(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join('; ') }, { status: 400 });
    }
    if (!categoryExists(body.category_id)) {
      return NextResponse.json(
        { error: 'Категории с id ' + body.category_id + ' не существует' },
        { status: 400 },
      );
    }
    return NextResponse.json(createTransaction(body), { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Не удалось создать операцию: ' + err.message },
      { status: 500 },
    );
  }
}