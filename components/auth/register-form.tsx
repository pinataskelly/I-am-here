"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { store, type UserRole } from "@/lib/store"

interface RegisterFormProps {
  onSuccess: () => void
  onSwitchToLogin: () => void
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [nombre, setNombre] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rol, setRol] = useState<UserRole>("alumno")
  const [matricula, setMatricula] = useState("")
  const [correoInstitucional, setCorreoInstitucional] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Verificar si el email ya existe
      if (store.findUserByEmail(email)) {
        toast({
          title: "Error",
          description: "Este correo ya está registrado",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      // Crear usuario
      const newUser = store.addUser({
        nombre,
        email,
        password,
        rol,
        ...(rol === "alumno" ? { matricula } : { correoInstitucional }),
      })

      // Iniciar sesión automáticamente
      store.setCurrentUser(newUser)

      toast({
        title: "Registro exitoso",
        description: `Bienvenido, ${newUser.nombre}`,
      })
      onSuccess()
    } catch (error) {
      toast({
        title: "Error",
        description: "Ocurrió un error al registrarse",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Registro</CardTitle>
        <CardDescription>Crea una cuenta nueva</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre completo</Label>
            <Input
              id="nombre"
              type="text"
              placeholder="Juan Pérez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="space-y-2">
            <Label>Tipo de usuario</Label>
            <RadioGroup value={rol} onValueChange={(value) => setRol(value as UserRole)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="alumno" id="alumno" />
                <Label htmlFor="alumno" className="font-normal cursor-pointer">
                  Alumno
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="maestro" id="maestro" />
                <Label htmlFor="maestro" className="font-normal cursor-pointer">
                  Maestro
                </Label>
              </div>
            </RadioGroup>
          </div>
          {rol === "alumno" && (
            <div className="space-y-2">
              <Label htmlFor="matricula">Matrícula</Label>
              <Input
                id="matricula"
                type="text"
                placeholder="A12345678"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                required
              />
            </div>
          )}
          {rol === "maestro" && (
            <div className="space-y-2">
              <Label htmlFor="correoInstitucional">Correo institucional</Label>
              <Input
                id="correoInstitucional"
                type="email"
                placeholder="profesor@universidad.edu"
                value={correoInstitucional}
                onChange={(e) => setCorreoInstitucional(e.target.value)}
                required
              />
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Registrando..." : "Registrarse"}
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={onSwitchToLogin}>
            ¿Ya tienes cuenta? Inicia sesión
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
