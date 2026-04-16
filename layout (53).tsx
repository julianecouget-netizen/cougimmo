import { db } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import { eq, and, or, like, asc, desc, inArray } from "drizzle-orm"
import { getEntities } from "@/lib/dal"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { InterventionsClient } from "./InterventionsClient"

export default async function InterventionsPage({
  searchParams,
}: {
  searchParams: { entity?: string; status?: string; type?: string; q?: string }
}) {
  const session = await getServerSession(authOptions)

  // Build conditions for interventions query
  const conds: any[] = []
  if (searchParams.status) conds.push(eq(schema.interventions.status, searchParams.status as any))
  if (searchParams.type) conds.push(eq(schema.interventions.type, searchParams.type as any))

  const interventionsRaw = await db.select().from(schema.interventions)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(schema.interventions.status), desc(schema.interventions.date))

  // Enrich with property + entity + documents
  let interventions = await Promise.all(interventionsRaw.map(async (i) => {
    const [property] = await db.select().from(schema.properties).where(eq(schema.properties.id, i.propertyId))
    const [entity] = property ? await db.select({
      id: schema.entities.id, name: schema.entities.name, color: schema.entities.color,
    }).from(schema.entities).where(eq(schema.entities.id, property.entityId)) : [null]
    const docs = await db.select({
      id: schema.documents.id, name: schema.documents.name, url: schema.documents.url, type: schema.documents.type,
    }).from(schema.documents).where(eq(schema.documents.interventionId, i.id))
    return {
      ...i,
      property: property ? { id: property.id, address: property.address, city: property.city, lot: property.lot, entity } : null,
      documents: docs,
    }
  }))

  // Apply entity filter
  if (searchParams.entity) {
    interventions = interventions.filter((i: any) => i.property?.entity?.id === searchParams.entity)
  }

  // Apply text search filter
  if (searchParams.q) {
    const q = searchParams.q.toLowerCase()
    interventions = interventions.filter((i: any) =>
      i.description?.toLowerCase().includes(q) ||
      i.provider?.toLowerCase().includes(q) ||
      i.property?.address?.toLowerCase().includes(q)
    )
  }

  const entities = await getEntities()

  const stats = {
    aFaire: interventions.filter((i) => i.status === "A_FAIRE").length,
    enCours: interventions.filter((i) => i.status === "EN_COURS").length,
    termine: interventions.filter((i) => i.status === "TERMINE").length,
    totalCout: interventions.filter((i) => i.status === "TERMINE").reduce((s, i) => s + (i.cost ?? 0), 0),
    coutEnCours: interventions.filter((i) => i.status !== "TERMINE" && i.status !== "ANNULE").reduce((s, i) => s + (i.cost ?? 0), 0),
  }

  return (
    <InterventionsClient
      interventions={interventions}
      entities={entities}
      stats={stats}
      filters={searchParams}
      userRole={(session?.user as any)?.role}
    />
  )
}
