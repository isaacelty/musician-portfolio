'use client'

import { useEffect, useRef, useState } from 'react'

// Self-hosted audio preview with precomputed waveform peaks (AC-3.2.2)
export function WaveformPlayer({
  src,
  peaks,
  title,
}: {
  src: string
  peaks?: number[] | null
  title: string
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const bars = peaks ?? Array.from({ length: 64 }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i / 5)))

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) {
      a.play()
    } else {
      a.pause()
    }
  }

  useEffect(() => {
    const a = audioRef.current
    if (!a) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onTime = () => setProgress(a.currentTime / (a.duration || 1))
    a.addEventListener('play', onPlay)
    a.addEventListener('pause', onPause)
    a.addEventListener('timeupdate', onTime)
    return () => {
      a.removeEventListener('play', onPlay)
      a.removeEventListener('pause', onPause)
      a.removeEventListener('timeupdate', onTime)
    }
  }, [])

  const seek = (i: number) => {
    const a = audioRef.current
    if (!a || !a.duration) return
    a.currentTime = (i / bars.length) * a.duration
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        aria-pressed={playing}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-strong"
      >
        {playing ? (
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        ) : (
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Seek ${title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') seek(Math.min(bars.length - 1, Math.floor(progress * bars.length) + 2))
          if (e.key === 'ArrowLeft') seek(Math.max(0, Math.floor(progress * bars.length) - 2))
        }}
        onClick={(e) => {
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
          const ratio = (e.clientX - rect.left) / rect.width
          seek(Math.floor(ratio * bars.length))
        }}
        className="flex h-12 flex-1 cursor-pointer items-end gap-[2px]"
      >
        {bars.map((h, i) => (
          <span
            key={i}
            className={`w-full rounded-sm transition-colors ${i / bars.length <= progress ? 'bg-accent' : 'bg-border'}`}
            style={{ height: `${Math.max(8, h * 100)}%` }}
          />
        ))}
      </div>
      <audio ref={audioRef} src={src} preload="none" className="hidden" />
    </div>
  )
}
