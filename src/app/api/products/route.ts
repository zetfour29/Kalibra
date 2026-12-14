import { getProducts, createProduct } from '@/features/products/api/service';
import { getCurrentUser } from '@/lib/auth/server-session';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ success: false, message: 'Sesi tidak valid.' }, { status: 401 });
  }
  if (actor.role !== 'super_admin' && actor.role !== 'pimpinan' && actor.role !== 'teknisi') {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 403 });
  }

  const { searchParams } = request.nextUrl;
  const page = Number(searchParams.get('page') ?? 1);
  const limit = Number(searchParams.get('limit') ?? 10);
  const categories = searchParams.get('categories') ?? undefined;
  const search = searchParams.get('search') ?? undefined;
  const sort = searchParams.get('sort') ?? undefined;

  const data = await getProducts({ page, limit, categories, search, sort });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ success: false, message: 'Sesi tidak valid.' }, { status: 401 });
  }
  if (actor.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 403 });
  }

  const body = await request.json();
  const data = await createProduct(body);
  return NextResponse.json(data, { status: 201 });
}
