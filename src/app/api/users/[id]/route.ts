import { updateUser, deleteUser } from '@/features/users/api/service';
import { getCurrentUser } from '@/lib/auth/server-session';
import { NextRequest, NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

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
  const data = await updateUser(Number(id), body);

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
  const data = await deleteUser(Number(id));

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}
