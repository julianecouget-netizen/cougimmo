import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const [lease] = await db.select().from(schema.leases).where(eq(schema.leases.id, params.id))
  if (!lease) return NextResponse.json({ error: "Introuvable" }, { status: 404 })

  const [tenant] = await db.select().from(schema.tenants).where(eq(schema.tenants.id, lease.tenantId))
  const [property] = await db.select().from(schema.properties).where(eq(schema.properties.id, lease.propertyId))
  const [entity] = await db.select().from(schema.entities).where(eq(schema.entities.id, property.entityId))
  const payments = await db.select().from(schema.payments).where(eq(schema.payments.leaseId, lease.id))
  const revisions = await db.select().from(schema.revisions).where(eq(schema.revisions.leaseId, lease.id))

  return NextResponse.json({
    ...lease,
    tenant,
    property: { ...property, entity },
    payments,
    revisions,
  })
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || (role !== "ADMIN" && role !== "GESTIONNAIRE" && role !== "COMPTABLE")) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const body = await req.json()

  // Recalculer totalMonthly si les montants changent
  if (body.rentHt !== undefined || body.charges !== undefined) {
    const [current] = await db.select().from(schema.leases).where(eq(schema.leases.id, params.id))
    if (current) {
      body.totalMonthly = (body.rentHt ?? current.rentHt) + (body.charges ?? current.charges)
    }
  }

  await db.update(schema.leases).set({ ...body, updatedAt: new Date() }).where(eq(schema.leases.id, params.id))
  const [lease] = await db.select().from(schema.leases).where(eq(schema.leases.id, params.id))
  return NextResponse.json(lease)
}

// Résiliation bail
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") return NextResponse.json({ error: "Non autorisé" }, { status: 403 })

  const { exitDate } = await req.json().catch(() => ({}))

  const [lease] = await db.select().from(schema.leases).where(eq(schema.leases.id, params.id))
  if (!lease) return NextResponse.json({ error: "Introuvable" }, { status: 404 })

  const endDate = exitDate ? new Date(exitDate) : new Date()

  // Clôturer le bail
  await db.update(schema.leases).set({ isActive: false, endDate, updatedAt: new Date() }).where(eq(schema.leases.id, params.id))

  // Mettre à jour le locataire et le bien
  await db.update(schema.tenants).set({ status: "SORTI", exitDate: endDate, updatedAt: new Date() }).where(eq(schema.tenants.id, lease.tenantId))
  await db.update(schema.properties).set({ status: "VACANT", updatedAt: new Date() }).where(eq(schema.properties.id, lease.propertyId))

  return NextResponse.json({ success: true })
}
