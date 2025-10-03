"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { store } from "@/lib/store"

interface EditClaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clase: any
  onSuccess: () => void
}

export function EditClaseDialog({ open, onOpenChange, clase, onSuccess }: EditClaseDialogProps) {
  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [grupo, setGrupo] = useState("")
  const [semestre, setSemestre] = useState("")
  const [licenciatura, setLicenciatura] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (clase) {
      setNombre(clase.nombre)
      setDescripcion(clase.descripcion)
      setGrupo(clase.grupo)
      setSemestre(clase.semestre)
      setLicenciatura(clase.licenciatura)
    }
  }, [clase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      store.updateClase(clase.id, {
        nombre,
        descripcion,
        grupo,
        semestre,
        licenciatura,
      })

      toast({
        title: "Clase actualizada",
        description: "Los cambios han sido guardados",
      })

      onSuccess()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la clase",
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
          <DialogTitle>Editar Clase</DialogTitle>
          <DialogDescription>Actualiza la información de la clase</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de la clase</Label>
            <Input
              id="nombre"
              placeholder="Ej: Matemáticas Avanzadas"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              placeholder="Descripción breve de la clase"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grupo">Grupo</Label>
              <Input id="grupo" placeholder="Ej: A" value={grupo} onChange={(e) => setGrupo(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="semestre">Semestre</Label>
              <Input
                id="semestre"
                placeholder="Ej: 3"
                value={semestre}
                onChange={(e) => setSemestre(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="licenciatura">Licenciatura</Label>
            <Input
              id="licenciatura"
              placeholder="Ej: Ingeniería en Sistemas"
              value={licenciatura}
              onChange={(e) => setLicenciatura(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
