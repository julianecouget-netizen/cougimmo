import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getLeases, createLease } from "@/lib/dal"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const leases = await getLeases()
  return NextResponse.json(leases)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const data = { ...body, startDate: new Date(body.startDate), endDate: body.endDate ? new Date(body.endDate) : undefined, anniversaryDate: body.anniversaryDate ? new Date(body.anniversaryDate) : undefined, totalMonthly: (body.rentHt || 0) + (body.charges || 0) }
  const lease = await createLease(data)
  return NextResponse.json(lease, { status: 201 })
}
