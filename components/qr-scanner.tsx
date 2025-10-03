"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

interface QrScannerProps {
  onScan: (result: string) => void
}

export function QrScanner({ onScan }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const startScanning = async () => {
    try {
      setError(null)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.play()
      }
      setScanning(true)

      // Simular escaneo (en producción usarías una librería como jsQR)
      // Por ahora, mostramos la cámara pero el usuario debe usar el código manual
    } catch (err) {
      setError("No se pudo acceder a la cámara. Por favor, usa el código manual.")
      console.error("Error accessing camera:", err)
    }
  }

  const stopScanning = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      stopScanning()
    }
  }, [])

  return (
    <div className="space-y-4">
      {!scanning ? (
        <div className="bg-muted rounded-lg p-8 flex flex-col items-center justify-center min-h-[300px]">
          <Camera className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground text-center mb-4">
            Haz clic en el botón para activar la cámara y escanear el código QR
          </p>
          <Button onClick={startScanning}>
            <Camera className="h-4 w-4 mr-2" />
            Activar Cámara
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative bg-black rounded-lg overflow-hidden aspect-square">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline />
            <div className="absolute inset-0 border-2 border-primary m-12 rounded-lg pointer-events-none" />
          </div>
          <Button variant="outline" onClick={stopScanning} className="w-full bg-transparent">
            Detener Escaneo
          </Button>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Coloca el código QR dentro del marco. Si tienes problemas, usa la pestaña de código manual.
            </AlertDescription>
          </Alert>
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
