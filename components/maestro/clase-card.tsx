"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Calendar, MoreVertical } from "lucide-react"
import { store } from "@/lib/store"
import { useRouter } from "next/navigation"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { EditClaseDialog } from "./edit-clase-dialog"

interface ClaseCardProps {
  clase: any
  onDeleted: () => void
}

export function ClaseCard({ clase, onDeleted }: ClaseCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [showEditDialog, setShowEditDialog] = useState(false)
  const sesiones = store.getSesionesByClase(clase.id)

  const handleDelete = () => {
    if (confirm("¿Estás seguro de eliminar esta clase? Se eliminarán todas las sesiones asociadas.")) {
      store.deleteClase(clase.id)
      toast({
        title: "Clase eliminada",
        description: "La clase y sus sesiones han sido eliminadas",
      })
      onDeleted()
    }
  }

  const handleViewDetails = () => {
    router.push(`/maestro/clase/${clase.id}`)
  }

  const handleEditSuccess = () => {
    setShowEditDialog(false)
    onDeleted() // Refresh the list
  }

  return (
    <>
      <Card className="hover:border-primary transition-colors cursor-pointer" onClick={handleViewDetails}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">{clase.nombre}</CardTitle>
              <CardDescription className="line-clamp-2">{clase.descripcion}</CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleViewDetails}>Ver detalles</DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowEditDialog(true)
                  }}
                >
                  Editar clase
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete()
                  }}
                  className="text-destructive"
                >
                  Eliminar clase
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="secondary">{clase.grupo}</Badge>
              <Badge variant="outline">Semestre {clase.semestre}</Badge>
            </div>
            <div className="text-sm text-muted-foreground">{clase.licenciatura}</div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{clase.alumnosInscritos.length} alumnos</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{sesiones.length} sesiones</span>
              </div>
            </div>
            <div className="pt-2">
              <div className="text-xs text-muted-foreground mb-1">Código de inscripción:</div>
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{clase.codigo}</code>
            </div>
          </div>
        </CardContent>
      </Card>

      <EditClaseDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        clase={clase}
        onSuccess={handleEditSuccess}
      />
    </>
  )
}
