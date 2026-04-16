import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateReceipt } from "@/lib/dal"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "COMPTABLE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const { paymentId } = await req.json()
  const receipt = await generateReceipt(paymentId)
  return NextResponse.json({ success: true, receipt })
}
