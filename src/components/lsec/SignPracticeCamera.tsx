import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, ShieldCheck } from 'lucide-react';

interface SignPracticeCameraProps {
  targetWord: string;
  instruction: string;
}

/** Live, local camera preview for guided sign practice. It does not classify signs. */
export function SignPracticeCamera({ targetWord, instruction }: SignPracticeCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsActive(false);
  };

  const startCamera = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Este navegador no permite usar la cámara. Prueba en un navegador moderno con conexión segura (HTTPS).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsActive(true);
    } catch {
      setError('No se pudo abrir la cámara. Revisa el permiso del navegador y vuelve a intentarlo.');
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm" aria-label="Práctica con cámara">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold">Practica frente a la cámara</h3>
          <p className="text-sm text-[var(--text-secondary)]">Palabra objetivo: <strong>{targetWord}</strong></p>
        </div>
        {isActive && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900">Cámara activa</span>}
      </div>
      <div className="relative aspect-video overflow-hidden rounded-xl border-2 border-[var(--border-subtle)] bg-slate-900">
        <video ref={videoRef} className={`h-full w-full object-cover ${isActive ? 'scale-x-[-1]' : 'hidden'}`} playsInline muted aria-label="Vista previa de tu cámara" />
        {!isActive && <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-white"><Camera className="h-8 w-8" aria-hidden="true" /><span className="text-sm">La imagen solo se muestra en este dispositivo.</span></div>}
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`rounded-xl border-2 px-4 py-3 text-center text-base font-extrabold ${
          isActive
            ? 'border-rose-300 bg-rose-50 text-rose-800'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
        }`}
      >
        {isActive ? 'No se reconoce la seña automáticamente todavía' : 'El resultado aparecerá aquí al encender la cámara'}
      </p>
      <p className="rounded-lg bg-[var(--bg-surface-muted)] p-3 text-sm"><strong>Intenta hacer la seña:</strong> {instruction}</p>
      <p className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />La cámara no graba ni envía imágenes. El color verde aparecerá cuando se conecte el reconocedor LSEC y confirme la seña.</p>
      {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
      <button type="button" onClick={isActive ? stopCamera : () => void startCamera()} className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-[var(--text-inverse)]">
        {isActive ? <CameraOff className="h-4 w-4" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
        {isActive ? 'Apagar cámara' : 'Encender cámara'}
      </button>
    </section>
  );
}
