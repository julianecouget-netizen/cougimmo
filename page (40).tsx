"use client"

import { formatEuro, formatDate, getMonthLabel } from "@/lib/utils"
import {
  Home, Users, CreditCard, AlertTriangle,
  Receipt, Wrench, TrendingUp, Building2,
  CheckCircle2, Clock, XCircle, ArrowRight
} from "lucide-react"
import Link from "next/link"
import { PAYMENT_STATUS_COLORS, PAYMENT_STATUS_LABELS } from "@/types"

type Props = {
  data: {
    stats: {
      totalProperties: number
      vacantProperties: number
      preavisProperties: number
      activeLeases: number
      totalLoyers: number
      loyersRecus: number
      impayes: number
      pendingReceipts: number
      activeInterventions: number
      month: number
      year: number
    }
    monthPayments: any[]
    impayes: any[]
    upcomingRevisions: any[]
    entities: any[]
  }
  user: any
}

export function DashboardClient({ data, user }: Props) {
  const { stats, monthPayments, impayes, upcomingRevisions, entities } = data
  const tauxEncaissement = stats.totalLoyers > 0 ? Math.round((stats.loyersRecus / stats.totalLoyers) * 100) : 0

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title text-2xl">Tableau de bord</h1>
          <p className="text-sm text-slate-500 mt-1">
            {getMonthLabel(stats.month)} {stats.year} — Bonjour {user?.name?.split(" ")[0] ?? ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {entities.map((e: any) => (
            <span
              key={e.id}
              className="entity-badge text-white text-xs"
              style={{ background: e.color }}
            >
              {e.name}
            </span>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<CreditCard size={18} className="text-emerald-600" />}
          label="Loyers du mois"
          value={formatEuro(stats.totalLoyers)}
          sub={`${tauxEncaissement}% encaissé`}
          subColor={tauxEncaissement >= 90 ? "text-emerald-600" : tauxEncaissement >= 60 ? "text-amber-600" : "text-red-600"}
          bg="bg-emerald-50"
        />
        <KpiCard
          icon={<Receipt size={18} className="text-blue-600" />}
          label="Reçus ce mois"
          value={formatEuro(stats.loyersRecus)}
          sub={`${monthPayments.filter((p: any) => p.status === "RECU").length} paiements`}
          bg="bg-blue-50"
        />
        <KpiCard
          icon={<AlertTriangle size={18} className="text-red-600" />}
          label="Impayés"
          value={String(stats.impayes)}
          sub={impayes.length > 0 ? "Relances à envoyer" : "Aucun impayé"}
          subColor={stats.impayes > 0 ? "text-red-600" : "text-emerald-600"}
          bg="bg-red-50"
          href="/reminders"
        />
        <KpiCard
          icon={<Receipt size={18} className="text-amber-600" />}
          label="Quittances à valider"
          value={String(stats.pendingReceipts)}
          sub="En attente de validation"
          bg="bg-amber-50"
          href="/receipts"
        />
      </div>

      {/* Deuxième ligne KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Home size={18} className="text-slate-600" />}
          label="Biens gérés"
          value={String(stats.totalProperties)}
          sub={`${stats.vacantProperties} vacant${stats.vacantProperties > 1 ? "s" : ""}`}
          bg="bg-slate-50"
          href="/properties"
        />
        <KpiCard
          icon={<Users size={18} className="text-indigo-600" />}
          label="Baux actifs"
          value={String(stats.activeLeases)}
          sub={`${stats.preavisProperties} préavis`}
          bg="bg-indigo-50"
          href="/leases"
        />
        <KpiCard
          icon={<Wrench size={18} className="text-orange-600" />}
          label="Travaux en cours"
          value={String(stats.activeInterventions)}
          sub="Interventions actives"
          bg="bg-orange-50"
          href="/interventions"
        />
        <KpiCard
          icon={<TrendingUp size={18} className="text-purple-600" />}
          label="Révisions à venir"
          value={String(upcomingRevisions.length)}
          sub="Dans les 60 jours"
          bg="bg-purple-50"
          href="/revisions"
        />
      </div>

      {/* Tables section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Paiements du mois */}
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Paiements — {getMonthLabel(stats.month)}</h2>
            <Link href="/payments" className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1">
              Voir tout <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Locataire</th>
                  <th>Bien</th>
                  <th>Entité</th>
                  <th>Loyer</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {monthPayments.slice(0, 10).map((p: any) => (
                  <tr key={p.id}>
                    <td className="font-medium">
                      {p.lease.tenant.firstName} {p.lease.tenant.lastName}
                    </td>
                    <td className="text-slate-500 max-w-[180px] truncate">
                      {p.lease.property.address}, {p.lease.property.city}
                    </td>
                    <td>
                      <span className="entity-badge text-white text-xs"
                        style={{ background: p.lease.property.entity.color }}>
                        {p.lease.property.entity.name}
                      </span>
                    </td>
                    <td className="font-medium tabular-nums">{formatEuro(p.expectedAmount)}</td>
                    <td>
                      <span className={`status-badge ${PAYMENT_STATUS_COLORS[p.status as keyof typeof PAYMENT_STATUS_COLORS]}`}>
                        {PAYMENT_STATUS_LABELS[p.status as keyof typeof PAYMENT_STATUS_LABELS]}
                      </span>
                    </td>
                    <td>
                      {p.status === "EN_ATTENTE" && (
                        <Link href={`/payments/${p.id}`}
                          className="text-xs px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors">
                          Valider
                        </Link>
                      )}
                      {p.status === "RECU" && !p.receipt?.validatedAt && (
                        <Link href={`/receipts?payment=${p.id}`}
                          className="text-xs px-2.5 py-1 rounded-md border border-amber-200 text-amber-700 hover:bg-amber-50 transition-colors">
                          Quittance
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
                {monthPayments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Aucun paiement ce mois
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Colonne droite */}
        <div className="space-y-4">
          {/* Entités */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Building2 size={15} /> Entités
            </h3>
            <div className="space-y-3">
              {entities.map((e: any) => (
                <div key={e.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: e.color }} />
                    <span className="text-sm text-slate-700">{e.name}</span>
                  </div>
                  <span className="text-xs text-slate-500">{e._count.properties} bien{e._count.properties > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Révisions à venir */}
          {upcomingRevisions.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <TrendingUp size={15} /> Révisions à venir
              </h3>
              <div className="space-y-3">
                {upcomingRevisions.map((l: any) => (
                  <div key={l.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {l.tenant.firstName} {l.tenant.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{l.property.address}</p>
                    </div>
                    <span className="text-xs text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {formatDate(l.anniversaryDate)}
                    </span>
                  </div>
                ))}
              </div>
              <Link href="/revisions" className="mt-3 text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1">
                Gérer les révisions <ArrowRight size={12} />
              </Link>
            </div>
          )}

          {/* Logements vacants */}
          {stats.vacantProperties > 0 && (
            <div className="card p-5 border-amber-100 bg-amber-50/50">
              <div className="flex items-center gap-2 mb-2">
                <Home size={15} className="text-amber-600" />
                <h3 className="font-semibold text-amber-800">Logements vacants</h3>
              </div>
              <p className="text-2xl font-bold text-amber-800">{stats.vacantProperties}</p>
              <Link href="/properties?status=VACANT" className="mt-2 text-xs text-amber-700 flex items-center gap-1">
                Voir les vacants <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── KPI Card ────────────────────────────────────────────────────────────────

function KpiCard({
  icon, label, value, sub, subColor = "text-slate-500", bg = "bg-slate-50", href
}: {
  icon: React.ReactNode
  label: string
  value: string
  sub?: string
  subColor?: string
  bg?: string
  href?: string
}) {
  const content = (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>{icon}</div>
      <div className="stat-value mb-0.5">{value}</div>
      <div className="stat-label mt-1">{label}</div>
      {sub && <p className={`text-xs mt-1 ${subColor}`}>{sub}</p>}
    </div>
  )
  if (href) return <Link href={href}>{content}</Link>
  return content
}
