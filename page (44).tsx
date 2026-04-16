import { db } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import { eq, and, like, desc } from "drizzle-orm"
import { getEntities } from "@/lib/dal"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { DocumentsClient } from "./DocumentsClient"

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: { entity?: string; type?: string; q?: string }
}) {
  const conds: any[] = []
  if (searchParams.entity) conds.push(eq(schema.documents.entityId, searchParams.entity))
  if (searchParams.type) conds.push(eq(schema.documents.type, searchParams.type as any))
  if (searchParams.q) conds.push(like(schema.documents.name, `%${searchParams.q}%`))

  const docsRaw = await db.select().from(schema.documents)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(schema.documents.createdAt))
    .limit(100)

  // Enrich with entity, property, tenant
  const documents = await Promise.all(docsRaw.map(async (d) => {
    const [entity] = d.entityId
      ? await db.select({ name: schema.entities.name, color: schema.entities.color }).from(schema.entities).where(eq(schema.entities.id, d.entityId))
      : [null]
    const [property] = d.propertyId
      ? await db.select({ address: schema.properties.address, city: schema.properties.city }).from(schema.properties).where(eq(schema.properties.id, d.propertyId))
      : [null]
    const [tenant] = d.tenantId
      ? await db.select({ firstName: schema.tenants.firstName, lastName: schema.tenants.lastName }).from(schema.tenants).where(eq(schema.tenants.id, d.tenantId))
      : [null]
    return { ...d, entity, property, tenant }
  }))

  const entities = await getEntities()

  return <DocumentsClient documents={documents} entities={entities} filters={searchParams} />
}
