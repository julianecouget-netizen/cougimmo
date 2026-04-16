import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getProperty, updateProperty } from "@/lib/dal"
import { db } from "@/lib/db"
import { properties } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const property = await getProperty(params.id)
  if (!property) return NextResponse.json({ error: "Introuvable" }, { status: 404 })
  return NextResponse.json(property)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const property = await updateProperty(params.id, body)
  return NextResponse.json(property)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  await db.delete(properties).where(eq(properties.id, params.id))
  return NextResponse.json({ success: true })
}
