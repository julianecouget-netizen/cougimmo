"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Wrench, ArrowLeft } from "lucide-react"
import Link from "next/link"
import {
  FormField, FormInput, FormSelect, FormTextarea,
  FormSection, FormActions
} from "@/components/shared/FormComponents"
import { INTERVENTION_TYPE_LABELS } from "@/types"

export function NewInterventionForm({
  properties,
  defaultPropertyId,
}: {
  properties: any[]
  defaultPropertyId?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    propertyId: defaultPropertyId ?? (properties[0]?.id ?? ""),
    date: new Date().toISOString().slice(0, 10),
    description: "",
    type: "AUTRE",
    provider: "",
    cost: "",
    status: "A_FAIRE",
    comments: "",
  })

  const set = (k: string) => (e: React.ChangeEvent<any>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const payload = {
        ...form,
        cost: form.cost ? parseFloat(form.cost) : undefined,
      }
      const res = await fetch("/api/interventions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error?.message ?? "Erreur lors de la création")
        return
      }
      router.push(`/properties/${form.propertyId}`)
      router.refresh()
    } catch {
      setError("Erreur réseau")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Link href="/interventions" className="text-slate-400 hover:text-slate-700 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <Wrench size={20} className="text-slate-400" />
          <h1 className="page-title">Nouvelle intervention / travaux</h1>
        </div>
      </div>

      <div className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="card p-8 space-y-8">

          <FormSection title="Bien concerné">
            <div className="md:col-span-2">
              <FormField label="Bien immobilier" required>
                <FormSelect value={form.propertyId} onChange={set("propertyId")} required>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.address}, {p.city} · {p.entity.name}
                    </option>
                  ))}
                </FormSelect>
              </FormField>
            </div>
          </FormSection>

          <FormSection title="Détail de l'intervention">
            <div className="md:col-span-2">
              <FormField label="Description" required>
                <FormInput
                  value={form.description} onChange={set("description")}
                  required placeholder="Ex : Remplacement chauffe-eau 200L" />
              </FormField>
            </div>
            <FormField label="Type de travaux" required>
              <FormSelect value={form.type} onChange={set("type")}>
                {Object.entries(INTERVENTION_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </FormSelect>
            </FormField>
            <FormField label="Statut">
              <FormSelect value={form.status} onChange={set("status")}>
                <option value="A_FAIRE">À faire</option>
                <option value="EN_COURS">En cours</option>
                <option value="TERMINE">Terminé</option>
              </FormSelect>
            </FormField>
            <FormField label="Date">
              <FormInput type="date" value={form.date} onChange={set("date")} />
            </FormField>
            <FormField label="Prestataire / Artisan">
              <FormInput value={form.provider} onChange={set("provider")} placeholder="Plombier Dupont" />
            </FormField>
            <FormField label="Coût estimé / réel (€)">
              <FormInput
                type="number" min="0" step="0.01"
                value={form.cost} onChange={set("cost")}
                placeholder="450" />
            </FormField>
          </FormSection>

          <FormSection title="Commentaires">
            <div className="md:col-span-2">
              <FormField label="Commentaires / observations">
                <FormTextarea
                  value={form.comments} onChange={set("comments")} rows={4}
                  placeholder="Détails sur l'intervention, notes pour le prestataire..." />
              </FormField>
            </div>
          </FormSection>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>
          )}

          <FormActions backHref="/interventions" submitLabel="Enregistrer l'intervention" loading={loading} />
        </form>
      </div>
    </div>
  )
}
