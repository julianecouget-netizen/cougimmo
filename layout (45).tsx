"use client"

import { useState } from "react"
import Link from "next/link"
import { Building, Plus, Edit, Home, TrendingUp, CheckCircle2 } from "lucide-react"
import { ENTITY_TYPE_LABELS } from "@/types"
import { formatEuro } from "@/lib/utils"

const ENTITY_COLORS_PRESETS = [
  "#4f86c6", "#b8962e", "#5b9e78", "#8b63c0", "#c06060", "#4ba3a3", "#c07040", "#6060c0"
]

export function EntitiesClient({ entities }: { entities: any[] }) {
  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Building size={20} className="text-slate-400" />
          <h1 className="page-title">Entités propriétaires</h1>
        </div>
        <Link href="/entities/new" className="btn-gold">
          <Plus size={16} /> Nouvelle entité
        </Link>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {entities.map((e) => (
            <EntityCard key={e.id} entity={e} />
          ))}
        </div>

        {entities.length === 0 && (
          <div className="text-center py-16">
            <Building size={36} className="text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">Aucune entité créée</p>
            <Link href="/entities/new" className="btn-gold mx-auto">
              <Plus size={15} /> Créer la première entité
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function EntityCard({ entity: e }: { entity: any }) {
  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
            style={{ background: e.color }}>
            {e.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{e.name}</h3>
            <p className="text-xs text-slate-500">{ENTITY_TYPE_LABELS[e.type as keyof typeof ENTITY_TYPE_LABELS]}</p>
          </div>
        </div>
        <Link href={`/entities/${e.id}/edit`}
          className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 hover:bg-slate-100 rounded-lg">
          <Edit size={15} />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 bg-slate-50 rounded-lg">
          <div className="text-lg font-bold text-slate-800">{e._count.properties}</div>
          <div className="text-xs text-slate-500 mt-0.5">Biens</div>
        </div>
        <div className="text-center p-3 bg-emerald-50 rounded-lg">
          <div className="text-lg font-bold text-emerald-700">{e.occupes}</div>
          <div className="text-xs text-emerald-600 mt-0.5">Occupés</div>
        </div>
        <div className="text-center p-3 bg-amber-50 rounded-lg">
          <div className="text-lg font-bold text-amber-700">{e.vacants}</div>
          <div className="text-xs text-amber-600 mt-0.5">Vacants</div>
        </div>
      </div>

      {/* Loyer total */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <TrendingUp size={14} />
          Loyers mensuels
        </div>
        <div className="font-bold text-slate-800 tabular-nums">{formatEuro(e.totalLoyer)}</div>
      </div>

      {/* Infos */}
      {(e.siret || e.email) && (
        <div className="mt-3 pt-3 border-t border-slate-50 space-y-1">
          {e.siret && <p className="text-xs text-slate-400">SIRET : {e.siret}</p>}
          {e.email && <p className="text-xs text-slate-400">{e.email}</p>}
        </div>
      )}

      <Link href={`/properties?entity=${e.id}`}
        className="mt-4 text-xs text-amber-700 hover:text-amber-600 flex items-center gap-1">
        Voir les biens →
      </Link>
    </div>
  )
}
