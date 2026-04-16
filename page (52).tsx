import { getProperties } from "@/lib/dal"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { NewInterventionForm } from "./NewInterventionForm"

export default async function NewInterventionPage({
  searchParams,
}: {
  searchParams: { property?: string }
}) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (role !== "ADMIN" && role !== "GESTIONNAIRE") redirect("/interventions")

  const properties = await getProperties()

  return <NewInterventionForm properties={properties} defaultPropertyId={searchParams.property} />
}
