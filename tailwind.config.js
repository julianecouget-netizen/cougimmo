import { getEntities } from "@/lib/dal"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { NewPropertyForm } from "./NewPropertyForm"

export default async function NewPropertyPage({
  searchParams,
}: {
  searchParams: { entity?: string }
}) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (role !== "ADMIN" && role !== "GESTIONNAIRE") redirect("/properties")

  const entities = await getEntities()

  return <NewPropertyForm entities={entities} defaultEntityId={searchParams.entity} />
}
