import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getPayments } from "@/lib/dal"
import { db } from "@/lib/db"
import { entities } from "@/lib/db/schema"
import { asc } from "drizzle-orm"
import { PaymentsClient } from "./PaymentsClient"

export default async function PaymentsPage({ searchParams }: { searchParams: any }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (role !== "ADMIN" && role !== "COMPTABLE") redirect("/dashboard")
  const now = new Date()
  const month = parseInt(searchParams.month ?? String(now.getMonth() + 1))
  const year = parseInt(searchParams.year ?? String(now.getFullYear()))
  const [payments, entitiesList] = await Promise.all([
    getPayments(month, year, { status: searchParams.status }),
    db.select().from(entities).orderBy(asc(entities.name)),
  ])
  const stats = {
    total: payments.reduce((s: number, p: any) => s + p.expectedAmount, 0),
    recu: payments.filter((p: any) => p.status === "RECU").reduce((s: number, p: any) => s + (p.receivedAmount ?? 0), 0),
    enAttente: payments.filter((p: any) => p.status === "EN_ATTENTE").length,
    impayes: payments.filter((p: any) => p.status === "IMPAYE" || p.status === "RETARD").length,
  }
  return <PaymentsClient payments={payments} entities={entitiesList} stats={stats} month={month} year={year} filters={searchParams} />
}
