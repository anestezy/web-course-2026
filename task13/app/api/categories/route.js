import { NextResponse } from 'next/server';
import { listCategories, createCategory } from '@/lib/queries';
import { validateCategoryBody } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(listCategories());
  } catch (err) {
    return NextResponse.json(
      { error: 'Не удалось получить категории: ' + err.message },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const errors = validateCategoryBody(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join('; ') }, { status: 400 });
    }
    const category = createCategory(body.name.trim(), body.type);
    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Не удалось создать категорию: ' + err.message },
      { status: 500 },
    );
  }
}