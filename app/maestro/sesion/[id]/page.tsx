"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { store } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Copy, Power, PowerOff, Users, CheckCircle2, Download } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { QRCodeSVG } from "qrcode.react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { exportSesionToExcel } from "@/lib/export-utils"

export default function SesionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [sesion, setSesion] = useState<any>(null)
  const [clase, setClase] = useState<any>(null)
  const [matricula, setMatricula] = useState("")

  useEffect(() => {
    const currentUser = store.getCurrentUser()
    if (!currentUser || currentUser.rol !== "maestro") {
      router.push("/")
      return
    }

    const sesionId = params.id as string
    const foundSesion = store.getSesionById(sesionId)
    if (!foundSesion) {
      router.push("/maestro")
      return
    }

    const foundClase = store.getClaseById(foundSesion.claseId)
    if (!foundClase || foundClase.maestroId !== currentUser.id) {
      router.push("/maestro")
      return
    }

    setSesion(foundSesion)
    setClase(foundClase)
  }, [params.id, router])

  const toggleActiva = () => {
    if (!sesion) return
    store.updateSesion(sesion.id, { activa: !sesion.activa })
    toast({
      title: sesion.activa ? "Sesión cerrada" : "Sesión activada",
      description: sesion.activa
        ? "Los alumnos ya no pueden registrar asistencia"
        : "Los alumnos pueden registrar asistencia",
    })
    setSesion(store.getSesionById(sesion.id))
  }

  const copyCodigo = () => {
    if (!sesion) return
    navigator.clipboard.writeText(sesion.codigo)
    toast({
      title: "Código copiado",
      description: "El código ha sido copiado al portapapeles",
    })
  }

  const handleRegistrarManual = (e: React.FormEvent) => {
    e.preventDefault()
    if (!sesion || !clase) return

    const alumno = store.getUserByMatricula(matricula)
    if (!alumno) {
      toast({
        title: "Error",
        description: "No se encontró un alumno con esa matrícula",
        variant: "destructive",
      })
      return
    }

    if (!clase.alumnosInscritos.includes(alumno.id)) {
      toast({
        title: "Error",
        description: "El alumno no está inscrito en esta clase",
        variant: "destructive",
      })
      return
    }

    const success = store.registrarAsistencia(sesion.id, alumno.id)
    if (!success) {
      toast({
        title: "Error",
        description: "El alumno ya tiene asistencia registrada",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Asistencia registrada",
      description: `Asistencia registrada para ${alumno.nombre}`,
    })
    setMatricula("")
    setSesion(store.getSesionById(sesion.id))
  }

  const handleExport = () => {
    if (!sesion || !clase) return
    exportSesionToExcel(clase, sesion, alumnosPresentes, alumnosAusentes)
    toast({
      title: "Exportación exitosa",
      description: "El archivo CSV ha sido descargado",
    })
  }

  if (!sesion || !clase) return null

  const porcentajeAsistencia =
    clase.alumnosInscritos.length > 0
      ? Math.round((sesion.asistencias.length / clase.alumnosInscritos.length) * 100)
      : 0

  const alumnosPresentes = sesion.asistencias.map((alumnoId: string) => store.getUserById(alumnoId)).filter(Boolean)

  const alumnosAusentes = clase.alumnosInscritos
    .filter((alumnoId: string) => !sesion.asistencias.includes(alumnoId))
    .map((alumnoId: string) => store.getUserById(alumnoId))
    .filter(Boolean)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.push(`/maestro/clase/${clase.id}`)} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a {clase.nombre}
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{sesion.nombre}</h1>
              <p className="text-muted-foreground mt-1">
                {new Date(sesion.fecha).toLocaleDateString("es-MX", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant={sesion.activa ? "default" : "secondary"}>{sesion.activa ? "Activa" : "Cerrada"}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleExport} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
              <Button onClick={toggleActiva} variant={sesion.activa ? "destructive" : "default"}>
                {sesion.activa ? (
                  <>
                    <PowerOff className="h-4 w-4 mr-2" />
                    Cerrar Sesión
                  </>
                ) : (
                  <>
                    <Power className="h-4 w-4 mr-2" />
                    Activar Sesión
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Código QR de Asistencia</CardTitle>
              <CardDescription>Los alumnos pueden escanear este código para registrar su asistencia</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center p-6 bg-white rounded-lg">
                <QRCodeSVG value={sesion.codigo} size={200} level="H" includeMargin />
              </div>
              <div className="space-y-2">
                <Label>Código manual</Label>
                <div className="flex gap-2">
                  <code className="flex-1 text-2xl font-mono bg-muted px-4 py-3 rounded text-center">
                    {sesion.codigo}
                  </code>
                  <Button variant="outline" size="icon" onClick={copyCodigo}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {!sesion.activa && (
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground text-center">
                    La sesión está cerrada. Actívala para permitir el registro de asistencias.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estadísticas de Asistencia</CardTitle>
              <CardDescription>Resumen de la sesión actual</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Asistencias</span>
                  <span className="font-semibold">
                    {sesion.asistencias.length} / {clase.alumnosInscritos.length}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${porcentajeAsistencia}%` }} />
                </div>
                <div className="text-right text-2xl font-bold">{porcentajeAsistencia}%</div>
              </div>

              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                  <span className="font-semibold">Presentes: {sesion.asistencias.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span className="font-semibold">Ausentes: {alumnosAusentes.length}</span>
                </div>
              </div>

              <form onSubmit={handleRegistrarManual} className="pt-4 border-t border-border space-y-2">
                <Label htmlFor="matricula">Registrar asistencia manual</Label>
                <div className="flex gap-2">
                  <Input
                    id="matricula"
                    placeholder="Matrícula del alumno"
                    value={matricula}
                    onChange={(e) => setMatricula(e.target.value)}
                  />
                  <Button type="submit">Registrar</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Alumnos Presentes ({alumnosPresentes.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {alumnosPresentes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Aún no hay alumnos que hayan registrado asistencia
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Matrícula</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {alumnosPresentes.map((alumno: any) => (
                      <TableRow key={alumno.id}>
                        <TableCell className="font-medium">{alumno.nombre}</TableCell>
                        <TableCell>
                          <code className="text-sm">{alumno.matricula}</code>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alumnos Ausentes ({alumnosAusentes.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {alumnosAusentes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Todos los alumnos han registrado asistencia
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Matrícula</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {alumnosAusentes.map((alumno: any) => (
                      <TableRow key={alumno.id}>
                        <TableCell className="font-medium">{alumno.nombre}</TableCell>
                        <TableCell>
                          <code className="text-sm">{alumno.matricula}</code>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
