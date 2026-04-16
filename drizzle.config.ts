"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Bell, ChevronLeft, ChevronRight, Send, CheckCircle2, AlertCircle, FileText, RefreshCw } from "lucide-react"
import { formatEuro, getMonthLabel } from "@/lib/utils"

type Props = {
  notices: any[]
  missingLeases: any[]
  stats: { total: number; sent: number; pending: number; missing: number }
  month: number
  year: number
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const YEARS = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i + 1)

export function NoticesClient({ notices, missingLeases, stats, month, year }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [generatingAll, setGeneratingAll] = useState(false)

  const navigate = (m: number, y: number) => {
    startTransition(() => router.push(`/notices?month=${m}&year=${y}`))
  }

  const prevMonth = () => month === 1 ? navigate(12, year - 1) : navigate(month - 1, year)
  const nextMonth = () => month === 12 ? navigate(1, year + 1) : navigate(month + 1, year)

  const handleGenerateAll = async () => {
    setGeneratingAll(true)
    try {
      await fetch("/api/notices/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, year }),
      })
      startTransition(() => router.refresh())
    } finally {
      setGeneratingAll(false)
    }
  }

  const handleSend = async (noticeId: string, email: string) => {
    setLoadingId(noticeId)
    try {
      await fetch(`/api/notices/${noticeId}/send`, { method: "POST" })
      startTransition(() => router.refresh())
    } finally {
      setLoadingId(null)
    }
  }

  const handleSendAll = async () => {
    setLoadingId("all")
    try {
      await fetch("/api/notices/send-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, year }),
      })
      startTransition(() => router.refresh())
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Bell size={20} className="text-slate-400" />
          <h1 className="page-title">Avis d'échéance</h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Navigateur mois */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5">
            <button onClick={prevMonth} className="p-1 text-slate-400 hover:text-slate-700">
              <ChevronLeft size={16} />
            </button>
            <select value={month} onChange={(e) => navigate(parseInt(e.target.value), year)}
              className="text-sm font-medium text-slate-700 bg-transparent border-none outline-none cursor-pointer px-1">
              {MONTHS.map((m) => <option key={m} value={m}>{getMonthLabel(m)}</option>)}
            </select>
            <select value={year} onChange={(e) => navigate(month, parseInt(e.target.value))}
              className="text-sm font-medium text-slate-700 bg-transparent border-none outline-none cursor-pointer px-1">
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button onClick={nextMonth} className="p-1 text-slate-400 hover:text-slate-700">
              <ChevronRight size={16} />
            </button>
          </div>

          {stats.missing > 0 && (
            <button onClick={handleGenerateAll} disabled={generatingAll}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors disabled:opacity-50">
              <RefreshCw size={14} className={generatingAll ? "animate-spin" : ""} />
              Générer {stats.missing} avis manquant{stats.missing > 1 ? "s" : ""}
            </button>
          )}

          {stats.pending > 0 && (
            <button onClick={handleSendAll} disabled={loadingId === "all"}
              className="btn-gold disabled:opacity-50">
              <Send size={14} />
              {loadingId === "all" ? "Envoi..." : `Envoyer tout (${stats.pending})`}
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="px-8 py-4 bg-white border-b border-slate-100 flex gap-8">
        {[
          { label: "Total", value: stats.total, color: "text-slate-800" },
          { label: "Envoyés", value: stats.sent, color: "text-emerald-700" },
          { label: "À envoyer", value: stats.pending, color: "text-amber-700" },
          { label: "Non générés", value: stats.missing, color: "text-red-600" },
        ].map((s) => (
          <div key={s.label}>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-value mt-0.5 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="p-8 space-y-6">
        {/* Avis non générés */}
        {missingLeases.length > 0 && (
          <section>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-3">
              <AlertCircle size={15} /> Avis non générés ({missingLeases.length})
            </h2>
            <div className="card overflow-hidden">
              <table className="data-table">
                <thead><tr><th>Locataire</th><th>Bien</th><th>Entité</th><th>Loyer</th></tr></thead>
                <tbody>
                  {missingLeases.map((l) => (
                    <tr key={l.id} className="bg-amber-50/30">
                      <td className="font-medium">{l.tenant.firstName} {l.tenant.lastName}</td>
                      <td className="text-slate-500">{l.property.address}</td>
                      <td>
                        <span className="entity-badge text-white text-xs" style={{ background: l.property.entity.color }}>
                          {l.property.entity.name.split(" ")[0]}
                        </span>
                      </td>
                      <td className="tabular-nums font-medium">{formatEuro(l.totalMonthly)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Avis générés */}
        {notices.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-slate-600 mb-3">
              Avis générés — {getMonthLabel(month)} {year}
            </h2>
            <div className="card overflow-hidden">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Locataire</th>
                    <th>Bien</th>
                    <th>Entité</th>
                    <th>Montant</th>
                    <th>PDF</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {notices.map((n) => (
                    <tr key={n.id}>
                      <td className="font-medium">{n.lease.tenant.firstName} {n.lease.tenant.lastName}</td>
                      <td className="text-slate-500">{n.lease.property.address}</td>
                      <td>
                        <span className="entity-badge text-white text-xs" style={{ background: n.lease.property.entity.color }}>
                          {n.lease.property.entity.name.split(" ")[0]}
                        </span>
                      </td>
                      <td className="tabular-nums font-medium">{formatEuro(n.amount)}</td>
                      <td>
                        {n.pdfUrl ? (
                          <a href={n.pdfUrl} target="_blank" rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-xs">
                            <FileText size={13} /> PDF
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">À générer</span>
                        )}
                      </td>
                      <td>
                        {n.sentAt ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-700">
                            <CheckCircle2 size={13} /> Envoyé
                          </span>
                        ) : (
                          <span className="text-xs text-amber-600">À envoyer</span>
                        )}
                      </td>
                      <td>
                        {!n.sentAt && n.lease.tenant.email && (
                          <button
                            onClick={() => handleSend(n.id, n.lease.tenant.email)}
                            disabled={loadingId === n.id}
                            className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                          >
                            <Send size={12} />
                            {loadingId === n.id ? "..." : "Envoyer"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {notices.length === 0 && missingLeases.length === 0 && (
          <div className="card p-12 text-center">
            <Bell size={36} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400">Aucun bail actif pour cette période</p>
          </div>
        )}
      </div>
    </div>
  )
}
