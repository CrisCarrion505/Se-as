import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Gauge, Hand, Pause, Play, Repeat, Trash2, Upload } from 'lucide-react';
import type { GlossaryTerm } from '../../types/domain';

interface LsecVideoPlayerProps {
  term: GlossaryTerm;
}

/**
 * Reproductor modular de Lengua de Señas Ecuatoriana (LSEC) (RF-06 / RNF-05).
 * Regla ética estricta: cero traducción automática y cero avatares sintéticos.
 * Reproduce clips validados por la UEEC (0.75x / 1x y bucle) y permite a docentes/colaboradores
 * probar un clip local .mp4/.webm sin subir archivos a internet (100 % local en el navegador).
 */
export function LsecVideoPlayer({ term }: LsecVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputId = useId();
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1>(1);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [localPreviewName, setLocalPreviewName] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  // Limpiar vista previa local cuando cambia de término
  useEffect(() => {
    setIsPlaying(false);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setLocalPreviewName(null);
  }, [term.id]);

  const isValidated =
    term.lsecVideo.status === 'validado_ueec' && Boolean(term.lsecVideo.url);
  const activeVideoUrl = isValidated ? term.lsecVideo.url : localPreviewUrl;

  const handleSpeedChange = (rate: 0.75 | 1) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleLocalFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const url = URL.createObjectURL(file);
    setLocalPreviewUrl(url);
    setLocalPreviewName(file.name);
    setIsPlaying(false);
  };

  const handleClearLocalPreview = () => {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl(null);
    setLocalPreviewName(null);
    setIsPlaying(false);
  };

  return (
    <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
          <Hand className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Video real en Lengua de Señas Ecuatoriana (LSEC)</span>
        </p>

        <span
          className={`rounded-full border-2 px-2.5 py-0.5 text-xs font-bold ${
            isValidated
              ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
              : 'border-dashed border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] text-[var(--badge-recon-text)]'
          }`}
        >
          {isValidated
            ? 'Validado UEEC'
            : localPreviewUrl
              ? 'Vista previa local (docente UEEC)'
              : 'Pendiente de validación en LSEC con la UEEC'}
        </span>
      </div>

      {activeVideoUrl ? (
        <div className="mt-3 space-y-3">
          <video
            ref={videoRef}
            src={activeVideoUrl}
            muted
            loop={loopEnabled}
            playsInline
            aria-label={`Video en LSEC para el término ${term.term}`}
            onEnded={() => setIsPlaying(false)}
            className="aspect-video w-full rounded-lg border-2 border-[var(--border-subtle)] bg-black object-contain"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3.5 py-2 text-sm font-bold text-[var(--text-inverse)]"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pausar seña' : 'Reproducir seña'}</span>
            </button>

            <button
              type="button"
              aria-pressed={playbackRate === 0.75}
              onClick={() => handleSpeedChange(0.75)}
              className={`touch-target inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-bold ${
                playbackRate === 0.75
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>0.75x (lento)</span>
            </button>

            <button
              type="button"
              aria-pressed={playbackRate === 1}
              onClick={() => handleSpeedChange(1)}
              className={`touch-target inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-bold ${
                playbackRate === 1
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>1x (normal)</span>
            </button>

            <button
              type="button"
              aria-pressed={loopEnabled}
              onClick={() => setLoopEnabled((v) => !v)}
              className={`touch-target inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-bold ${
                loopEnabled
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Repetir bucle</span>
            </button>

            {localPreviewUrl && (
              <button
                type="button"
                onClick={handleClearLocalPreview}
                className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-primary)]"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Quitar vista previa</span>
              </button>
            )}
          </div>

          {localPreviewName && (
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Archivo local cargado solo en este dispositivo (sin envío a servidores): {localPreviewName}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
          <p className="text-sm font-bold text-[var(--text-primary)]">
            Pendiente de validación en LSEC con la UEEC
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Por respeto lingüístico a la comunidad sorda, esta plataforma{' '}
            <strong>no utiliza traducción automática ni avatares artificiales</strong>. El reproductor ya
            está listo para reproducir clips reales (0.75x / 1x y repetición en bucle) apenas sean grabados
            y validados junto a colaboradores de la UEEC.
          </p>
          <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
            Nota de revisión: {term.lsecVideo.reviewerNote}
          </p>

          <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
            <label
              htmlFor={fileInputId}
              className="touch-target inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
            >
              <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Probar clip LSEC local en aula (.mp4 / .webm)</span>
            </label>
            <input
              id={fileInputId}
              type="file"
              accept="video/mp4,video/webm"
              onChange={handleLocalFileChange}
              className="visually-hidden"
            />
          </div>
        </div>
      )}
    </div>
  );
}
