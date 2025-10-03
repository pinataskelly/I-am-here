"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { store } from "@/lib/store"

interface CreateSesionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  claseId: string
  onSuccess: () => void
}

export function CreateSesionDialog({ open, onOpenChange, claseId, onSuccess }: CreateSesionDialogProps) {
  const [nombre, setNombre] = useState("")
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const newSesion = store.addSesion({
        claseId,
        nombre,
        fecha: new Date(fecha),
        activa: false,
      })

      toast({
        title: "Sesión creada",
        description: `Código de asistencia: ${newSesion.codigo}`,
      })

      setNombre("")
      setFecha(new Date().toISOString().split("T")[0])
      onSuccess()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo crear la sesión",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nueva Sesión</DialogTitle>
          <DialogDescription>Completa la información de la sesión</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de la sesión</Label>
            <Input
              id="nombre"
              placeholder="Ej: Clase 1 - Introducción"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fecha">Fecha</Label>
            <Input id="fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Creando..." : "Crear Sesión"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
