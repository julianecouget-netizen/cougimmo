"use client"

import { useState, useTransition } from "react"
import { useRouter, usePathname } from "next/navigation"
import { FolderOpen, Search, FileText, Download, Eye } from "lucide-react"
import { formatDate, fileSize } from "@/lib/utils"

const DOC_TYPE_LABELS: Record<string, string> = {
  BAIL: "Bail", QUITTANCE: "Quittance", AVIS_ECHEANCE: "Avis d'échéance",
  RELANCE: "Relance", DIAGNOSTIC: "Diagnostic", ETAT_DES_LIEUX: "État des lieux",
  DEVIS: "Devis", FACTURE: "Facture", COURRIER: "Courrier", PHOTO: "Photo", AUTRE: "Autre",
}

const DOC_TYPE_ICONS: Record<string, string> = {
  BAIL: "📄", QUITTANCE: "🧾", AVIS_ECHEANCE: "📬", RELANCE: "⚠️",
  DIAGNOSTIC: "🔍", ETAT_DES_LIEUX: "🏠", DEVIS: "📋", FACTURE: "💰",
  COURRIER: "✉️", PHOTO: "📷", AUTRE: "📎",
}

type Props = {
  documents: any[]
  entities: any[]
  filters: any
}

export function DocumentsClient({ documents, entities, filters }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const [search, setSearch] = useState(filters.q ?? "")

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search)
    if (value) params.set(key, value); else params.delete(key)
    startTransition(() => router.push(`${pathname}?${params.toString()}`))
  }

  // Grouper par type
  const byType = documents.reduce((acc: Record<string, any[]>, doc) => {
    if (!acc[doc.type]) acc[doc.type] = []
    acc[doc.type].push(doc)
    return acc
  }, {})

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <FolderOpen size={20} className="text-slate-400" />
          <h1 className="page-title">Documents</h1>
          <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full">
            {documents.length}
          </span>
        </div>
      </div>

      {/* Filtres */}
      <div className="px-8 py-4 bg-white border-b border-slate-100 flex flex-wrap gap-3">
        <form onSubmit={(e) => { e.preventDefault(); updateFilter("q", search) }} className="flex gap-2 flex-1 min-w-[200px] max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom du document..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400" />
          </div>
          <button type="submit" className="px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg">OK</button>
        </form>

        <select value={filters.entity ?? ""} onChange={(e) => updateFilter("entity", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none">
          <option value="">Toutes entités</option>
          {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>

        <select value={filters.type ?? ""} onChange={(e) => updateFilter("type", e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none">
          <option value="">Tous types</option>
          {Object.entries(DOC_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Contenu */}
      <div className="p-8">
        {documents.length === 0 ? (
          <div className="card p-12 text-center text-slate-400">
            <FolderOpen size={36} className="mx-auto mb-3 opacity-30" />
            <p>Aucun document trouvé</p>
          </div>
        ) : filters.type ? (
          // Vue liste simple quand filtré par type
          <div className="card overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Entité</th>
                  <th>Bien / Locataire</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <DocRow key={doc.id} doc={doc} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          // Vue groupée par type
          <div className="space-y-6">
            {Object.entries(byType).map(([type, docs]) => (
              <section key={type}>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-600 mb-3">
                  <span>{DOC_TYPE_ICONS[type]}</span>
                  {DOC_TYPE_LABELS[type]} ({docs.length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                  {docs.map((doc) => (
                    <DocCard key={doc.id} doc={doc} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function DocCard({ doc }: { doc: any }) {
  return (
    <div className="card p-4 hover:shadow-md transition-shadow group">
      <div className="text-2xl mb-2">{DOC_TYPE_ICONS[doc.type] ?? "📎"}</div>
      <p className="text-sm font-medium text-slate-800 truncate mb-1">{doc.name}</p>
      {doc.entity && (
        <span className="entity-badge text-white text-xs mb-2 inline-block" style={{ background: doc.entity.color }}>
          {doc.entity.name.split(" ")[0]}
        </span>
      )}
      {doc.property && (
        <p className="text-xs text-slate-400 truncate">{doc.property.address}</p>
      )}
      {doc.tenant && (
        <p className="text-xs text-slate-400">{doc.tenant.firstName} {doc.tenant.lastName}</p>
      )}
      <p className="text-xs text-slate-300 mt-1">{formatDate(doc.createdAt)}</p>
      <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <a href={doc.url} target="_blank" rel="noopener noreferrer"
          className="flex-1 text-center text-xs py-1 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors">
          <Eye size={12} className="inline" />
        </a>
        <a href={doc.url} download
          className="flex-1 text-center text-xs py-1 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors">
          <Download size={12} className="inline" />
        </a>
      </div>
    </div>
  )
}

function DocRow({ doc }: { doc: any }) {
  return (
    <tr>
      <td>
        <div className="flex items-center gap-2">
          <span>{DOC_TYPE_ICONS[doc.type] ?? "📎"}</span>
          <span className="font-medium">{doc.name}</span>
        </div>
      </td>
      <td>
        {doc.entity && (
          <span className="entity-badge text-white text-xs" style={{ background: doc.entity.color }}>
            {doc.entity.name.split(" ")[0]}
          </span>
        )}
      </td>
      <td className="text-slate-500 text-sm">
        {doc.property?.address ?? doc.tenant ? `${doc.tenant?.firstName} ${doc.tenant?.lastName}` : "—"}
      </td>
      <td className="text-slate-400 text-sm">{formatDate(doc.createdAt)}</td>
      <td>
        <div className="flex gap-2">
          <a href={doc.url} target="_blank" rel="noopener noreferrer"
            className="text-xs px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50">
            Voir
          </a>
          <a href={doc.url} download className="text-xs px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50">
            Télécharger
          </a>
        </div>
      </td>
    </tr>
  )
}
