export function exportToExcel(clase: any, sesiones: any[], alumnos: any[]) {
  // Crear CSV con datos de asistencia
  const headers = [
    "Nombre",
    "Matrícula",
    "Email",
    ...sesiones.map((s) => s.nombre),
    "Total Asistencias",
    "Total Faltas",
    "Porcentaje",
  ]

  const rows = alumnos.map((alumno) => {
    const asistencias = sesiones.map((sesion) => (sesion.asistencias.includes(alumno.id) ? "✓" : "✗"))
    const totalAsistencias = sesiones.filter((s) => s.asistencias.includes(alumno.id)).length
    const totalFaltas = sesiones.length - totalAsistencias
    const porcentaje = sesiones.length > 0 ? ((totalAsistencias / sesiones.length) * 100).toFixed(1) : "0.0"

    return [
      alumno.nombre,
      alumno.matricula,
      alumno.email,
      ...asistencias,
      totalAsistencias,
      totalFaltas,
      `${porcentaje}%`,
    ]
  })

  // Convertir a CSV
  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

  // Crear y descargar archivo
  const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `${clase.nombre}_asistencias.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportSesionToExcel(clase: any, sesion: any, presentes: any[], ausentes: any[]) {
  const headers = ["Nombre", "Matrícula", "Email", "Estado"]

  const rows = [
    ...presentes.map((alumno) => [alumno.nombre, alumno.matricula, alumno.email, "Presente"]),
    ...ausentes.map((alumno) => [alumno.nombre, alumno.matricula, alumno.email, "Ausente"]),
  ]

  // Convertir a CSV
  const csvContent = [
    [`Clase: ${clase.nombre}`],
    [`Sesión: ${sesion.nombre}`],
    [`Fecha: ${new Date(sesion.fecha).toLocaleDateString("es-MX")}`],
    [`Total Presentes: ${presentes.length}`],
    [`Total Ausentes: ${ausentes.length}`],
    [],
    headers,
    ...rows,
  ]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n")

  // Crear y descargar archivo
  const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `${clase.nombre}_${sesion.nombre}_asistencia.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
