import { NextResponse } from "next/server";
import {
  findTransaction,
  updateTransaction,
  deleteTransaction,
  categoryExists,
} from "@/lib/queries";
import { validateTransactionBody } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number(rawId);
    const tx = Number.isInteger(id) ? findTransaction(id) : undefined;
    if (!tx) {
      return NextResponse.json(
        { error: "Операция с id " + rawId + " не найдена" },
        { status: 404 },
      );
    }
    return NextResponse.json(tx);
  } catch (err) {
    return NextResponse.json(
      { error: "Не удалось получить операцию: " + err.message },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || !findTransaction(id)) {
      return NextResponse.json(
        { error: "Операция с id " + rawId + " не найдена" },
        { status: 404 },
      );
    }
    const body = await request.json();
    const errors = validateTransactionBody(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
    }
    if (!categoryExists(body.category_id)) {
      return NextResponse.json(
        { error: "Категории с id " + body.category_id + " не существует" },
        { status: 400 },
      );
    }
    return NextResponse.json(updateTransaction(id, body));
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Некорректный JSON в теле запроса" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Не удалось обновить операцию: " + err.message },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number(rawId);
    const changes = Number.isInteger(id) ? deleteTransaction(id) : 0;
    if (changes === 0) {
      return NextResponse.json(
        { error: "Операция с id " + rawId + " не найдена" },
        { status: 404 },
      );
    }
    return NextResponse.json({ message: "Операция #" + id + " удалена" });
  } catch (err) {
    return NextResponse.json(
      { error: "Не удалось удалить операцию: " + err.message },
      { status: 500 },
    );
  }
}
