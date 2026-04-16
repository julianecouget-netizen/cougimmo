"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Home, ArrowLeft } from "lucide-react"
import Link from "next/link"
import {
  FormField, FormInput, FormSelect, FormTextarea,
  FormSection, FormActions
} from "@/components/shared/FormComponents"

const PROPERTY_TYPES = [
  { value: "APPARTEMENT", label: "Appartement" },
  { value: "MAISON", label: "Maison" },
  { value: "LOCAL_COMMERCIAL", label: "Local commercial" },
  { value: "BUREAU", label: "Bureau" },
  { value: "PARKING", label: "Parking" },
  { value: "GARAGE", label: "Garage" },
  { value: "TERRAIN", label: "Terrain" },
  { value: "AUTRE", label: "Autre" },
]

const BAIL_TYPES = [
  { value: "NU", label: "Bail nu" },
  { value: "MEUBLE", label: "Bail meublé" },
  { value: "COMMERCIAL", label: "Bail commercial" },
]

export function NewPropertyForm({
  entities,
  defaultEntityId,
}: {
  entities: any[]
  defaultEntityId?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    entityId: defaultEntityId ?? (entities[0]?.id ?? ""),
    address: "",
    city: "",
    postalCode: "",
    lot: "",
    floor: "",
    propertyType: "APPARTEMENT",
    bailType: "NU",
    status: "VACANT",
    surface: "",
    description: "",
  })

  const set = (k: string) => (e: React.ChangeEvent<any>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const payload = { ...form, surface: form.surface ? parseFloat(form.surface) : undefined }
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error?.message ?? "Erreur lors de la création")
        return
      }
      const created = await res.json()
      router.push(`/properties/${created.id}`)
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
          <Link href="/properties" className="text-slate-400 hover:text-slate-700 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <Home size={20} className="text-slate-400" />
          <h1 className="page-title">Nouveau bien</h1>
        </div>
      </div>

      <div className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="card p-8 space-y-8">

          <FormSection title="Localisation">
            <div className="md:col-span-2">
              <FormField label="Adresse" required>
                <FormInput value={form.address} onChange={set("address")} required placeholder="12 rue de la Paix" />
              </FormField>
            </div>
            <FormField label="Ville" required>
              <FormInput value={form.city} onChange={set("city")} required placeholder="Paris" />
            </FormField>
            <FormField label="Code postal" required>
              <FormInput value={form.postalCode} onChange={set("postalCode")} required placeholder="75001" maxLength={5} />
            </FormField>
            <FormField label="Lot / Référence">
              <FormInput value={form.lot} onChange={set("lot")} placeholder="Lot A3" />
            </FormField>
            <FormField label="Étage">
              <FormInput value={form.floor} onChange={set("floor")} placeholder="2ème étage" />
            </FormField>
          </FormSection>

          <FormSection title="Caractéristiques">
            <FormField label="Entité propriétaire" required>
              <FormSelect value={form.entityId} onChange={set("entityId")} required>
                {entities.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </FormSelect>
            </FormField>
            <FormField label="Type de bien" required>
              <FormSelect value={form.propertyType} onChange={set("propertyType")}>
                {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </FormSelect>
            </FormField>
            <FormField label="Type de bail" required>
              <FormSelect value={form.bailType} onChange={set("bailType")}>
                {BAIL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </FormSelect>
            </FormField>
            <FormField label="Statut initial">
              <FormSelect value={form.status} onChange={set("status")}>
                <option value="VACANT">Vacant</option>
                <option value="OCCUPE">Occupé</option>
                <option value="TRAVAUX">Travaux</option>
              </FormSelect>
            </FormField>
            <FormField label="Surface (m²)">
              <FormInput type="number" min="0" step="0.5" value={form.surface} onChange={set("surface")} placeholder="65" />
            </FormField>
          </FormSection>

          <FormSection title="Notes">
            <div className="md:col-span-2">
              <FormField label="Description / notes">
                <FormTextarea value={form.description} onChange={set("description")} placeholder="Informations complémentaires, travaux à prévoir..." />
              </FormField>
            </div>
          </FormSection>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{error}</div>
          )}

          <FormActions backHref="/properties" submitLabel="Créer le bien" loading={loading} />
        </form>
      </div>
    </div>
  )
}
