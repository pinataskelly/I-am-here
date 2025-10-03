"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { store } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Plus, Users, Calendar } from "lucide-react"
import { CreateSesionDialog } from "@/components/maestro/create-sesion-dialog"
import { SesionCard } from "@/components/maestro/sesion-card"
import { AlumnosTable } from "@/components/maestro/alumnos-table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export default function ClaseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [clase, setClase] = useState<any>(null)
  const [sesiones, setSesiones] = useState<any[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  useEffect(() => {
    const currentUser = store.getCurrentUser()
    if (!currentUser || currentUser.rol !== "maestro") {
      router.push("/")
      return
    }

    const claseId = params.id as string
    const foundClase = store.getClaseById(claseId)
    if (!foundClase || foundClase.maestroId !== currentUser.id) {
      router.push("/maestro")
      return
    }

    setClase(foundClase)
    loadSesiones(claseId)
  }, [params.id, router])

  const loadSesiones = (claseId: string) => {
    const claseSesiones = store.getSesionesByClase(claseId)
    setSesiones(claseSesiones)
  }

  const handleSesionCreated = () => {
    if (clase) {
      loadSesiones(clase.id)
    }
    setShowCreateDialog(false)
  }

  const handleSesionUpdated = () => {
    if (clase) {
      loadSesiones(clase.id)
    }
  }

  if (!clase) return null

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.push("/maestro")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Mis Clases
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{clase.nombre}</h1>
              <p className="text-muted-foreground mt-1">{clase.descripcion}</p>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant="secondary">{clase.grupo}</Badge>
                <Badge variant="outline">Semestre {clase.semestre}</Badge>
                <Badge variant="outline">{clase.licenciatura}</Badge>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground mb-1">Código de inscripción</div>
              <code className="text-lg font-mono bg-muted px-3 py-2 rounded">{clase.codigo}</code>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="sesiones" className="space-y-6">
          <TabsList>
            <TabsTrigger value="sesiones">
              <Calendar className="h-4 w-4 mr-2" />
              Sesiones
            </TabsTrigger>
            <TabsTrigger value="alumnos">
              <Users className="h-4 w-4 mr-2" />
              Alumnos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sesiones" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Sesiones</h2>
                <p className="text-muted-foreground">Gestiona las sesiones de clase</p>
              </div>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Sesión
              </Button>
            </div>

            {sesiones.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No hay sesiones aún</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Crea tu primera sesión para comenzar a registrar asistencias
                  </p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Primera Sesión
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sesiones.map((sesion) => (
                  <SesionCard key={sesion.id} sesion={sesion} clase={clase} onUpdated={handleSesionUpdated} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="alumnos">
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold">Alumnos Inscritos</h2>
                <p className="text-muted-foreground">Lista de alumnos en esta clase</p>
              </div>
              <AlumnosTable clase={clase} sesiones={sesiones} />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <CreateSesionDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        claseId={clase.id}
        onSuccess={handleSesionCreated}
      />
    </div>
  )
}
