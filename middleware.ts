"use client"

import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useState, useTransition } from "react"
import {
  Home, Plus, Search, SlidersHorizontal,
  MapPin, FileText, Wrench, ChevronRight
} from "lucide-react"
import {
  PROPERTY_STATUS_LABELS, PROPERTY_STATUS_COLORS,
  BAIL_TYPE_LABELS, PROPERTY_TYPE_LABELS
} from "@/types"
import { formatEuro } from "@/lib/utils"
import { UserRole } from "@/types"

type Props = {
  properties: any[]
  entities: any[]
  filters: { entity?: string; status?: string; bail?: string; q?: string }
  userRole?: UserRole
}

const STATUSES = ["OCCUPE", "VACANT", "PREAVIS", "IMPAYE", "TRAVAUX"]
const BAIL_TYPES = ["NU", "MEUBLE", "COMMERCIAL"]

export function PropertiesClient({ properties, entities, filters, userRole }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState(filters.q ?? "")

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value)
    else params.delete(key)
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateFilter("q", search)
  }

  const canEdit = userRole === "ADMIN" || userRole === "GESTIONNAIRE"

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Home size={20} className="text-slate-400" />
          <h1 className="page-title">Biens immobiliers</h1>
          <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full">
            {properties.length}
          </span>
        </div>
        {canEdit && (
          <Link href="/properties/new" className="btn-gold">
            <Plus size={16} /> Nouveau bien
          </Link>
        )}
      </div>

      {/* Filtres */}
      <div className="px-8 py-4 bg-white border-b border-slate-100 flex flex-wrap gap-3 items-center">
        {/* Recherche */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 min-w-[240px] max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Recherche adresse, ville, lot..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400"
            />
          </div>
          <button type="submit" className="px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
            OK
          </button>
        </form>

        {/* Entité */}
        <select
          value={filters.entity ?? ""}
          onChange={(e) => updateFilter("entity", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/30 bg-white"
        >
          <option value="">Toutes les entités</option>
          {entities.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>

        {/* Statut */}
        <select
          value={filters.status ?? ""}
          onChange={(e) => updateFilter("status", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/30 bg-white"
        >
          <option value="">Tous les statuts</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{PROPERTY_STATUS_LABELS[s as keyof typeof PROPERTY_STATUS_LABELS]}</option>
          ))}
        </select>

        {/* Type de bail */}
        <select
          value={filters.bail ?? ""}
          onChange={(e) => updateFilter("bail", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/30 bg-white"
        >
          <option value="">Tous les baux</option>
          {BAIL_TYPES.map((b) => (
            <option key={b} value={b}>{BAIL_TYPE_LABELS[b as keyof typeof BAIL_TYPE_LABELS]}</option>
          ))}
        </select>

        {(filters.entity || filters.status || filters.bail || filters.q) && (
          <button
            onClick={() => { setSearch(""); router.push(pathname) }}
            className="text-sm text-slate-500 hover:text-slate-800 underline"
          >
            Effacer filtres
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="p-8">
        {isPending ? (
          <div className="text-center py-16 text-slate-400">Chargement...</div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16">
            <Home size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Aucun bien trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PropertyCard({ property: p }: { property: any }) {
  const activeLease = p.leases[0]
  const activeTenant = p.tenants[0]

  return (
    <Link href={`/properties/${p.id}`}>
      <div className="card p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer group">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`status-badge ${PROPERTY_STATUS_COLORS[p.status as keyof typeof PROPERTY_STATUS_COLORS]}`}>
                {PROPERTY_STATUS_LABELS[p.status as keyof typeof PROPERTY_STATUS_LABELS]}
              </span>
              <span className="text-xs text-slate-400">
                {BAIL_TYPE_LABELS[p.bailType as keyof typeof BAIL_TYPE_LABELS]}
              </span>
            </div>
            <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate">
              {p.address}
              {p.lot && <span className="text-slate-400 font-normal"> — {p.lot}</span>}
            </h3>
          </div>
          <span className="entity-badge text-white text-xs flex-shrink-0"
            style={{ background: p.entity.color }}>
            {p.entity.name.split(" ")[0]}
          </span>
        </div>

        {/* Lieu */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
          <MapPin size={12} />
          <span>{p.postalCode} {p.city}</span>
          {p.floor && <span>· {p.floor}</span>}
          {p.surface && <span>· {p.surface} m²</span>}
        </div>

        {/* Locataire + loyer */}
        {activeTenant && activeLease ? (
          <div className="flex items-center justify-between py-2.5 border-t border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-700">
                {activeTenant.firstName} {activeTenant.lastName}
              </p>
              <p className="text-xs text-slate-400">{PROPERTY_TYPE_LABELS[p.propertyType as keyof typeof PROPERTY_TYPE_LABELS]}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800 tabular-nums">
                {formatEuro(activeLease.totalMonthly)}
              </p>
              <p className="text-xs text-slate-400">/ mois</p>
            </div>
          </div>
        ) : (
          <div className="py-2.5 border-t border-slate-100">
            <p className="text-sm text-slate-400 italic">
              {p.status === "VACANT" ? "Bien vacant — à louer" : "Aucun locataire actif"}
            </p>
          </div>
        )}

        {/* Footer counters */}
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-50">
          {p._count.interventions > 0 && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Wrench size={11} /> {p._count.interventions} travaux
            </span>
          )}
          {p._count.documents > 0 && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <FileText size={11} /> {p._count.documents} docs
            </span>
          )}
          <ChevronRight size={14} className="text-slate-300 ml-auto group-hover:text-slate-500 transition-colors" />
        </div>
      </div>
    </Link>
  )
}
