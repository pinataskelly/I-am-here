"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { store } from "@/lib/store"
import { QrCode, Hash } from "lucide-react"
import { QrScanner } from "@/components/qr-scanner"

interface RegistrarAsistenciaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function RegistrarAsistenciaDialog({ open, onOpenChange, onSuccess }: RegistrarAsistenciaDialogProps) {
  const [codigo, setCodigo] = useState("")
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("codigo")
  const { toast } = useToast()

  const registrarAsistenciaConCodigo = (codigoSesion: string) => {
    const currentUser = store.getCurrentUser()
    if (!currentUser) return

    const sesion = store.getSesionByCodigo(codigoSesion.toUpperCase())
    if (!sesion) {
      toast({
        title: "Error",
        description: "El código de sesión no existe",
        variant: "destructive",
      })
      return false
    }

    if (!sesion.activa) {
      toast({
        title: "Error",
        description: "Esta sesión está cerrada",
        variant: "destructive",
      })
      return false
    }

    const clase = store.getClaseById(sesion.claseId)
    if (!clase || !clase.alumnosInscritos.includes(currentUser.id)) {
      toast({
        title: "Error",
        description: "No estás inscrito en esta clase",
        variant: "destructive",
      })
      return false
    }

    const success = store.registrarAsistencia(sesion.id, currentUser.id)
    if (!success) {
      toast({
        title: "Error",
        description: "Ya registraste tu asistencia en esta sesión",
        variant: "destructive",
      })
      return false
    }

    toast({
      title: "Asistencia registrada",
      description: `Tu asistencia en ${clase.nombre} ha sido registrada`,
    })

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const success = registrarAsistenciaConCodigo(codigo)
      if (success) {
        setCodigo("")
        onSuccess()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo registrar la asistencia",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleQrScan = (result: string) => {
    const success = registrarAsistenciaConCodigo(result)
    if (success) {
      onSuccess()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Asistencia</DialogTitle>
          <DialogDescription>Escanea el QR o ingresa el código de la sesión</DialogDescription>
        </DialogHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="codigo">
              <Hash className="h-4 w-4 mr-2" />
              Código
            </TabsTrigger>
            <TabsTrigger value="qr">
              <QrCode className="h-4 w-4 mr-2" />
              Escanear QR
            </TabsTrigger>
          </TabsList>
          <TabsContent value="codigo">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="codigo">Código de sesión</Label>
                <Input
                  id="codigo"
                  placeholder="XYZ456"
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
                  {loading ? "Registrando..." : "Registrar"}
                </Button>
              </div>
            </form>
          </TabsContent>
          <TabsContent value="qr">
            <div className="space-y-4">
              <QrScanner onScan={handleQrScan} />
              <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">
                Cancelar
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
