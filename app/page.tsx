"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { store } from "@/lib/store"
import { useRouter } from "next/navigation"
import { GraduationCap } from "lucide-react"

export default function HomePage() {
  const [showLogin, setShowLogin] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Si ya hay un usuario logueado, redirigir al dashboard
    const currentUser = store.getCurrentUser()
    if (currentUser) {
      router.push(currentUser.rol === "maestro" ? "/maestro" : "/alumno")
    }
  }, [router])

  const handleAuthSuccess = () => {
    const currentUser = store.getCurrentUser()
    if (currentUser) {
      router.push(currentUser.rol === "maestro" ? "/maestro" : "/alumno")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-primary rounded-lg">
              <GraduationCap className="h-10 w-10 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-balance">Sistema de Asistencias</h1>
          <p className="text-muted-foreground text-pretty">Gestiona y registra asistencias de forma sencilla</p>
        </div>
        {showLogin ? (
          <LoginForm onSuccess={handleAuthSuccess} onSwitchToRegister={() => setShowLogin(false)} />
        ) : (
          <RegisterForm onSuccess={handleAuthSuccess} onSwitchToLogin={() => setShowLogin(true)} />
        )}
      </div>
    </div>
  )
}
