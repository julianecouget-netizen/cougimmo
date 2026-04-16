import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getTenants, createTenant } from "@/lib/dal"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const tenants = await getTenants({ q: searchParams.get("q") || undefined, status: searchParams.get("status") || undefined, propertyId: searchParams.get("property") || undefined })
  return NextResponse.json(tenants)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json()
  const tenant = await createTenant({ ...body, entryDate: new Date(body.entryDate), exitDate: body.exitDate ? new Date(body.exitDate) : undefined })
  return NextResponse.json(tenant, { status: 201 })
}
