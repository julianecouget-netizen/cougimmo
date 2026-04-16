import { getLeases, getEntities } from "@/lib/dal"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { LeasesClient } from "./LeasesClient"

export default async function LeasesPage({
  searchParams,
}: {
  searchParams: { entity?: string; bail?: string; revision?: string; q?: string }
}) {
  const session = await getServerSession(authOptions)

  const filters: any = {}
  if (searchParams.bail) filters.bailType = searchParams.bail
  if (searchParams.revision) filters.revisionIndex = searchParams.revision

  const [allLeases, entities] = await Promise.all([
    getLeases(filters),
    getEntities(),
  ])

  // Apply entity filter (getLeases doesn't support it natively via property relation)
  let leases = allLeases
  if (searchParams.entity) {
    leases = leases.filter((l: any) => l.property?.entity?.id === searchParams.entity)
  }

  // Apply text search filter
  if (searchParams.q) {
    const q = searchParams.q.toLowerCase()
    leases = leases.filter((l: any) =>
      l.tenant?.firstName?.toLowerCase().includes(q) ||
      l.tenant?.lastName?.toLowerCase().includes(q) ||
      l.property?.address?.toLowerCase().includes(q)
    )
  }

  const now = new Date()
  const in60days = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)

  const stats = {
    total: leases.length,
    nu: leases.filter((l: any) => l.bailType === "NU").length,
    meuble: leases.filter((l: any) => l.bailType === "MEUBLE").length,
    commercial: leases.filter((l: any) => l.bailType === "COMMERCIAL").length,
    revisionsBientot: leases.filter(
      (l: any) => l.anniversaryDate && l.anniversaryDate >= now && l.anniversaryDate <= in60days && l.revisionIndex !== "AUCUN"
    ).length,
    totalLoyers: leases.reduce((s: number, l: any) => s + l.totalMonthly, 0),
  }

  return (
    <LeasesClient
      leases={leases}
      entities={entities}
      stats={stats}
      filters={searchParams}
      userRole={(session?.user as any)?.role}
    />
  )
}
