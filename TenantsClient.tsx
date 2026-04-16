import { Sidebar } from "@/components/layout/Sidebar"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/auth-login")
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="main-content flex-1 animate-fade-in">{children}</main>
    </div>
  )
}
