import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getEntities, createEntity } from "@/lib/dal"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const entities = await getEntities()
  return NextResponse.json(entities)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  if (!body.name || !body.type) return NextResponse.json({ error: "name et type requis" }, { status: 400 })
  const entity = await createEntity(body)
  return NextResponse.json(entity, { status: 201 })
}
