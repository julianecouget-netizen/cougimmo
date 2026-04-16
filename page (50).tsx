"use client"

import { useState, useTransition } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { Wrench, Plus, Search, MapPin, FileText, Euro } from "lucide-react"
import {
  INTERVENTION_TYPE_LABELS, INTERVENTION_STATUS_LABELS
} from "@/types"
import { formatEuro, formatDate, cn } from "@/lib/utils"
import { UserRole } from "@/types"

const STATUS_COLORS: Record<string, string> = {
  A_FAIRE: "bg-slate-100 text-slate-700",
  EN_COURS: "bg-blue-100 text-blue-800",
  TERMINE: "bg-emerald-100 text-emerald-800",
  ANNULE: "bg-red-100 text-red-700",
}

const STATUS_DOT: Record<string, string> = {
  A_FAIRE: "bg-slate-400",
  EN_COURS: "bg-blue-500",
  TERMINE: "bg-emerald-500",
  ANNULE: "bg-red-400",
}

const TYPES = ["PLOMBERIE","ELECTRICITE","MACONNERIE","PEINTURE","MENUISERIE","CHAUFFAGE","TOITURE","RAVALEMENT","JARDINAGE","SERRURERIE","AUTRE"]
const STATUSES = ["A_FAIRE","EN_COURS","TERMINE","ANNULE"]

type Props = {
  interventions: any[]
  entities: any[]
  stats: { aFaire: number; enCours: number; termine: number; totalCout: number; coutEnCours: number }
  filters: any
  userRole?: UserRole
}

export function InterventionsClient({ interventions, entities, stats, filters, userRole }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const [search, setSearch] = useState(filters.q ?? "")
  const [view, setView] = useState<"liste" | "kanban">("liste")

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value); else params.delete(key)
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  const canEdit = userRole === "ADMIN" || userRole === "GESTIONNAIRE"

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Wrench size={20} className="text-slate-400" />
          <h1 className="page-title">Travaux & interventions</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Toggle vue */}
          <div className="flex bg-slate-100 rounded-lg p-0.5 text-xs">
            {(["liste", "kanban"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={cn("px-3 py-1.5 rounded-md transition-all capitalize",
                  view === v ? "bg-white shadow-sm font-medium text-slate-800" : "text-slate-500 hover:text-slate-700")}>
                {v}
              </button>
            ))}
          </div>
          {canEdit && (
            <Link href="/interventions/new" className="btn-gold">
              <Plus size={16} /> Nouvelle intervention
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="px-8 py-5 bg-white border-b border-slate-100 grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <div className="stat-label">À faire</div>
          <div className={`stat-value mt-1 ${stats.aFaire > 0 ? "text-slate-700" : "text-slate-400"}`}>{stats.aFaire}</div>
        </div>
        <div>
          <div className="stat-label">En cours</div>
          <div className={`stat-value mt-1 ${stats.enCours > 0 ? "text-blue-700" : "text-slate-400"}`}>{stats.enCours}</div>
        </div>
        <div>
          <div className="stat-label">Terminés</div>
          <div className="stat-value mt-1 text-emerald-700">{stats.termine}</div>
        </div>
        <div>
          <div className="stat-label">Coût en cours</div>
          <div className={`stat-value mt-1 ${stats.coutEnCours > 0 ? "text-amber-700" : "text-slate-400"}`}>
            {formatEuro(stats.coutEnCours)}
          </div>
        </div>
        <div>
          <div className="stat-label">Total dépensé</div>
          <div className="stat-value mt-1">{formatEuro(stats.totalCout)}</div>
        </div>
      </div>

      {/* Filtres */}
      <div className="px-8 py-4 bg-white border-b border-slate-100 flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); updateFilter("q", search) }} className="flex gap-2 flex-1 min-w-[200px] max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Description, prestataire..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400" />
          </div>
          <button type="submit" className="px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg">OK</button>
        </form>

        <select value={filters.entity ?? ""} onChange={(e) => updateFilter("entity", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none">
          <option value="">Toutes entités</option>
          {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>

        <select value={filters.status ?? ""} onChange={(e) => updateFilter("status", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none">
          <option value="">Tous statuts</option>
          {STATUSES.map((s) => <option key={s} value={s}>{INTERVENTION_STATUS_LABELS[s as keyof typeof INTERVENTION_STATUS_LABELS]}</option>)}
        </select>

        <select value={filters.type ?? ""} onChange={(e) => updateFilter("type", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none">
          <option value="">Tous types</option>
          {TYPES.map((t) => <option key={t} value={t}>{INTERVENTION_TYPE_LABELS[t as keyof typeof INTERVENTION_TYPE_LABELS]}</option>)}
        </select>
      </div>

      {/* Contenu */}
      <div className="p-8">
        {view === "liste" ? (
          <ListView interventions={interventions} canEdit={canEdit} />
        ) : (
          <KanbanView interventions={interventions} canEdit={canEdit} router={router} />
        )}
      </div>
    </div>
  )
}

function ListView({ interventions, canEdit }: { interventions: any[]; canEdit: boolean }) {
  if (interventions.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Wrench size={36} className="text-slate-200 mx-auto mb-3" />
        <p className="text-slate-400">Aucune intervention</p>
      </div>
    )
  }
  return (
    <div className="card overflow-hidden">
      <table className="data-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Bien</th>
            <th>Entité</th>
            <th>Type</th>
            <th>Prestataire</th>
            <th>Date</th>
            <th>Coût</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {interventions.map((i) => (
            <tr key={i.id} className="cursor-pointer" onClick={() => {}}>
              <td>
                <div className="font-medium text-slate-800">{i.description}</div>
                {i.comments && <div className="text-xs text-slate-400 truncate max-w-[200px]">{i.comments}</div>}
              </td>
              <td>
                <div className="text-sm">{i.property.address}{i.property.lot ? ` — ${i.property.lot}` : ""}</div>
                <div className="text-xs text-slate-400">{i.property.city}</div>
              </td>
              <td>
                <span className="entity-badge text-white text-xs" style={{ background: i.property.entity.color }}>
                  {i.property.entity.name.split(" ")[0]}
                </span>
              </td>
              <td className="text-slate-600 text-sm">
                {INTERVENTION_TYPE_LABELS[i.type as keyof typeof INTERVENTION_TYPE_LABELS]}
              </td>
              <td className="text-slate-600">{i.provider ?? "—"}</td>
              <td className="text-slate-500 text-sm">{formatDate(i.date)}</td>
              <td className="tabular-nums font-medium">{i.cost ? formatEuro(i.cost) : "—"}</td>
              <td>
                <span className={`status-badge ${STATUS_COLORS[i.status]}`}>
                  {INTERVENTION_STATUS_LABELS[i.status as keyof typeof INTERVENTION_STATUS_LABELS]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function KanbanView({ interventions, canEdit, router }: { interventions: any[]; canEdit: boolean; router: any }) {
  const columns = [
    { id: "A_FAIRE", label: "À faire" },
    { id: "EN_COURS", label: "En cours" },
    { id: "TERMINE", label: "Terminé" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {columns.map((col) => {
        const items = interventions.filter((i) => i.status === col.id)
        return (
          <div key={col.id}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full ${STATUS_DOT[col.id]}`} />
              <h3 className="font-semibold text-slate-700 text-sm">{col.label}</h3>
              <span className="bg-slate-100 text-slate-500 text-xs rounded-full px-2 py-0.5">{items.length}</span>
            </div>
            <div className="space-y-3">
              {items.map((i) => (
                <div key={i.id} className="card p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="font-medium text-slate-800 text-sm leading-snug">{i.description}</p>
                    <span className="entity-badge text-white text-xs flex-shrink-0" style={{ background: i.property.entity.color }}>
                      {i.property.entity.name.split(" ")[0]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                    <MapPin size={11} />
                    {i.property.address}, {i.property.city}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{INTERVENTION_TYPE_LABELS[i.type as keyof typeof INTERVENTION_TYPE_LABELS]}</span>
                    <span className="flex items-center gap-1 font-medium text-slate-600">
                      {i.cost ? formatEuro(i.cost) : "—"}
                    </span>
                  </div>
                  {i.provider && (
                    <p className="text-xs text-slate-400 mt-1">🔧 {i.provider}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">{formatDate(i.date)}</p>
                </div>
              ))}
              {items.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
                  <p className="text-xs text-slate-400">Aucune intervention</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
