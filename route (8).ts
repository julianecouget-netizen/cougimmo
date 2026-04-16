import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { updateEntity } from "@/lib/dal"
import { db } from "@/lib/db"
import { entities } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const [entity] = await db.select().from(entities).where(eq(entities.id, params.id))
  if (!entity) return NextResponse.json({ error: "Introuvable" }, { status: 404 })
  return NextResponse.json(entity)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const entity = await updateEntity(params.id, body)
  return NextResponse.json(entity)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  await db.delete(entities).where(eq(entities.id, params.id))
  return NextResponse.json({ success: true })
}
