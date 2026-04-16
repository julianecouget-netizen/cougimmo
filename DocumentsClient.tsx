import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { validatePayment } from "@/lib/dal"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "COMPTABLE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const body = await req.json().catch(() => ({}))
  const payment = await validatePayment(params.id, body)
  return NextResponse.json({ success: true, payment })
}
