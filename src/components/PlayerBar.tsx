import { useMemo } from "react";
import {
  Download,
  Heart,
  ListMusic,
  Mic2,
  Pause,
  Play,
  Radio,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";
import { computeBandProfile, getBandColor } from "../lib/visualizer";
import type { Track, VisualizerMode } from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";

interface PlayerBarProps {
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  djMode: boolean;
  nowPlayingOpen: boolean;
  queueOpen: boolean;
  queueCount: number;
  isLiked: boolean;
  isDownloaded: boolean;
  visualizerMode: VisualizerMode;
  onCycleVisualizerMode: () => void;
  onTogglePlay: () => void;
  onStepTrack: (delta: number) => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleDjMode: () => void;
  onOpenNowPlaying: () => void;
  onToggleQueue: () => void;
  onToggleLike: () => void;
  onToggleDownload: () => void;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  progress,
  volume,
  shuffle,
  repeat,
  djMode,
  nowPlayingOpen,
  queueOpen,
  queueCount,
  isLiked,
  isDownloaded,
  visualizerMode,
  onCycleVisualizerMode,
  onTogglePlay,
  onStepTrack,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
  onToggleDjMode,
  onOpenNowPlaying,
  onToggleQueue,
  onToggleLike,
  onToggleDownload,
}: PlayerBarProps) {
  const pct =
    currentTrack.durationSeconds > 0
      ? Math.min(100, (progress / currentTrack.durationSeconds) * 100)
      : 0;

  const miniBands = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) =>
        computeBandProfile(
          idx,
          12,
          progress,
          currentTrack.bpm,
          currentTrack.rootMidi,
          volume,
          0.95
        )
      ),
    [currentTrack.bpm, currentTrack.rootMidi, progress, volume]
  );

  return (
    <footer
      aria-label="Audio playback bar"
      className="relative z-20 grid h-16 md:h-20 shrink-0 grid-cols-[1fr_auto] md:grid-cols-3 items-center gap-2.5 sm:gap-4 border-t border-[var(--luma-border)] bg-[var(--luma-sidebar)] px-3 sm:px-6 lg:px-8"
    >
      {/* Mobile/Tablet interactive top progress strip */}
      <div className="md:hidden absolute left-0 right-0 top-0 h-[3px] bg-[var(--luma-border)]">
        <div
          className="h-full bg-[var(--luma-lime)] transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {isPlaying && (
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute left-0 right-0 top-0 h-[2px] opacity-75"
          style={{
            background:
              "linear-gradient(90deg, transparent 5%, var(--luma-lime) 35%, var(--luma-violet) 65%, transparent 95%)",
          }}
        />
      )}

      {/* Left: Now playing + quick icons */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onOpenNowPlaying}
          aria-label={`Open Now Playing view for ${currentTrack.title}`}
          className={`group relative shrink-0 overflow-hidden border transition-all duration-300 ${
            visualizerMode === "radial"
              ? "rounded-full border-[var(--luma-lime)]"
              : "rounded-lg border-[var(--luma-border)]"
          }`}
          style={
            visualizerMode === "radial" && isPlaying
              ? { boxShadow: "0 0 16px var(--luma-lime-glow)" }
              : undefined
          }
        >
          <CoverArt
            src={currentTrack.cover}
            alt={currentTrack.title}
            className="h-10 w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 transition-transform duration-200 group-hover:scale-105"
          />
        </motion.button>

        <button
          type="button"
          onClick={onOpenNowPlaying}
          className="min-w-0 flex-1 text-left"
        >
          <p className="truncate text-xs sm:text-sm font-semibold text-[var(--luma-ink)]">
            {currentTrack.title}
          </p>
          <p className="truncate text-[11px] sm:text-xs text-[var(--luma-muted)]">
            {currentTrack.artist}
          </p>
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1 pl-0.5 sm:pl-2 shrink-0">
          <HapticButton
            pattern="heart"
            onClick={onToggleLike}
            aria-label={isLiked ? "Remove from favorites" : "Save to favorites"}
            aria-pressed={isLiked}
            className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg transition-colors duration-150 ${
              isLiked
                ? "text-[var(--luma-pink)]"
                : "text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
            }`}
          >
            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
          </HapticButton>

          <button
            type="button"
            onClick={onOpenNowPlaying}
            aria-label="Open Now Playing & Lyrics"
            aria-pressed={nowPlayingOpen}
            className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 ${
              nowPlayingOpen
                ? "bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
                : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            }`}
          >
            <Mic2 size={16} />
          </button>

          <button
            type="button"
            onClick={onToggleDownload}
            aria-label={isDownloaded ? "Remove offline copy" : "Save offline"}
            aria-pressed={isDownloaded}
            className={`hidden xl:flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150 ${
              isDownloaded
                ? "text-[var(--luma-lime)]"
                : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            }`}
          >
            <Download size={16} />
          </button>

          <button
            type="button"
            onClick={onToggleQueue}
            aria-label="Open queue"
            className="relative hidden xl:flex h-9 w-9 items-center justify-center rounded-lg text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          >
            <ListMusic size={16} />
            {queueCount > 0 && (
              <span className="font-mono-tabular absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--luma-lime)] px-1 text-[9px] font-bold text-[var(--luma-lime-ink)]">
                {queueCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Center: Transport + Scrubber (or reactive bar preview when visualizerMode active) */}
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label="Toggle shuffle"
            aria-pressed={shuffle}
            className={`hidden md:flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border transition-all ${
              shuffle
                ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
                : "border-transparent text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            }`}
            style={shuffle ? { boxShadow: "0 0 14px var(--luma-lime-glow)" } : undefined}
          >
            <Shuffle size={14} />
          </button>

          <button
            type="button"
            onClick={() => onStepTrack(-1)}
            aria-label="Previous track"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-[var(--luma-ink)] transition-colors hover:bg-[var(--luma-surface-hover)]"
          >
            <SkipBack size={16} fill="currentColor" />
          </button>

          <HapticButton
            pattern="play"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause playback" : "Play track"}
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] transition-colors duration-200 hover:brightness-95"
          >
            {isPlaying ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" className="translate-x-0.5" />
            )}
          </HapticButton>

          <button
            type="button"
            onClick={() => onStepTrack(1)}
            aria-label="Next track"
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[var(--luma-ink)] transition-colors hover:bg-[var(--luma-surface-hover)]"
          >
            <SkipForward size={16} fill="currentColor" />
          </button>

          <button
            type="button"
            onClick={onToggleDjMode}
            title="DJ Mix: 5s smooth crossfade"
            aria-label="Toggle DJ mix crossfade"
            aria-pressed={djMode}
            className={`hidden md:flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border transition-all ${
              djMode
                ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
                : "border-transparent text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            }`}
            style={djMode ? { boxShadow: "0 0 14px var(--luma-lime-glow)" } : undefined}
          >
            <Radio size={14} />
          </button>

          <button
            type="button"
            onClick={onToggleRepeat}
            aria-label="Toggle repeat"
            aria-pressed={repeat}
            className={`hidden md:flex h-8 w-8 lg:h-9 lg:w-9 items-center justify-center rounded-full border transition-all ${
              repeat
                ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
                : "border-transparent text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            }`}
            style={repeat ? { boxShadow: "0 0 14px var(--luma-lime-glow)" } : undefined}
          >
            <Repeat size={14} />
          </button>
        </div>

        {/* Scrubber with lime circular thumb */}
        <div className="hidden md:flex w-full max-w-md items-center gap-2.5">
          <span className="font-mono-tabular w-9 text-right text-[11px] text-[var(--luma-muted)]">
            {formatDuration(progress)}
          </span>
          <div className="relative flex flex-1 items-center h-4">
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--luma-border)]">
              <div
                className="h-full rounded-full bg-[var(--luma-ink)]/70"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#08090a] bg-[var(--luma-lime)]"
              style={{ left: `${pct}%` }}
            />
            <input
              type="range"
              min={0}
              max={currentTrack.durationSeconds}
              value={progress}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Seek track position"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="font-mono-tabular w-9 text-[11px] text-[var(--luma-muted)]">
            {currentTrack.duration}
          </span>
        </div>
      </div>

      {/* Right: Reactive Mini Spectrum (when mode active) + Mode Switch + Volume & Queue */}
      <div className="hidden md:flex items-center justify-end gap-2.5 lg:gap-3">
        {(visualizerMode === "spectrum" || visualizerMode === "horizon") && (
          <div
            aria-hidden="true"
            className="hidden xl:flex h-6 items-end gap-0.5 px-1"
          >
            {miniBands.map((b, idx) => (
              <span
                key={idx}
                className={`w-0.5 rounded-full ${
                  isPlaying ? "luma-eq-bar" : "opacity-40"
                }`}
                style={{
                  height: `${isPlaying ? b.heightPct : 35}%`,
                  backgroundColor: getBandColor(idx, miniBands.length),
                  animationDuration: b.duration,
                  animationDelay: b.delay,
                }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onCycleVisualizerMode}
          title={`Visual mode: ${visualizerMode}. Click to cycle.`}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
            visualizerMode !== "standard"
              ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
              : "border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          }`}
        >
          <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
            <span className={`w-0.5 rounded-full bg-current ${isPlaying ? "luma-eq-bar h-3" : "h-1.5"}`} />
            <span className={`w-0.5 rounded-full bg-current ${isPlaying ? "luma-eq-bar h-3" : "h-2.5"}`} />
            <span className={`w-0.5 rounded-full bg-current ${isPlaying ? "luma-eq-bar h-3" : "h-2"}`} />
          </span>
          <span className="hidden lg:inline">{visualizerMode}</span>
        </button>

        <div className="hidden lg:flex items-center gap-2">
          <button
            type="button"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 0.72)}
            aria-label={volume === 0 ? "Unmute" : "Mute"}
            className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)] transition-colors"
          >
            {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <div className="relative flex w-20 xl:w-24 items-center h-4">
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--luma-border)]">
              <div
                className="h-full rounded-full bg-[var(--luma-ink)]/75"
                style={{ width: `${Math.round(volume * 100)}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleQueue}
          aria-expanded={queueOpen}
          className={`flex h-9 items-center gap-2 rounded-lg border px-2.5 lg:px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            queueOpen
              ? "border-[var(--luma-lime)] bg-[var(--luma-surface)] text-[var(--luma-lime)]"
              : "border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
          }`}
        >
          <ListMusic size={15} />
          <span className="hidden lg:inline">Queue</span>
          {queueCount > 0 && (
            <span className="font-mono-tabular flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--luma-lime)] px-1 text-[10px] font-bold text-[var(--luma-lime-ink)]">
              {queueCount}
            </span>
          )}
        </button>
      </div>
    </footer>
  );
}
