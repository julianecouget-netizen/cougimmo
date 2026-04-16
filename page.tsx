import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateNotices } from "@/lib/dal"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "COMPTABLE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const { month, year } = await req.json()
  const created = await generateNotices(month, year)
  return NextResponse.json({ success: true, created })
}
