import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { reminders } from "@/lib/db/schema"
import { nanoid } from "nanoid"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  const { leaseId, paymentId, message, type } = await req.json()
  const reminder = { id: nanoid(), leaseId, paymentId, type: type ?? "MANUEL", message, sentAt: new Date(), createdAt: new Date() }
  await db.insert(reminders).values(reminder)
  return NextResponse.json({ success: true, reminder })
}
