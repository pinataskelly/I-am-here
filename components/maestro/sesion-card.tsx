"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Users, QrCode, Power, PowerOff } from "lucide-react"
import { store } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

interface SesionCardProps {
  sesion: any
  clase: any
  onUpdated: () => void
}

export function SesionCard({ sesion, clase, onUpdated }: SesionCardProps) {
  const { toast } = useToast()
  const router = useRouter()

  const toggleActiva = () => {
    store.updateSesion(sesion.id, { activa: !sesion.activa })
    toast({
      title: sesion.activa ? "Sesión cerrada" : "Sesión activada",
      description: sesion.activa
        ? "Los alumnos ya no pueden registrar asistencia"
        : "Los alumnos pueden registrar asistencia",
    })
    onUpdated()
  }

  const porcentajeAsistencia =
    clase.alumnosInscritos.length > 0
      ? Math.round((sesion.asistencias.length / clase.alumnosInscritos.length) * 100)
      : 0

  const handleViewDetails = () => {
    router.push(`/maestro/sesion/${sesion.id}`)
  }

  return (
    <Card className="hover:border-primary transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{sesion.nombre}</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {new Date(sesion.fecha).toLocaleDateString("es-MX", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
          <Badge variant={sesion.activa ? "default" : "secondary"}>{sesion.activa ? "Activa" : "Cerrada"}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>
              {sesion.asistencias.length} / {clase.alumnosInscritos.length} presentes
            </span>
          </div>
          <span className="font-semibold">{porcentajeAsistencia}%</span>
        </div>

        <div className="pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground mb-1">Código de asistencia:</div>
          <code className="text-sm font-mono bg-muted px-2 py-1 rounded block">{sesion.codigo}</code>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={toggleActiva} className="flex-1 bg-transparent">
            {sesion.activa ? (
              <>
                <PowerOff className="h-4 w-4 mr-1" />
                Cerrar
              </>
            ) : (
              <>
                <Power className="h-4 w-4 mr-1" />
                Activar
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={handleViewDetails} className="flex-1 bg-transparent">
            <QrCode className="h-4 w-4 mr-1" />
            Ver QR
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
