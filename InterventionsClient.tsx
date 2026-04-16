import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { receipts } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "COMPTABLE")) return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  // TODO: Envoyer l'email via Resend quand RESEND_API_KEY est configuré
  await db.update(receipts).set({ sentAt: new Date(), validatedAt: new Date() }).where(eq(receipts.id, params.id))
  return NextResponse.json({ success: true, message: "Quittance marquée comme envoyée" })
}
