"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { store } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LogOut, Plus, BookOpen, Moon, Sun, Hash } from "lucide-react"
import { InscribirClaseDialog } from "@/components/alumno/inscribir-clase-dialog"
import { ClaseCardAlumno } from "@/components/alumno/clase-card-alumno"
import { RegistrarAsistenciaDialog } from "@/components/alumno/registrar-asistencia-dialog"
import { useTheme } from "next-themes"

export default function AlumnoPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [showInscribirDialog, setShowInscribirDialog] = useState(false)
  const [showAsistenciaDialog, setShowAsistenciaDialog] = useState(false)
  const [clases, setClases] = useState<any[]>([])
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
    const currentUser = store.getCurrentUser()
    if (!currentUser || currentUser.rol !== "alumno") {
      router.push("/")
      return
    }
    loadClases()
  }, [router])

  const loadClases = () => {
    const currentUser = store.getCurrentUser()
    if (currentUser) {
      const userClases = store.getClasesByAlumno(currentUser.id)
      setClases(userClases)
    }
  }

  const handleLogout = () => {
    store.logout()
    router.push("/")
  }

  const handleClaseInscrita = () => {
    loadClases()
    setShowInscribirDialog(false)
  }

  const handleAsistenciaRegistrada = () => {
    setShowAsistenciaDialog(false)
  }

  if (!mounted) return null

  const currentUser = store.getCurrentUser()
  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Panel del Alumno</h1>
              <p className="text-sm text-muted-foreground">{currentUser.nombre}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Mis Clases</h2>
            <p className="text-muted-foreground">Gestiona tus clases y asistencias</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAsistenciaDialog(true)}>
              <Hash className="h-4 w-4 mr-2" />
              Registrar Asistencia
            </Button>
            <Button onClick={() => setShowInscribirDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Inscribir Clase
            </Button>
          </div>
        </div>

        {clases.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No estás inscrito en ninguna clase</h3>
              <p className="text-muted-foreground text-center mb-4">
                Inscríbete en una clase usando el código proporcionado por tu maestro
              </p>
              <Button onClick={() => setShowInscribirDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Inscribir Primera Clase
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {clases.map((clase) => (
              <ClaseCardAlumno key={clase.id} clase={clase} />
            ))}
          </div>
        )}
      </main>

      <InscribirClaseDialog
        open={showInscribirDialog}
        onOpenChange={setShowInscribirDialog}
        onSuccess={handleClaseInscrita}
      />

      <RegistrarAsistenciaDialog
        open={showAsistenciaDialog}
        onOpenChange={setShowAsistenciaDialog}
        onSuccess={handleAsistenciaRegistrada}
      />
    </div>
  )
}
