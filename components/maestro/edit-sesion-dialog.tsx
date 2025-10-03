"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { store } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { Calendar } from "lucide-react"

interface EditSesionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sesion: any
  onSuccess: () => void
}

export function EditSesionDialog({ open, onOpenChange, sesion, onSuccess }: EditSesionDialogProps) {
  const { toast } = useToast()
  const [nombre, setNombre] = useState(sesion.nombre)
  const [fecha, setFecha] = useState(new Date(sesion.fecha).toISOString().split("T")[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updated = store.updateSesion(sesion.id, {
      nombre,
      fecha: new Date(fecha),
    })

    if (updated) {
      toast({
        title: "Sesión actualizada",
        description: `${nombre} ha sido actualizada correctamente`,
      })
      onSuccess()
      onOpenChange(false)
    } else {
      toast({
        title: "Error",
        description: "No se pudo actualizar la sesión",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Editar Sesión
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de la Sesión</Label>
            <Input
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Clase 1, Examen Parcial"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fecha">Fecha</Label>
            <Input id="fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar Cambios</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
