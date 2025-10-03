"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, CheckCircle2, XCircle } from "lucide-react"
import { store } from "@/lib/store"
import { useRouter } from "next/navigation"

interface ClaseCardAlumnoProps {
  clase: any
}

export function ClaseCardAlumno({ clase }: ClaseCardAlumnoProps) {
  const router = useRouter()
  const currentUser = store.getCurrentUser()

  if (!currentUser) return null

  const stats = store.getEstadisticasAlumno(currentUser.id, clase.id)
  const maestro = store.getUserById(clase.maestroId)

  const handleViewDetails = () => {
    router.push(`/alumno/clase/${clase.id}`)
  }

  return (
    <Card className="hover:border-primary transition-colors cursor-pointer" onClick={handleViewDetails}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{clase.nombre}</CardTitle>
            <CardDescription className="line-clamp-2">{clase.descripcion}</CardDescription>
          </div>
          <Badge variant={stats.porcentaje >= 80 ? "default" : stats.porcentaje >= 60 ? "secondary" : "destructive"}>
            {stats.porcentaje.toFixed(0)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="secondary">{clase.grupo}</Badge>
            <Badge variant="outline">Semestre {clase.semestre}</Badge>
          </div>
          <div className="text-sm text-muted-foreground">{clase.licenciatura}</div>
          {maestro && <div className="text-sm text-muted-foreground">Maestro: {maestro.nombre}</div>}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="text-lg font-semibold">{stats.totalSesiones}</div>
              <div className="text-xs text-muted-foreground">Sesiones</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-accent mb-1">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="text-lg font-semibold">{stats.asistencias}</div>
              <div className="text-xs text-muted-foreground">Presentes</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-destructive mb-1">
                <XCircle className="h-4 w-4" />
              </div>
              <div className="text-lg font-semibold">{stats.faltas}</div>
              <div className="text-xs text-muted-foreground">Faltas</div>
            </div>
          </div>
          <Button variant="outline" className="w-full bg-transparent" onClick={handleViewDetails}>
            Ver Detalles
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
