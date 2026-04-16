import { db } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import { eq, and, asc, desc } from "drizzle-orm"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { NoticesClient } from "./NoticesClient"

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: { month?: string; year?: string }
}) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (role !== "ADMIN" && role !== "COMPTABLE") redirect("/dashboard")

  const now = new Date()
  const month = parseInt(searchParams.month ?? String(now.getMonth() + 1))
  const year = parseInt(searchParams.year ?? String(now.getFullYear()))

  // Tous les baux actifs avec tenant + property + entity
  const activeLeasesRaw = await db.select().from(schema.leases).where(eq(schema.leases.isActive, true))
  const activeLeases = await Promise.all(activeLeasesRaw.map(async (l) => {
    const [tenant] = await db.select({
      id: schema.tenants.id, firstName: schema.tenants.firstName,
      lastName: schema.tenants.lastName, email: schema.tenants.email,
    }).from(schema.tenants).where(eq(schema.tenants.id, l.tenantId))
    const [property] = await db.select().from(schema.properties).where(eq(schema.properties.id, l.propertyId))
    const [entity] = property ? await db.select({
      name: schema.entities.name, color: schema.entities.color,
    }).from(schema.entities).where(eq(schema.entities.id, property.entityId)) : [null]
    return {
      ...l,
      tenant,
      property: { id: property?.id, address: property?.address, city: property?.city, lot: property?.lot, entity },
    }
  }))

  // Avis existants pour ce mois
  const existingNoticesRaw = await db.select().from(schema.rentNotices)
    .where(and(eq(schema.rentNotices.month, month), eq(schema.rentNotices.year, year)))
  const existingNotices = await Promise.all(existingNoticesRaw.map(async (n) => {
    const [lease] = await db.select().from(schema.leases).where(eq(schema.leases.id, n.leaseId))
    const [tenant] = lease ? await db.select({
      firstName: schema.tenants.firstName, lastName: schema.tenants.lastName, email: schema.tenants.email,
    }).from(schema.tenants).where(eq(schema.tenants.id, lease.tenantId)) : [null]
    const [property] = lease ? await db.select().from(schema.properties).where(eq(schema.properties.id, lease.propertyId)) : [null]
    const [entity] = property ? await db.select({
      name: schema.entities.name, color: schema.entities.color,
    }).from(schema.entities).where(eq(schema.entities.id, property.entityId)) : [null]
    return {
      ...n,
      lease: lease ? {
        ...lease,
        tenant,
        property: { address: property?.address, city: property?.city, entity },
      } : null,
    }
  }))

  // Identifier les baux sans avis ce mois
  const noticeLeaseIds = new Set(existingNotices.map((n) => n.leaseId))
  const missingLeases = activeLeases.filter((l) => !noticeLeaseIds.has(l.id))

  const stats = {
    total: activeLeases.length,
    sent: existingNotices.filter((n) => n.sentAt).length,
    pending: existingNotices.filter((n) => !n.sentAt).length,
    missing: missingLeases.length,
  }

  return (
    <NoticesClient
      notices={existingNotices}
      missingLeases={missingLeases}
      stats={stats}
      month={month}
      year={year}
    />
  )
}
