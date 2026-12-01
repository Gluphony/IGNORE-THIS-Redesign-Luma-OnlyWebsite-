import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  Disc3,
  Heart,
  ListPlus,
  Maximize2,
  Mic2,
  Pause,
  Play,
  Plus,
  Share2,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { motion } from "motion/react";
import { computeBandProfile, getBandColor } from "../lib/visualizer";
import type { Album, Track, VisualizerMode } from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";
import { formatDuration } from "./PlayerBar";

interface NowPlayingViewProps {
  currentTrack: Track;
  isPlaying: boolean;
  progress: number;
  volume: number;
  isLiked: boolean;
  visualizerMode: VisualizerMode;
  onChangeVisualizerMode: (mode: VisualizerMode) => void;
  onOpenFullscreenVisualizer: () => void;
  historyTracks: Track[];
  upNextTracks: Track[];
  recommendedAlbums: Album[];
  onBack: () => void;
  onTogglePlay: () => void;
  onStepTrack: (delta: number) => void;
  onSeek: (seconds: number) => void;
  onToggleLike: () => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onShareTrack: (track: Track) => void;
  onMatchBpm: () => void;
  onPlayTrack: (track: Track) => void;
  onOpenAlbum: (album: Album) => void;
  onViewAllAlbums: () => void;
  onOpenArtist: (artistName: string) => void;
}

export function NowPlayingView({
  currentTrack,
  isPlaying,
  progress,
  volume,
  isLiked,
  visualizerMode,
  onChangeVisualizerMode,
  onOpenFullscreenVisualizer,
  historyTracks,
  upNextTracks,
  recommendedAlbums,
  onBack,
  onTogglePlay,
  onStepTrack,
  onSeek,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onShareTrack,
  onMatchBpm,
  onPlayTrack,
  onOpenAlbum,
  onViewAllAlbums,
  onOpenArtist,
}: NowPlayingViewProps) {
  const [followingLyrics, setFollowingLyrics] = useState(true);
  const activeLineRef = useRef<HTMLButtonElement>(null);

  const lines = currentTrack.lyrics;
  let activeLineIndex = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (progress >= lines[i].time) activeLineIndex = i;
  }

  useEffect(() => {
    if (followingLyrics && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeLineIndex, followingLyrics]);

  const pct =
    currentTrack.durationSeconds > 0
      ? Math.min(100, (progress / currentTrack.durationSeconds) * 100)
      : 0;

  const spectrumBands = useMemo(
    () =>
      Array.from({ length: 32 }, (_, idx) =>
        computeBandProfile(
          idx,
          32,
          progress,
          currentTrack.bpm,
          currentTrack.rootMidi,
          volume,
          1.0
        )
      ),
    [currentTrack.bpm, currentTrack.rootMidi, progress, volume]
  );

  const radialBands = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) =>
        computeBandProfile(
          idx,
          24,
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
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Artwork-Led Now Playing Stage */}
      <section
        aria-label="Now playing"
        className="relative overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <CoverArt
            src={currentTrack.cover}
            alt=""
            className="h-full w-full scale-110 object-cover opacity-[0.14] blur-2xl saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--luma-surface)] via-[var(--luma-surface)]/85 to-[var(--luma-surface)]/70" />
        </div>

        {/* Top Header Row: Back + Player Visual Mode Switcher */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--luma-muted)] hover:text-[var(--luma-ink)] transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft size={15} />
            <span>Back to browse</span>
          </button>

          <div className="flex max-w-full flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Player visual mode"
              className="luma-scroll inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)]/90 p-0.5"
            >
              {(
                [
                  { id: "standard", label: "Standard" },
                  { id: "spectrum", label: "Spectrum" },
                  { id: "radial", label: "Radial" },
                  { id: "horizon", label: "Horizon" },
                ] as const
              ).map((m) => {
                const active = visualizerMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeVisualizerMode(m.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                        : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenFullscreenVisualizer}
              aria-label="Expand full-screen visualizer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 text-[11px] font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              <Maximize2 size={12} />
              <span className="hidden sm:inline">Full screen</span>
            </button>
          </div>
        </div>

        {/* Player Core Stage */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr] items-center gap-6 lg:gap-10">
          {/* Left Stage: transforms between Square Cover & Radial Orbital Visualizer */}
          {visualizerMode === "radial" ? (
            <div className="relative mx-auto flex h-[228px] w-[228px] sm:h-[248px] sm:w-[248px] lg:h-[270px] lg:w-[270px] max-w-full items-center justify-center">
              {radialBands.map((band, idx) => {
                const angle = (idx / radialBands.length) * 360;
                const barHeight = isPlaying
                  ? Math.round(14 + band.heightPct * 0.28)
                  : 10;
                return (
                  <div
                    key={idx}
                    className="pointer-events-none absolute left-1/2 top-1/2 origin-bottom"
                    style={{
                      transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-76px)`,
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
                className="relative z-10 h-32 w-32 lg:h-36 lg:w-36 overflow-hidden rounded-full border-2 border-[var(--luma-lime)]/70 shadow-2xl"
                style={
                  isPlaying
                    ? { boxShadow: "0 0 28px var(--luma-lime-glow)" }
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
          ) : (
            <div className="relative mx-auto aspect-square w-full max-w-[240px] lg:max-w-[280px] overflow-hidden rounded-xl border border-[var(--luma-border)] shadow-2xl">
              <CoverArt
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="h-full w-full"
              />
              <div className="absolute bottom-3 right-3 flex h-9 items-center gap-1 rounded-lg border border-white/15 bg-black/75 px-3 backdrop-blur-md">
                <span className={`w-0.5 rounded-full bg-white ${isPlaying ? "luma-eq-bar h-3.5" : "h-2"}`} />
                <span className={`w-0.5 rounded-full bg-white ${isPlaying ? "luma-eq-bar h-4" : "h-3"}`} />
                <span className={`w-0.5 rounded-full bg-white ${isPlaying ? "luma-eq-bar h-2.5" : "h-2"}`} />
                <span className={`w-0.5 rounded-full bg-white ${isPlaying ? "luma-eq-bar h-4" : "h-3.5"}`} />
                <span className={`w-0.5 rounded-full bg-white ${isPlaying ? "luma-eq-bar h-3" : "h-2"}`} />
              </div>
            </div>
          )}

          {/* Right Track Copy + Transport + Scrubber + Mode Spectrum */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <div className="space-y-1.5 text-center md:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--luma-muted)]">
                Now playing
              </p>
              <h1
                className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] tracking-tight text-[var(--luma-ink)]"
                style={{ textWrap: "balance" }}
              >
                {currentTrack.title}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-0.5 pt-0.5 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => onOpenArtist(currentTrack.artist)}
                  className="font-semibold text-[var(--luma-ink)] hover:text-[var(--luma-lime)] transition-colors"
                >
                  {currentTrack.artist}
                </button>
                <span className="text-[var(--luma-muted)]" aria-hidden="true">·</span>
                <span className="text-[var(--luma-muted)]">
                  {currentTrack.album} ({currentTrack.year})
                </span>
              </div>
            </div>

            {/* Transport Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <HapticButton
                pattern="heart"
                onClick={onToggleLike}
                aria-label={isLiked ? "Unlike track" : "Like track"}
                aria-pressed={isLiked}
                className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                  isLiked
                    ? "border-[var(--luma-pink)] bg-[var(--luma-pink-soft)] text-[var(--luma-pink)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                }`}
              >
                <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
              </HapticButton>

              <button
                type="button"
                onClick={() => onShareTrack(currentTrack)}
                aria-label="Share track"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
              >
                <Share2 size={16} />
              </button>

              <button
                type="button"
                onClick={() => onStepTrack(-1)}
                aria-label="Previous track"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
              >
                <SkipBack size={16} fill="currentColor" />
              </button>

              <HapticButton
                pattern="play"
                onClick={onTogglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#08090a] shadow-lg transition-transform hover:scale-105"
              >
                {isPlaying ? (
                  <Pause size={19} fill="currentColor" />
                ) : (
                  <Play size={19} fill="currentColor" className="translate-x-0.5" />
                )}
              </HapticButton>

              <button
                type="button"
                onClick={() => onStepTrack(1)}
                aria-label="Next track"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
              >
                <SkipForward size={16} fill="currentColor" />
              </button>

              <button
                type="button"
                onClick={() => onAddToQueue(currentTrack)}
                aria-label="Add to queue"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)] hover:text-[var(--luma-lime)]"
              >
                <ListPlus size={16} />
              </button>

              <button
                type="button"
                onClick={() => onAddToPlaylist(currentTrack)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3.5 text-xs font-semibold text-[var(--luma-ink)] hover:border-[var(--luma-lime)] whitespace-nowrap shrink-0"
              >
                <Plus size={14} />
                <span>Add to playlist</span>
              </button>
            </div>

            {/* Inline Scrubber */}
            <div className="space-y-1.5 pt-1">
              <div className="relative flex h-4 items-center">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--luma-border)]">
                  <div
                    className="h-full rounded-full bg-[var(--luma-ink)]/75"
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
                  aria-label="Track progress"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
              <div className="flex justify-between font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                <span>{formatDuration(progress)}</span>
                <span>{currentTrack.bpm} BPM · {currentTrack.genre}</span>
                <span>{currentTrack.duration}</span>
              </div>
            </div>

            {/* Adaptive Visual Spectrum Strip reacting to mode */}
            {visualizerMode === "horizon" ? (
              <div
                aria-label="Horizon frequency wave"
                className="flex h-16 flex-col justify-center gap-0.5 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-2"
              >
                <div className="flex h-1/2 items-end gap-1">
                  {spectrumBands.map((band, idx) => (
                    <div key={`ht-${idx}`} className="flex h-full flex-1 items-end">
                      <span
                        className={`w-full rounded-t-sm ${
                          isPlaying ? "luma-eq-bar opacity-95" : "opacity-40"
                        }`}
                        style={{
                          height: `${isPlaying ? band.heightPct : 22}%`,
                          backgroundColor: getBandColor(idx, spectrumBands.length),
                          animationDuration: band.duration,
                          animationDelay: band.delay,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex h-1/2 items-start gap-1">
                  {spectrumBands.map((band, idx) => (
                    <div key={`hb-${idx}`} className="flex h-full flex-1 items-start">
                      <span
                        className={`w-full rounded-b-sm ${
                          isPlaying ? "luma-eq-bar opacity-45" : "opacity-20"
                        }`}
                        style={{
                          transformOrigin: "top",
                          height: `${isPlaying ? Math.round(band.heightPct * 0.72) : 16}%`,
                          backgroundColor: getBandColor(idx, spectrumBands.length),
                          animationDuration: band.duration,
                          animationDelay: band.delay,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : visualizerMode === "spectrum" ? (
              <div
                aria-label="Live frequency analyzer"
                className="flex h-14 items-end gap-1 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-2"
              >
                {spectrumBands.map((band, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onSeek(
                        Math.round(
                          (idx / (spectrumBands.length - 1)) *
                            currentTrack.durationSeconds
                        )
                      )
                    }
                    aria-label={`Jump to ${Math.round((idx / 31) * 100)}%`}
                    className="flex h-full flex-1 items-end"
                  >
                    <span
                      className={`w-full rounded-t-sm transition-all duration-200 ${
                        isPlaying ? "luma-eq-bar opacity-95" : "opacity-45"
                      }`}
                      style={{
                        height: `${isPlaying ? band.heightPct : 24}%`,
                        backgroundColor: getBandColor(idx, spectrumBands.length),
                        animationDuration: band.duration,
                        animationDelay: band.delay,
                      }}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div
                aria-label="Interactive frequency progress spectrum"
                className="flex h-7 items-end gap-1"
              >
                {Array.from({ length: 28 }).map((_, idx) => {
                  const barProgress = (idx / 27) * 100;
                  const passed = barProgress <= pct;
                  const baseWave =
                    35 +
                    Math.abs(
                      Math.sin(
                        (idx + 1) * 0.72 +
                          (isPlaying ? progress * (currentTrack.bpm / 90) : 0.4)
                      )
                    ) *
                      65;
                  const heightPct = isPlaying
                    ? Math.round(baseWave)
                    : Math.round(28 + (idx % 4) * 14);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        onSeek(Math.round((idx / 27) * currentTrack.durationSeconds))
                      }
                      aria-label={`Jump to ${Math.round((idx / 27) * 100)}%`}
                      className="flex h-full flex-1 items-end"
                    >
                      <span
                        className={`w-full rounded-sm transition-all duration-200 ${
                          passed
                            ? "bg-[var(--luma-lime)]"
                            : "bg-[var(--luma-border)] hover:bg-[var(--luma-violet)]"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Lyrics + Listening Sequence Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-5">
        {/* Lyrics Card */}
        <section
          aria-label="Lyrics"
          className="flex flex-col overflow-hidden rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--luma-border)] px-5 sm:px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
                Lyrics
              </h2>
              <p className="text-xs text-[var(--luma-muted)]">
                {currentTrack.title} · {currentTrack.artist}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setFollowingLyrics((v) => !v)}
              aria-pressed={followingLyrics}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                followingLyrics
                  ? "bg-white text-[#08090a]"
                  : "border border-[var(--luma-border)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
              }`}
            >
              <Mic2 size={13} />
              <span>{followingLyrics ? "Following" : "Follow"}</span>
            </button>
          </div>

          <div className="lyrics-mask luma-scroll h-[320px] sm:h-[380px] lg:h-[430px] overflow-y-auto px-5 sm:px-6 py-6 space-y-3.5">
            {lines.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-[var(--luma-muted)]">
                <Mic2 size={24} className="mb-2 opacity-60" />
                <p className="text-sm font-medium text-[var(--luma-ink)]">
                  Instrumental or local recording
                </p>
                <p className="text-xs">
                  No timed lyrics available for this track.
                </p>
              </div>
            ) : (
              lines.map((line, idx) => {
                const isActive = idx === activeLineIndex;
                return (
                  <button
                    key={`${line.time}-${idx}`}
                    ref={isActive ? activeLineRef : undefined}
                    type="button"
                    onClick={() => onSeek(line.time)}
                    className={`block w-full text-left font-display text-base sm:text-xl leading-relaxed transition-colors duration-150 ${
                      isActive
                        ? "font-bold text-[var(--luma-ink)]"
                        : "font-medium text-[var(--luma-muted)]/55 hover:text-[var(--luma-ink)]"
                    }`}
                  >
                    {line.text}
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Listening Sequence Card */}
        <section
          aria-label="Listening sequence"
          className="flex flex-col overflow-hidden rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--luma-border)] px-5 py-4">
            <h2 className="font-display text-base font-bold text-[var(--luma-ink)]">
              Listening sequence
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onMatchBpm}
                title={`Queue tracks closest to ${currentTrack.bpm} BPM`}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--luma-lime)] hover:border-[var(--luma-lime)] transition-colors whitespace-nowrap shrink-0"
              >
                <Disc3 size={12} />
                <span>Match BPM</span>
              </button>
              <span className="font-mono-tabular rounded-md border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-1 text-[11px] text-[var(--luma-muted)] whitespace-nowrap shrink-0">
                {upNextTracks.length} up next
              </span>
            </div>
          </div>

          <div className="luma-scroll h-[320px] sm:h-[380px] lg:h-[430px] overflow-y-auto p-4 space-y-5">
            {/* Inline Now Playing card */}
            <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] p-3">
              <div className="flex items-center gap-3">
                <CoverArt
                  src={currentTrack.cover}
                  alt={currentTrack.title}
                  className="h-11 w-11 shrink-0 rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--luma-muted)]">
                    Now playing
                  </p>
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                    {currentTrack.title}
                  </p>
                  <p className="font-mono-tabular truncate text-[11px] text-[var(--luma-muted)]">
                    {currentTrack.artist} · {formatDuration(progress)} / {currentTrack.duration}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="text-[var(--luma-ink)]"
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                </button>
              </div>
              <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[var(--luma-border)]">
                <div
                  className="h-full rounded-full bg-[var(--luma-lime)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {/* Previously Played */}
            {historyTracks.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--luma-muted)]">
                  Previously played
                </p>
                <div className="space-y-1">
                  {historyTracks.slice(0, 4).map((track, idx) => (
                    <button
                      key={`seq-hist-${track.id}-${idx}`}
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                    >
                      <span className="font-mono-tabular w-5 text-[11px] text-[var(--luma-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <CoverArt
                        src={track.cover}
                        alt={track.title}
                        className="h-9 w-9 shrink-0 rounded"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--luma-ink)]">
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--luma-muted)]">
                          {track.artist} · History
                        </p>
                      </div>
                      <SkipBack size={13} className="shrink-0 text-[var(--luma-muted)]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Up Next */}
            {upNextTracks.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--luma-muted)]">
                  Up next
                </p>
                <div className="space-y-1">
                  {upNextTracks.map((track, idx) => (
                    <button
                      key={`seq-next-${track.id}-${idx}`}
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                    >
                      <span className="font-mono-tabular w-5 text-[11px] text-[var(--luma-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <CoverArt
                        src={track.cover}
                        alt={track.title}
                        className="h-9 w-9 shrink-0 rounded"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[var(--luma-ink)]">
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--luma-muted)]">
                          {track.artist}
                        </p>
                      </div>
                      <Play size={13} className="shrink-0 text-[var(--luma-lime)]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 3. Recommended Albums Row */}
      <section aria-label="Recommended albums" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--luma-ink)]">
            Recommended albums
          </h2>
          <button
            type="button"
            onClick={onViewAllAlbums}
            className="text-xs font-semibold text-[var(--luma-muted)] hover:text-[var(--luma-lime)] transition-colors"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {recommendedAlbums.slice(0, 6).map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => onOpenAlbum(album)}
              className="group text-left"
            >
              <div className="mb-2.5 aspect-square overflow-hidden rounded-lg bg-[var(--luma-surface)]">
                <CoverArt
                  src={album.cover}
                  alt={album.title}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <p className="truncate text-sm font-semibold text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)] transition-colors">
                {album.title}
              </p>
              <p className="truncate text-xs text-[var(--luma-muted)]">
                {album.artist}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
