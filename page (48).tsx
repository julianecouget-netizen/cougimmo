import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getEntities } from "@/lib/dal"
import { EntitiesClient } from "./EntitiesClient"

export default async function EntitiesPage() {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard")
  const entities = await getEntities()
  return <EntitiesClient entities={entities} />
}
