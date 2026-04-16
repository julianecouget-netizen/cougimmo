import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { updateIntervention } from "@/lib/dal"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const intervention = await updateIntervention(params.id, body)
  return NextResponse.json(intervention)
}
