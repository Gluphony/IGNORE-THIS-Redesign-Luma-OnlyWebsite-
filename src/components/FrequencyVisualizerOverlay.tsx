import { useEffect, useMemo, useState } from "react";
import {
  Disc3,
  Heart,
  Mic2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { computeBandProfile, getBandColor } from "../lib/visualizer";
import type { ListenerProfile, Track, VisualizerMode } from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";
import { formatDuration } from "./PlayerBar";

type VisualizerGain = "calm" | "balanced" | "overdrive";

interface FrequencyVisualizerOverlayProps {
  open: boolean;
  onClose: () => void;
  mode: VisualizerMode;
  onChangeMode: (mode: VisualizerMode) => void;
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  volume: number;
  isLiked: boolean;
  activeProfile: ListenerProfile;
  onTogglePlay: () => void;
  onStepTrack: (delta: number) => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleLike: () => void;
  onMatchBpm: () => void;
  onOpenNowPlaying: () => void;
}

const BAND_COUNT = 44;

export function FrequencyVisualizerOverlay({
  open,
  onClose,
  mode,
  onChangeMode,
  currentTrack,
  isPlaying,
  progress,
  volume,
  isLiked,
  activeProfile,
  onTogglePlay,
  onStepTrack,
  onSeek,
  onVolumeChange,
  onToggleLike,
  onMatchBpm,
  onOpenNowPlaying,
}: FrequencyVisualizerOverlayProps) {
  const [gain, setGain] = useState<VisualizerGain>("balanced");
  const [hoveredBand, setHoveredBand] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  const effectiveMode: Exclude<VisualizerMode, "standard"> =
    mode === "standard" ? "spectrum" : mode;

  const gainMultiplier =
    gain === "calm" ? 0.72 : gain === "overdrive" ? 1.24 : 0.96;

  const activeLyric = useMemo(() => {
    if (!currentTrack.lyrics || currentTrack.lyrics.length === 0) return null;
    let line = currentTrack.lyrics[0];
    for (const item of currentTrack.lyrics) {
      if (progress >= item.time) line = item;
    }
    return line;
  }, [currentTrack.lyrics, progress]);

  const bands = useMemo(
    () =>
      Array.from({ length: BAND_COUNT }, (_, idx) =>
        computeBandProfile(
          idx,
          BAND_COUNT,
          progress,
          currentTrack.bpm,
          currentTrack.rootMidi,
          volume,
          gainMultiplier,
          hoveredBand
        )
      ),
    [
      currentTrack.bpm,
      currentTrack.rootMidi,
      gainMultiplier,
      hoveredBand,
      progress,
      volume,
    ]
  );

  const radialBands = useMemo(() => bands.slice(0, 32), [bands]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="LUMA Frequency Visualizer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[var(--luma-canvas)]/96 p-4 sm:p-6 lg:p-8 backdrop-blur-2xl"
        >
          {/* Ambient Reactive Backdrop Glows */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed -left-24 top-1/4 h-80 w-80 sm:h-96 sm:w-96 rounded-full blur-3xl transition-opacity duration-500 ${
              isPlaying ? "opacity-25" : "opacity-10"
            }`}
            style={{
              background:
                "radial-gradient(circle, var(--luma-lime) 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed -right-24 bottom-1/4 h-80 w-80 sm:h-96 sm:w-96 rounded-full blur-3xl transition-opacity duration-500 ${
              isPlaying ? "opacity-25" : "opacity-10"
            }`}
            style={{
              background:
                "radial-gradient(circle, var(--luma-violet) 0%, transparent 70%)",
            }}
          />

          {/* Top Bar inside Visualizer */}
          <header className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-end justify-center gap-0.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] p-2">
                <span
                  className={`w-0.5 rounded-full bg-[var(--luma-lime)] ${
                    isPlaying ? "luma-eq-bar h-full" : "h-2"
                  }`}
                />
                <span
                  className={`w-0.5 rounded-full bg-[var(--luma-violet)] ${
                    isPlaying ? "luma-eq-bar h-full" : "h-3"
                  }`}
                />
                <span
                  className={`w-0.5 rounded-full bg-[var(--luma-pink)] ${
                    isPlaying ? "luma-eq-bar h-full" : "h-2.5"
                  }`}
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold tracking-tight text-[var(--luma-ink)]">
                  Player visual mode
                </p>
                <p className="truncate font-mono-tabular text-[11px] sm:text-xs text-[var(--luma-muted)]">
                  Synced across player · {currentTrack.bpm} BPM · {activeProfile.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mode Switcher — updates the whole player UI */}
              <div
                role="tablist"
                aria-label="Visualizer layout mode"
                className="flex items-center gap-1 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-1"
              >
                {(
                  [
                    { id: "standard", label: "Standard" },
                    { id: "spectrum", label: "Spectrum" },
                    { id: "radial", label: "Radial" },
                    { id: "horizon", label: "Horizon" },
                  ] as const
                ).map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onChangeMode(item.id)}
                      className={`rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? "bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                          : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Gain / Reactivity */}
              <div
                role="group"
                aria-label="Visualizer sensitivity"
                className="hidden lg:flex items-center gap-1 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-1"
              >
                <SlidersHorizontal size={13} className="mx-2 text-[var(--luma-muted)]" />
                {(["calm", "balanced", "overdrive"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setGain(level)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                      gain === level
                        ? "bg-[var(--luma-surface-hover)] text-[var(--luma-lime)]"
                        : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNowPlaying();
                }}
                className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
              >
                <Mic2 size={14} />
                <span>Open Player View</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close frequency visualizer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)]"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {/* Center Interactive Visualizer Stage */}
          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-5 py-4 sm:py-6">
            {effectiveMode === "spectrum" && (
              <div className="flex w-full flex-col items-center gap-5">
                <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-5">
                  <CoverArt
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    className={`h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl border border-[var(--luma-border)] shadow-2xl transition-transform duration-300 ${
                      isPlaying ? "scale-100" : "scale-95 opacity-85"
                    }`}
                  />
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
                      {currentTrack.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[var(--luma-muted)]">
                      {currentTrack.artist} · {currentTrack.album}
                    </p>
                    {activeLyric && (
                      <p className="pt-0.5 text-xs sm:text-sm italic text-[var(--luma-lime)]">
                        “{activeLyric.text}”
                      </p>
                    )}
                  </div>
                </div>

                {/* 44-Band Live luma-eq-bar Spectrum */}
                <div
                  onMouseLeave={() => setHoveredBand(null)}
                  className="flex h-48 sm:h-64 lg:h-72 w-full items-end gap-1 sm:gap-1.5 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)]/80 p-4 sm:p-6"
                >
                  {bands.map((band, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => setHoveredBand(idx)}
                      onClick={() => {
                        const targetSec = Math.round(
                          (idx / (BAND_COUNT - 1)) * currentTrack.durationSeconds
                        );
                        onSeek(targetSec);
                      }}
                      aria-label={`Frequency band ${idx + 1}, seek to ${formatDuration(
                        Math.round(
                          (idx / (BAND_COUNT - 1)) * currentTrack.durationSeconds
                        )
                      )}`}
                      className={`group flex h-full flex-1 items-end focus:outline-none ${
                        idx % 2 === 1 ? "hidden sm:flex" : "flex"
                      }`}
                    >
                      <span
                        className={`w-full rounded-t-md transition-[height,opacity] duration-200 ${
                          isPlaying ? "luma-eq-bar opacity-95" : "opacity-45"
                        }`}
                        style={{
                          height: `${
                            isPlaying
                              ? band.heightPct
                              : Math.max(12, Math.round(band.heightPct * 0.32))
                          }%`,
                          backgroundColor: getBandColor(idx, BAND_COUNT),
                          animationDuration: band.duration,
                          animationDelay: band.delay,
                          boxShadow:
                            hoveredBand === idx
                              ? "0 0 18px var(--luma-lime-glow)"
                              : undefined,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {effectiveMode === "radial" && (
              <div className="flex flex-col items-center gap-6 sm:gap-8">
                {/* Pure Orbital Ring with Cover Art — ZERO colliding text inside */}
                <div className="relative flex h-[270px] w-[270px] sm:h-[340px] sm:w-[340px] items-center justify-center">
                  {radialBands.map((band, idx) => {
                    const angle = (idx / radialBands.length) * 360;
                    const barHeight = isPlaying
                      ? Math.round(20 + band.heightPct * 0.44)
                      : 14;
                    return (
                      <div
                        key={idx}
                        className="pointer-events-none absolute left-1/2 top-1/2 origin-bottom hidden sm:block"
                        style={{
                          transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-96px)`,
                          height: `${barHeight}px`,
                          width: "5px",
                        }}
                      >
                        <span
                          className={`block h-full w-full rounded-full transition-all duration-200 ${
                            isPlaying ? "luma-eq-bar opacity-95" : "opacity-40"
                          }`}
                          style={{
                            backgroundColor: getBandColor(idx, radialBands.length),
                            animationDuration: band.duration,
                            animationDelay: band.delay,
                          }}
                        />
                      </div>
                    );
                  })}
                  {/* Mobile scaled ring */}
                  {radialBands.map((band, idx) => {
                    const angle = (idx / radialBands.length) * 360;
                    const barHeight = isPlaying
                      ? Math.round(14 + band.heightPct * 0.34)
                      : 10;
                    return (
                      <div
                        key={`mob-${idx}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 origin-bottom sm:hidden"
                        style={{
                          transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-74px)`,
                          height: `${barHeight}px`,
                          width: "4px",
                        }}
                      >
                        <span
                          className={`block h-full w-full rounded-full transition-all duration-200 ${
                            isPlaying ? "luma-eq-bar opacity-95" : "opacity-40"
                          }`}
                          style={{
                            backgroundColor: getBandColor(idx, radialBands.length),
                            animationDuration: band.duration,
                            animationDelay: band.delay,
                          }}
                        />
                      </div>
                    );
                  })}

                  <div
                    className={`relative z-10 h-32 w-32 sm:h-40 sm:w-40 overflow-hidden rounded-full border-2 border-[var(--luma-lime)]/70 shadow-2xl transition-transform duration-300 ${
                      isPlaying ? "scale-100" : "scale-95"
                    }`}
                    style={
                      isPlaying
                        ? { boxShadow: "0 0 32px var(--luma-lime-glow)" }
                        : undefined
                    }
                  >
                    <CoverArt
                      src={currentTrack.cover}
                      alt={currentTrack.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* Cleanly separated Track Info & Synced Lyric below the ring */}
                <div className="max-w-md px-4 text-center space-y-1.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
                    {currentTrack.title}
                  </h2>
                  <p className="text-sm text-[var(--luma-muted)]">
                    {currentTrack.artist} · {currentTrack.album}
                  </p>
                  {activeLyric && (
                    <p className="pt-1 text-xs sm:text-sm italic text-[var(--luma-lime)]">
                      “{activeLyric.text}”
                    </p>
                  )}
                </div>
              </div>
            )}

            {effectiveMode === "horizon" && (
              <div className="flex w-full flex-col items-center gap-5">
                <div
                  onMouseLeave={() => setHoveredBand(null)}
                  className="flex h-52 sm:h-64 lg:h-72 w-full flex-col justify-center gap-1 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)]/80 p-4 sm:p-6"
                >
                  {/* Top Half */}
                  <div className="flex h-1/2 items-end gap-1 sm:gap-1.5">
                    {bands.map((band, idx) => (
                      <div
                        key={`top-${idx}`}
                        onMouseEnter={() => setHoveredBand(idx)}
                        className={`h-full flex-1 items-end ${
                          idx % 2 === 1 ? "hidden sm:flex" : "flex"
                        }`}
                      >
                        <span
                          className={`w-full rounded-t-sm transition-all duration-200 ${
                            isPlaying ? "luma-eq-bar opacity-95" : "opacity-40"
                          }`}
                          style={{
                            height: `${isPlaying ? band.heightPct : 18}%`,
                            backgroundColor: getBandColor(idx, BAND_COUNT),
                            animationDuration: band.duration,
                            animationDelay: band.delay,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  {/* Reflected Bottom Half */}
                  <div className="flex h-1/2 items-start gap-1 sm:gap-1.5">
                    {bands.map((band, idx) => (
                      <div
                        key={`bot-${idx}`}
                        onMouseEnter={() => setHoveredBand(idx)}
                        className={`h-full flex-1 items-start ${
                          idx % 2 === 1 ? "hidden sm:flex" : "flex"
                        }`}
                      >
                        <span
                          className={`w-full rounded-b-sm transition-all duration-200 ${
                            isPlaying ? "luma-eq-bar opacity-45" : "opacity-20"
                          }`}
                          style={{
                            transformOrigin: "top",
                            height: `${
                              isPlaying ? Math.round(band.heightPct * 0.78) : 14
                            }%`,
                            backgroundColor: getBandColor(idx, BAND_COUNT),
                            animationDuration: band.duration,
                            animationDelay: band.delay,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-4 text-center space-y-1">
                  <p className="font-display text-lg sm:text-2xl font-bold text-[var(--luma-ink)]">
                    {activeLyric ? `“${activeLyric.text}”` : currentTrack.title}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--luma-muted)]">
                    {currentTrack.title} · {currentTrack.artist}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Interactive Transport Dock */}
          <footer className="relative z-10 mx-auto w-full max-w-4xl rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)]/95 px-4 py-3 sm:px-6 sm:py-3.5">
            <div className="flex flex-col gap-3">
              {/* Seek Bar */}
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular w-10 text-right text-[11px] text-[var(--luma-muted)]">
                  {formatDuration(progress)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={currentTrack.durationSeconds}
                  value={progress}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  aria-label="Seek track position"
                  className="flex-1 cursor-pointer accent-[var(--luma-lime)]"
                />
                <span className="font-mono-tabular w-10 text-[11px] text-[var(--luma-muted)]">
                  {currentTrack.duration}
                </span>
              </div>

              {/* Transport & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <HapticButton
                    pattern="heart"
                    onClick={onToggleLike}
                    aria-pressed={isLiked}
                    aria-label={isLiked ? "Unlike track" : "Like track"}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      isLiked
                        ? "border-[var(--luma-pink)] bg-[var(--luma-pink-soft)] text-[var(--luma-pink)]"
                        : "border-[var(--luma-border)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                    }`}
                  >
                    <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
                  </HapticButton>
                  <button
                    type="button"
                    onClick={onMatchBpm}
                    className="hidden xs:inline-flex sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-violet)] hover:text-[var(--luma-violet)] whitespace-nowrap shrink-0"
                  >
                    <Disc3 size={14} />
                    <span>Match {currentTrack.bpm} BPM</span>
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onStepTrack(-1)}
                    aria-label="Previous track"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                  >
                    <SkipBack size={16} />
                  </button>
                  <HapticButton
                    pattern="play"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] shadow-lg transition-transform hover:scale-105"
                  >
                    {isPlaying ? (
                      <Pause size={18} fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" className="translate-x-0.5" />
                    )}
                  </HapticButton>
                  <button
                    type="button"
                    onClick={() => onStepTrack(1)}
                    aria-label="Next track"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                  >
                    <SkipForward size={16} />
                  </button>
                </div>

                <div className="hidden md:flex items-center gap-2">
                  <Volume2 size={15} className="text-[var(--luma-muted)]" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => onVolumeChange(Number(e.target.value))}
                    aria-label="Visualizer volume control"
                    className="w-24 cursor-pointer accent-[var(--luma-lime)]"
                  />
                </div>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
