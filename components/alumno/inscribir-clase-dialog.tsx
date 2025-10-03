"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { store } from "@/lib/store"

interface InscribirClaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function InscribirClaseDialog({ open, onOpenChange, onSuccess }: InscribirClaseDialogProps) {
  const [codigo, setCodigo] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    console.log("[v0] Enrollment form submitted")
    console.log("[v0] Class code:", codigo)

    try {
      const currentUser = store.getCurrentUser()
      if (!currentUser) {
        console.log("[v0] No current user found")
        return
      }

      console.log("[v0] Current user:", currentUser.email)

      const clase = store.getClaseByCodigo(codigo.toUpperCase())
      if (!clase) {
        console.log("[v0] Class not found with code:", codigo)
        toast({
          title: "Error",
          description: "El código de clase no existe",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      console.log("[v0] Class found:", clase.nombre)

      const success = store.inscribirAlumno(clase.id, currentUser.id)
      if (!success) {
        console.log("[v0] Enrollment failed")
        toast({
          title: "Error",
          description: "Ya estás inscrito en esta clase",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      console.log("[v0] Enrollment successful")
      toast({
        title: "Inscripción exitosa",
        description: `Te has inscrito en ${clase.nombre}`,
      })

      setCodigo("")
      onOpenChange(false) // Cerrar el diálogo explícitamente
      onSuccess()
    } catch (error) {
      console.error("[v0] Enrollment error:", error)
      toast({
        title: "Error",
        description: "No se pudo inscribir en la clase",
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
          <DialogTitle>Inscribirse en una Clase</DialogTitle>
          <DialogDescription>Ingresa el código proporcionado por tu maestro</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="codigo">Código de clase</Label>
            <Input
              id="codigo"
              placeholder="ABC123"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              required
              className="font-mono text-lg"
              maxLength={6}
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Inscribiendo..." : "Inscribirse"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
