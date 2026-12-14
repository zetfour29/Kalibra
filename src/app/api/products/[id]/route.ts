import { getProductById, updateProduct, deleteProduct } from '@/features/products/api/service';
import { getCurrentUser } from '@/lib/auth/server-session';
import { NextRequest, NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ success: false, message: 'Sesi tidak valid.' }, { status: 401 });
  }
  if (actor.role !== 'super_admin' && actor.role !== 'pimpinan' && actor.role !== 'teknisi') {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 403 });
  }

  const { id } = await params;
  const data = await getProductById(Number(id));

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: Params) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ success: false, message: 'Sesi tidak valid.' }, { status: 401 });
  }
  if (actor.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const data = await updateProduct(Number(id), body);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ success: false, message: 'Sesi tidak valid.' }, { status: 401 });
  }
  if (actor.role !== 'super_admin') {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 403 });
  }

  const { id } = await params;
  const data = await deleteProduct(Number(id));

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}
