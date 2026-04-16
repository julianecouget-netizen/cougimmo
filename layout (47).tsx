"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Building, ArrowLeft } from "lucide-react"
import Link from "next/link"
import {
  FormField, FormInput, FormSelect, FormTextarea,
  FormSection, FormActions
} from "@/components/shared/FormComponents"
import { ENTITY_TYPE_LABELS, ENTITY_COLORS } from "@/lib/utils"

const COLORS = [
  "#4f86c6", "#b8962e", "#5b9e78", "#8b63c0",
  "#c06060", "#4ba3a3", "#c07040", "#6060c0"
]

export default function NewEntityPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    name: "",
    type: "PERSONNE_PHYSIQUE",
    color: COLORS[0],
    siret: "",
    address: "",
    city: "",
    postalCode: "",
    email: "",
    phone: "",
    description: "",
  })

  const set = (k: string) => (e: React.ChangeEvent<any>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/entities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error?.message ?? "Erreur lors de la création")
        return
      }
      router.push("/entities")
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
          <Link href="/entities" className="text-slate-400 hover:text-slate-700 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <Building size={20} className="text-slate-400" />
          <h1 className="page-title">Nouvelle entité propriétaire</h1>
        </div>
      </div>

      <div className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="card p-8 space-y-8">

          <FormSection title="Identité">
            <div className="md:col-span-2">
              <FormField label="Nom de l'entité" required>
                <FormInput value={form.name} onChange={set("name")} required placeholder="Ex : SCI JSCI Invest" />
              </FormField>
            </div>

            <FormField label="Type juridique" required>
              <FormSelect value={form.type} onChange={set("type")}>
                {Object.entries(ENTITY_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </FormSelect>
            </FormField>

            <FormField label="SIRET">
              <FormInput value={form.siret} onChange={set("siret")} placeholder="12345678900001" maxLength={14} />
            </FormField>

            <div className="md:col-span-2">
              <FormField label="Couleur d'identification">
                <div className="flex gap-2 mt-1 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c} type="button"
                      onClick={() => setForm((f) => ({ ...f, color: c }))}
                      className="w-8 h-8 rounded-full border-2 transition-all"
                      style={{
                        background: c,
                        borderColor: form.color === c ? "#1a2035" : "transparent",
                        transform: form.color === c ? "scale(1.2)" : "scale(1)",
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={form.color}
                    onChange={set("color")}
                    className="w-8 h-8 rounded-full border border-slate-200 cursor-pointer"
                    title="Couleur personnalisée"
                  />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full" style={{ background: form.color }} />
                  <span className="text-sm text-slate-500">Aperçu du badge entité</span>
                  <span className="entity-badge text-white text-xs" style={{ background: form.color }}>
                    {form.name || "Entité"}
                  </span>
                </div>
              </FormField>
            </div>
          </FormSection>

          <FormSection title="Coordonnées">
            <FormField label="Email">
              <FormInput type="email" value={form.email} onChange={set("email")} placeholder="contact@entite.fr" />
            </FormField>
            <FormField label="Téléphone">
              <FormInput value={form.phone} onChange={set("phone")} placeholder="06 00 00 00 00" />
            </FormField>
            <div className="md:col-span-2">
              <FormField label="Adresse">
                <FormInput value={form.address} onChange={set("address")} placeholder="12 rue de la Paix" />
              </FormField>
            </div>
            <FormField label="Ville">
              <FormInput value={form.city} onChange={set("city")} placeholder="Paris" />
            </FormField>
            <FormField label="Code postal">
              <FormInput value={form.postalCode} onChange={set("postalCode")} placeholder="75001" maxLength={5} />
            </FormField>
          </FormSection>

          <FormSection title="Notes">
            <div className="md:col-span-2">
              <FormField label="Description / notes internes">
                <FormTextarea value={form.description} onChange={set("description")} placeholder="Informations complémentaires..." />
              </FormField>
            </div>
          </FormSection>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <FormActions backHref="/entities" submitLabel="Créer l'entité" loading={loading} />
        </form>
      </div>
    </div>
  )
}
