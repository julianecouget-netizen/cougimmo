import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getProperties, createProperty } from "@/lib/dal"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const properties = await getProperties({ entityId: searchParams.get("entity") || undefined, status: searchParams.get("status") || undefined, bailType: searchParams.get("bail") || undefined })
  return NextResponse.json(properties)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const property = await createProperty(body)
  return NextResponse.json(property, { status: 201 })
}
