import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { createIntervention } from "@/lib/dal"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const intervention = await createIntervention({ ...body, date: new Date(body.date) })
  return NextResponse.json(intervention, { status: 201 })
}
