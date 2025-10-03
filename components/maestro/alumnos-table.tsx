"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { store } from "@/lib/store"
import { Users, Download } from "lucide-react"
import { exportToExcel } from "@/lib/export-utils"
import { useToast } from "@/hooks/use-toast"

interface AlumnosTableProps {
  clase: any
  sesiones: any[]
}

export function AlumnosTable({ clase, sesiones }: AlumnosTableProps) {
  const { toast } = useToast()

  const alumnos = clase.alumnosInscritos
    .map((alumnoId: string) => {
      const alumno = store.getUserById(alumnoId)
      if (!alumno) return null

      const stats = store.getEstadisticasAlumno(alumnoId, clase.id)
      return {
        ...alumno,
        stats,
      }
    })
    .filter(Boolean)

  const handleExport = () => {
    exportToExcel(clase, sesiones, alumnos)
    toast({
      title: "Exportación exitosa",
      description: "El archivo CSV ha sido descargado",
    })
  }

  if (alumnos.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay alumnos inscritos</h3>
          <p className="text-muted-foreground text-center">
            Los alumnos pueden inscribirse usando el código:{" "}
            <code className="font-mono bg-muted px-2 py-1 rounded">{clase.codigo}</code>
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Lista de Alumnos ({alumnos.length})</CardTitle>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar a Excel
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Matrícula</TableHead>
              <TableHead className="text-center">Asistencias</TableHead>
              <TableHead className="text-center">Faltas</TableHead>
              <TableHead className="text-center">Porcentaje</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alumnos.map((alumno: any) => (
              <TableRow key={alumno.id}>
                <TableCell className="font-medium">{alumno.nombre}</TableCell>
                <TableCell>
                  <code className="text-sm">{alumno.matricula}</code>
                </TableCell>
                <TableCell className="text-center">{alumno.stats.asistencias}</TableCell>
                <TableCell className="text-center">{alumno.stats.faltas}</TableCell>
                <TableCell className="text-center">
                  <Badge
                    variant={
                      alumno.stats.porcentaje >= 80
                        ? "default"
                        : alumno.stats.porcentaje >= 60
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {alumno.stats.porcentaje.toFixed(0)}%
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
