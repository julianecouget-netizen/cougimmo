"use client"

import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useState, useTransition } from "react"
import { FileText, Plus, Search, TrendingUp, AlertCircle } from "lucide-react"
import { BAIL_TYPE_LABELS } from "@/types"
import { formatEuro, formatDate, cn } from "@/lib/utils"
import { UserRole } from "@/types"

const REVISION_LABELS: Record<string, string> = {
  IRL: "IRL", ILC: "ILC", ICC: "ICC", ILAT: "ILAT", AUCUN: "Aucun"
}

type Props = {
  leases: any[]
  entities: any[]
  stats: {
    total: number; nu: number; meuble: number; commercial: number
    revisionsBientot: number; totalLoyers: number
  }
  filters: any
  userRole?: UserRole
}

export function LeasesClient({ leases, entities, stats, filters, userRole }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const [search, setSearch] = useState(filters.q ?? "")

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value); else params.delete(key)
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  const now = new Date()
  const in60 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)

  const isRevisionSoon = (l: any) =>
    l.anniversaryDate &&
    new Date(l.anniversaryDate) >= now &&
    new Date(l.anniversaryDate) <= in60 &&
    l.revisionIndex !== "AUCUN"

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <FileText size={20} className="text-slate-400" />
          <h1 className="page-title">Baux actifs</h1>
          <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full">
            {stats.total}
          </span>
        </div>
        {(userRole === "ADMIN" || userRole === "GESTIONNAIRE") && (
          <Link href="/leases/new" className="btn-gold">
            <Plus size={16} /> Nouveau bail
          </Link>
        )}
      </div>

      {/* Stats bar */}
      <div className="px-8 py-5 bg-white border-b border-slate-100 grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <div className="stat-label">Total loyers</div>
          <div className="stat-value mt-1">{formatEuro(stats.totalLoyers)}</div>
          <div className="text-xs text-slate-400 mt-0.5">/ mois</div>
        </div>
        <div>
          <div className="stat-label">Bail nu</div>
          <div className="stat-value mt-1">{stats.nu}</div>
        </div>
        <div>
          <div className="stat-label">Meublé</div>
          <div className="stat-value mt-1">{stats.meuble}</div>
        </div>
        <div>
          <div className="stat-label">Commercial</div>
          <div className="stat-value mt-1">{stats.commercial}</div>
        </div>
        <div>
          <div className="stat-label">Révisions &lt; 60j</div>
          <div className={`stat-value mt-1 ${stats.revisionsBientot > 0 ? "text-amber-600" : ""}`}>
            {stats.revisionsBientot}
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="px-8 py-4 bg-white border-b border-slate-100 flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); updateFilter("q", search) }} className="flex gap-2 flex-1 min-w-[200px] max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Locataire, adresse..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400" />
          </div>
          <button type="submit" className="px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg">OK</button>
        </form>

        <select value={filters.entity ?? ""} onChange={(e) => updateFilter("entity", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/30">
          <option value="">Toutes entités</option>
          {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>

        <select value={filters.bail ?? ""} onChange={(e) => updateFilter("bail", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/30">
          <option value="">Tous types</option>
          {["NU", "MEUBLE", "COMMERCIAL"].map((b) => (
            <option key={b} value={b}>{BAIL_TYPE_LABELS[b as keyof typeof BAIL_TYPE_LABELS]}</option>
          ))}
        </select>

        <select value={filters.revision ?? ""} onChange={(e) => updateFilter("revision", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/30">
          <option value="">Tous indices</option>
          {["IRL", "ILC", "ICC", "ILAT", "AUCUN"].map((r) => (
            <option key={r} value={r}>{REVISION_LABELS[r]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="p-8">
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Locataire</th>
                <th>Bien</th>
                <th>Entité</th>
                <th>Type</th>
                <th>Loyer HC</th>
                <th>Charges</th>
                <th>Total</th>
                <th>DG</th>
                <th>Indice</th>
                <th>Date anniv.</th>
              </tr>
            </thead>
            <tbody>
              {leases.map((l) => {
                const revSoon = isRevisionSoon(l)
                return (
                  <tr key={l.id}
                    className={cn("cursor-pointer", revSoon && "bg-amber-50/40")}
                    onClick={() => router.push(`/tenants/${l.tenant.id}`)}>
                    <td>
                      <div className="font-medium">{l.tenant.firstName} {l.tenant.lastName}</div>
                      {l.tenant.email && <div className="text-xs text-slate-400">{l.tenant.email}</div>}
                    </td>
                    <td>
                      <div>{l.property.address}{l.property.lot ? ` — ${l.property.lot}` : ""}</div>
                      <div className="text-xs text-slate-400">{l.property.city}</div>
                    </td>
                    <td>
                      <span className="entity-badge text-white text-xs" style={{ background: l.property.entity.color }}>
                        {l.property.entity.name.split(" ")[0]}
                      </span>
                    </td>
                    <td className="text-slate-600">
                      {BAIL_TYPE_LABELS[l.bailType as keyof typeof BAIL_TYPE_LABELS]}
                    </td>
                    <td className="tabular-nums font-medium">{formatEuro(l.rentHt)}</td>
                    <td className="tabular-nums text-slate-500">{formatEuro(l.charges)}</td>
                    <td className="tabular-nums font-semibold text-slate-800">{formatEuro(l.totalMonthly)}</td>
                    <td className="tabular-nums text-slate-500">{formatEuro(l.deposit)}</td>
                    <td>
                      <span className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded",
                        l.revisionIndex === "AUCUN" ? "text-slate-400" : "bg-purple-50 text-purple-700"
                      )}>
                        {REVISION_LABELS[l.revisionIndex]}
                      </span>
                    </td>
                    <td>
                      {l.anniversaryDate ? (
                        <div className="flex items-center gap-1.5">
                          {revSoon && <TrendingUp size={13} className="text-amber-500" />}
                          <span className={revSoon ? "text-amber-700 font-medium" : "text-slate-500"}>
                            {formatDate(l.anniversaryDate)}
                          </span>
                        </div>
                      ) : "—"}
                    </td>
                  </tr>
                )
              })}
              {leases.length === 0 && (
                <tr><td colSpan={10} className="text-center py-12 text-slate-400">Aucun bail actif</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
