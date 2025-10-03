export type UserRole = "alumno" | "maestro"

export interface User {
  id: string
  nombre: string
  email: string
  password: string
  rol: UserRole
  matricula?: string // Solo para alumnos
  correoInstitucional?: string // Solo para maestros
}

export interface Clase {
  id: string
  nombre: string
  descripcion: string
  grupo: string
  semestre: string
  licenciatura: string
  codigo: string // Código único para inscripción
  maestroId: string
  alumnosInscritos: string[] // IDs de alumnos
  createdAt: Date
}

export interface Sesion {
  id: string
  claseId: string
  nombre: string
  fecha: Date
  codigo: string // Código único para asistencia
  activa: boolean
  asistencias: string[] // IDs de alumnos que asistieron
}

// Store global
class AppStore {
  private usuarios: User[] = []
  private clases: Clase[] = []
  private sesiones: Sesion[] = []
  private currentUser: User | null = null
  private initialized = false

  // Constructor para cargar datos desde localStorage
  constructor() {
    if (typeof window !== "undefined") {
      this.loadFromLocalStorage()
      this.initialized = true
    }
  }

  private loadFromLocalStorage(): void {
    if (typeof window === "undefined") return

    try {
      const usuariosData = localStorage.getItem("attendance_usuarios")
      const clasesData = localStorage.getItem("attendance_clases")
      const sesionesData = localStorage.getItem("attendance_sesiones")
      const currentUserData = localStorage.getItem("attendance_currentUser")

      if (usuariosData) {
        this.usuarios = JSON.parse(usuariosData)
      }
      if (clasesData) {
        this.clases = JSON.parse(clasesData).map((c: Clase) => ({
          ...c,
          createdAt: new Date(c.createdAt),
        }))
      }
      if (sesionesData) {
        this.sesiones = JSON.parse(sesionesData).map((s: Sesion) => ({
          ...s,
          fecha: new Date(s.fecha),
        }))
      }
      if (currentUserData) {
        this.currentUser = JSON.parse(currentUserData)
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error)
    }
  }

  private saveToLocalStorage(): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem("attendance_usuarios", JSON.stringify(this.usuarios))
      localStorage.setItem("attendance_clases", JSON.stringify(this.clases))
      localStorage.setItem("attendance_sesiones", JSON.stringify(this.sesiones))
      if (this.currentUser) {
        localStorage.setItem("attendance_currentUser", JSON.stringify(this.currentUser))
      } else {
        localStorage.removeItem("attendance_currentUser")
      }
    } catch (error) {
      console.error("Error saving to localStorage:", error)
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized && typeof window !== "undefined") {
      this.loadFromLocalStorage()
      this.initialized = true
    }
  }

  // Generar código único
  generateCode(length = 6): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let code = ""
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }

  // Usuarios
  addUser(user: Omit<User, "id">): User {
    this.ensureInitialized()
    const newUser: User = {
      ...user,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    }
    this.usuarios.push(newUser)
    this.saveToLocalStorage()
    return newUser
  }

  findUserByEmail(email: string): User | undefined {
    this.ensureInitialized()
    return this.usuarios.find((u) => u.email === email)
  }

  getUserById(id: string): User | undefined {
    this.ensureInitialized()
    return this.usuarios.find((u) => u.id === id)
  }

  getUserByMatricula(matricula: string): User | undefined {
    this.ensureInitialized()
    return this.usuarios.find((u) => u.matricula === matricula)
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    this.ensureInitialized()
    const index = this.usuarios.findIndex((u) => u.id === id)
    if (index === -1) return null
    this.usuarios[index] = { ...this.usuarios[index], ...updates }
    if (this.currentUser?.id === id) {
      this.currentUser = this.usuarios[index]
    }
    this.saveToLocalStorage()
    return this.usuarios[index]
  }

  // Autenticación
  login(email: string, password: string): User | null {
    this.ensureInitialized()
    const user = this.findUserByEmail(email)
    if (user && user.password === password) {
      this.currentUser = user
      this.saveToLocalStorage()
      return user
    }
    return null
  }

  logout(): void {
    this.currentUser = null
    this.saveToLocalStorage()
  }

  getCurrentUser(): User | null {
    this.ensureInitialized()
    return this.currentUser
  }

  setCurrentUser(user: User | null): void {
    this.ensureInitialized()
    this.currentUser = user
    this.saveToLocalStorage()
  }

  // Clases
  addClass(clase: Omit<Clase, "id" | "codigo" | "alumnosInscritos" | "createdAt">): Clase {
    this.ensureInitialized()
    const newClase: Clase = {
      ...clase,
      id: `clase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      codigo: this.generateCode(),
      alumnosInscritos: [],
      createdAt: new Date(),
    }
    this.clases.push(newClase)
    this.saveToLocalStorage()
    return newClase
  }

  getClaseById(id: string): Clase | undefined {
    this.ensureInitialized()
    return this.clases.find((c) => c.id === id)
  }

  getClaseByCodigo(codigo: string): Clase | undefined {
    this.ensureInitialized()
    return this.clases.find((c) => c.codigo === codigo)
  }

  getClasesByMaestro(maestroId: string): Clase[] {
    this.ensureInitialized()
    return this.clases.filter((c) => c.maestroId === maestroId)
  }

  getClasesByAlumno(alumnoId: string): Clase[] {
    this.ensureInitialized()
    return this.clases.filter((c) => c.alumnosInscritos.includes(alumnoId))
  }

  updateClase(id: string, updates: Partial<Clase>): Clase | null {
    this.ensureInitialized()
    const index = this.clases.findIndex((c) => c.id === id)
    if (index === -1) return null
    this.clases[index] = { ...this.clases[index], ...updates }
    this.saveToLocalStorage()
    return this.clases[index]
  }

  deleteClase(id: string): boolean {
    this.ensureInitialized()
    const index = this.clases.findIndex((c) => c.id === id)
    if (index === -1) return false
    this.clases.splice(index, 1)
    this.sesiones = this.sesiones.filter((s) => s.claseId !== id)
    this.saveToLocalStorage()
    return true
  }

  inscribirAlumno(claseId: string, alumnoId: string): boolean {
    this.ensureInitialized()
    const clase = this.getClaseById(claseId)
    if (!clase) return false
    if (clase.alumnosInscritos.includes(alumnoId)) return false
    clase.alumnosInscritos.push(alumnoId)
    this.saveToLocalStorage()
    return true
  }

  desinscribirAlumno(claseId: string, alumnoId: string): boolean {
    this.ensureInitialized()
    const clase = this.getClaseById(claseId)
    if (!clase) return false
    const index = clase.alumnosInscritos.indexOf(alumnoId)
    if (index === -1) return false
    clase.alumnosInscritos.splice(index, 1)
    this.sesiones
      .filter((s) => s.claseId === claseId)
      .forEach((sesion) => {
        const attendanceIndex = sesion.asistencias.indexOf(alumnoId)
        if (attendanceIndex !== -1) {
          sesion.asistencias.splice(attendanceIndex, 1)
        }
      })
    this.saveToLocalStorage()
    return true
  }

  // Sesiones
  addSesion(sesion: Omit<Sesion, "id" | "codigo" | "asistencias">): Sesion {
    this.ensureInitialized()
    const newSesion: Sesion = {
      ...sesion,
      id: `sesion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      codigo: this.generateCode(),
      asistencias: [],
    }
    this.sesiones.push(newSesion)
    this.saveToLocalStorage()
    return newSesion
  }

  getSesionById(id: string): Sesion | undefined {
    this.ensureInitialized()
    return this.sesiones.find((s) => s.id === id)
  }

  getSesionByCodigo(codigo: string): Sesion | undefined {
    this.ensureInitialized()
    return this.sesiones.find((s) => s.codigo === codigo)
  }

  getSesionesByClase(claseId: string): Sesion[] {
    this.ensureInitialized()
    return this.sesiones.filter((s) => s.claseId === claseId)
  }

  updateSesion(id: string, updates: Partial<Sesion>): Sesion | null {
    this.ensureInitialized()
    const index = this.sesiones.findIndex((s) => s.id === id)
    if (index === -1) return null
    this.sesiones[index] = { ...this.sesiones[index], ...updates }
    this.saveToLocalStorage()
    return this.sesiones[index]
  }

  deleteSesion(id: string): boolean {
    this.ensureInitialized()
    const index = this.sesiones.findIndex((s) => s.id === id)
    if (index === -1) return false
    this.sesiones.splice(index, 1)
    this.saveToLocalStorage()
    return true
  }

  registrarAsistencia(sesionId: string, alumnoId: string): boolean {
    this.ensureInitialized()
    const sesion = this.getSesionById(sesionId)
    if (!sesion || !sesion.activa) return false
    if (sesion.asistencias.includes(alumnoId)) return false
    sesion.asistencias.push(alumnoId)
    this.saveToLocalStorage()
    return true
  }

  // Estadísticas
  getEstadisticasAlumno(
    alumnoId: string,
    claseId: string,
  ): {
    totalSesiones: number
    asistencias: number
    faltas: number
    porcentaje: number
  } {
    this.ensureInitialized()
    const sesiones = this.getSesionesByClase(claseId)
    const asistencias = sesiones.filter((s) => s.asistencias.includes(alumnoId)).length
    const totalSesiones = sesiones.length
    const faltas = totalSesiones - asistencias
    const porcentaje = totalSesiones > 0 ? (asistencias / totalSesiones) * 100 : 0

    return { totalSesiones, asistencias, faltas, porcentaje }
  }
}

export const store = new AppStore()
