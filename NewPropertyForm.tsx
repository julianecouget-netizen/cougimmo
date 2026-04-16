"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Lock, Mail, Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (res?.error) {
      setError("Email ou mot de passe incorrect.")
    } else {
      router.push("/dashboard")
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12"
        style={{ background: "var(--navy)" }}>
        <div>
          <div className="sidebar-logo text-3xl">Coug<span>Immo</span></div>
          <p className="text-slate-400 text-sm mt-2">Gestion de patrimoine immobilier</p>
        </div>
        <div className="space-y-6">
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-slate-300 text-sm leading-relaxed italic">
              "Trois entités, un seul outil. Gérez votre patrimoine avec clarté et précision."
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {[
              { name: "Père — Nom propre", color: "#4f86c6" },
              { name: "SC Immobilier", color: "#b8962e" },
              { name: "SCI JSCI Invest", color: "#5b9e78" },
            ].map((e) => (
              <span key={e.name} className="entity-badge text-white text-xs"
                style={{ background: e.color }}>
                {e.name}
              </span>
            ))}
          </div>
        </div>
        <p className="text-slate-600 text-xs">© 2024 CougImmo. Tous droits réservés.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <div className="sidebar-logo text-2xl" style={{ fontFamily: "var(--font-display)" }}>
              Coug<span className="text-amber-600">Immo</span>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-slate-900 mb-1" style={{ fontFamily: "var(--font-display)" }}>
            Connexion
          </h2>
          <p className="text-slate-500 text-sm mb-8">Accédez à votre espace de gestion</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Adresse email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 transition-colors bg-white"
                  placeholder="vous@exemple.fr"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 transition-colors bg-white"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-gold w-full justify-center py-2.5 mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
