"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { store } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Calendar, CheckCircle2, XCircle, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RegistrarAsistenciaDialog } from "@/components/alumno/registrar-asistencia-dialog"

export default function AlumnoClaseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [clase, setClase] = useState<any>(null)
  const [sesiones, setSesiones] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [showRegistrarDialog, setShowRegistrarDialog] = useState(false)
  const [selectedSesion, setSelectedSesion] = useState<any>(null)

  useEffect(() => {
    const currentUser = store.getCurrentUser()
    if (!currentUser || currentUser.rol !== "alumno") {
      router.push("/")
      return
    }

    const claseId = params.id as string
    const foundClase = store.getClaseById(claseId)
    if (!foundClase || !foundClase.alumnosInscritos.includes(currentUser.id)) {
      router.push("/alumno")
      return
    }

    setClase(foundClase)
    loadData(claseId, currentUser.id)
  }, [params.id, router])

  const loadData = (claseId: string, alumnoId: string) => {
    const claseSesiones = store.getSesionesByClase(claseId)
    setSesiones(claseSesiones)
    const estadisticas = store.getEstadisticasAlumno(alumnoId, claseId)
    setStats(estadisticas)
  }

  const handleRegistrarAsistencia = (sesion: any) => {
    setSelectedSesion(sesion)
    setShowRegistrarDialog(true)
  }

  const handleAsistenciaSuccess = () => {
    if (clase) {
      const currentUser = store.getCurrentUser()
      if (currentUser) {
        loadData(clase.id, currentUser.id)
      }
    }
    setShowRegistrarDialog(false)
  }

  if (!clase || !stats) return null

  const currentUser = store.getCurrentUser()
  if (!currentUser) return null

  const maestro = store.getUserById(clase.maestroId)
  const acredita = stats.porcentaje >= 80

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.push("/alumno")} className="mb-4">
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
              {maestro && <p className="text-sm text-muted-foreground mt-2">Maestro: {maestro.nombre}</p>}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-4">Mis Estadísticas</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Sesiones</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalSesiones}</div>
                <p className="text-xs text-muted-foreground">Sesiones registradas</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Asistencias</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.asistencias}</div>
                <p className="text-xs text-muted-foreground">{stats.faltas} faltas</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Porcentaje</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.porcentaje.toFixed(1)}%</div>
                <Progress value={stats.porcentaje} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  {acredita ? "✓ Clase acreditada" : "✗ Requiere 80% para acreditar"}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Historial de Sesiones</h2>
          <Card>
            <CardContent className="p-0">
              {sesiones.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No hay sesiones aún</h3>
                  <p className="text-muted-foreground text-center">
                    El maestro aún no ha creado sesiones para esta clase
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sesión</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-center">Asistencia</TableHead>
                      <TableHead className="text-center">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sesiones.map((sesion) => {
                      const asistio = sesion.asistencias.includes(currentUser.id)
                      return (
                        <TableRow key={sesion.id}>
                          <TableCell className="font-medium">{sesion.nombre}</TableCell>
                          <TableCell>
                            {new Date(sesion.fecha).toLocaleDateString("es-MX", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge variant={sesion.activa ? "default" : "secondary"}>
                              {sesion.activa ? "Activa" : "Cerrada"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            {asistio ? (
                              <CheckCircle2 className="h-5 w-5 text-accent inline-block" />
                            ) : (
                              <XCircle className="h-5 w-5 text-destructive inline-block" />
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {sesion.activa && !asistio && (
                              <Button size="sm" onClick={() => handleRegistrarAsistencia(sesion)}>
                                Registrar Asistencia
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {selectedSesion && (
        <RegistrarAsistenciaDialog
          open={showRegistrarDialog}
          onOpenChange={setShowRegistrarDialog}
          sesion={selectedSesion}
          onSuccess={handleAsistenciaSuccess}
        />
      )}
    </div>
  )
}
