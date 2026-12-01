import { useMemo, useRef, useState, type RefObject } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Globe,
  Heart,
  ListMusic,
  ListPlus,
  Mic2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Shuffle,
  SkipForward,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { computeBandProfile, getBandColor } from "../lib/visualizer";
import type {
  Album,
  ArtistProfile,
  ListenerProfile,
  MoodCategory,
  NavSection,
  Track,
  VisualizerMode,
} from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";

interface BrowseViewProps {
  featuredTrack: Track;
  isPlaying: boolean;
  progress: number;
  isFeaturedLiked: boolean;
  visualizerMode: VisualizerMode;
  onChangeVisualizerMode: (mode: VisualizerMode) => void;
  likedIds: Set<string>;
  recentTracks: Track[];
  upNextTrack?: Track;
  likedCount: number;
  playlistsCount: number;
  communityCount: number;
  moods: MoodCategory[];
  selectedMoodId: string;
  allTracks: Track[];
  albums: Album[];
  artists: ArtistProfile[];
  activeProfile: ListenerProfile;
  onSelectMood: (id: string) => void;
  onPlayTrack: (track: Track) => void;
  onPlaySequence: (tracks: Track[]) => void;
  onPlayAlbum: (album: Album) => void;
  onOpenAlbum: (album: Album) => void;
  onTogglePlayFeatured: () => void;
  onNextTrack: () => void;
  onSeek: (seconds: number) => void;
  onToggleLike: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onMatchBpm: () => void;
  onOpenLyrics: () => void;
  onOpenArtist: (artistName: string) => void;
  onNavigate: (nav: NavSection) => void;
  onStartRadio: (trackIds: string[]) => void;
  onAddToPlaylist: (track: Track) => void;
}

const WAVE_BARS = [
  0.38, 0.62, 0.52, 0.85, 0.48, 0.72, 0.94, 0.58, 0.42, 0.76, 0.66, 0.88, 0.54,
  0.68, 0.92, 0.46, 0.74, 0.6, 0.84, 0.5, 0.78, 0.44, 0.64, 0.86, 0.56, 0.7,
  0.48, 0.36, 0.62, 0.8, 0.52, 0.4,
];

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function rotateArray<T>(items: T[], offset: number): T[] {
  if (items.length === 0) return items;
  const shift = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

export function BrowseView({
  featuredTrack,
  isPlaying,
  progress,
  isFeaturedLiked,
  visualizerMode,
  onChangeVisualizerMode,
  likedIds,
  recentTracks,
  upNextTrack,
  likedCount,
  playlistsCount,
  communityCount,
  moods,
  selectedMoodId,
  allTracks,
  albums,
  artists,
  activeProfile,
  onSelectMood,
  onPlayTrack,
  onPlaySequence,
  onPlayAlbum,
  onOpenAlbum,
  onTogglePlayFeatured,
  onNextTrack,
  onSeek,
  onToggleLike,
  onAddToQueue,
  onMatchBpm,
  onOpenLyrics,
  onOpenArtist,
  onNavigate,
  onStartRadio,
  onAddToPlaylist,
}: BrowseViewProps) {
  const [targetBpm, setTargetBpm] = useState<number>(() => featuredTrack.bpm || 96);
  const [suggestedExpanded, setSuggestedExpanded] = useState(false);
  const [activeMixId, setActiveMixId] = useState<string | null>(null);
  const [mixSliceOffset, setMixSliceOffset] = useState(0);

  const suggestedScrollRef = useRef<HTMLDivElement | null>(null);
  const moodScrollRef = useRef<HTMLDivElement | null>(null);

  const activeMood = moods.find((m) => m.id === selectedMoodId) || moods[0];
  const moodTracks = activeMood.trackIds
    .map((id) => allTracks.find((t) => t.id === id))
    .filter((t): t is Track => Boolean(t));

  const progressRatio =
    featuredTrack.durationSeconds > 0
      ? Math.min(1, Math.max(0, progress / featuredTrack.durationSeconds))
      : 0;

  const favoriteCovers = useMemo(() => {
    const liked = allTracks.filter((t) => likedIds.has(t.id));
    const pool = liked.length >= 3 ? liked : allTracks;
    return pool.slice(0, 3).map((t) => t.cover);
  }, [allTracks, likedIds]);

  const dailyMixes = useMemo(() => {
    const recentIds = new Set(recentTracks.slice(0, 6).map((t) => t.id));
    const olderPool = allTracks.filter((t) => !recentIds.has(t.id));
    const backInRotation = rotateArray(
      olderPool.length >= 6 ? olderPool : allTracks,
      mixSliceOffset
    ).slice(0, 12);

    const mostPlayed = rotateArray(
      [...allTracks].sort((a, b) => b.plays - a.plays),
      mixSliceOffset
    ).slice(0, 12);

    const madeForYou = rotateArray(
      [...allTracks].sort((a, b) => b.year - a.year || a.plays - b.plays),
      mixSliceOffset
    ).slice(0, 11);

    return [
      {
        id: "back-in-rotation",
        kicker: "Earlier in rotation",
        title: "Back in rotation",
        description: "Older plays outside your recent rotation.",
        tracks: backInRotation,
      },
      {
        id: "most-played",
        kicker: "Repeat favorites",
        title: "Most played",
        description: "The tracks you return to most, rotated daily.",
        tracks: mostPlayed,
      },
      {
        id: "made-for-you",
        kicker: "Curated for you",
        title: "Made for you",
        description: "Fresh picks shaped by your listening profile.",
        tracks: madeForYou,
      },
    ];
  }, [allTracks, mixSliceOffset, recentTracks]);

  const expandedMix = useMemo(
    () => dailyMixes.find((m) => m.id === activeMixId) || null,
    [activeMixId, dailyMixes]
  );

  const mixLabTracks = useMemo(() => {
    return [...allTracks]
      .sort(
        (a, b) =>
          Math.abs(a.bpm - targetBpm) - Math.abs(b.bpm - targetBpm) ||
          b.plays - a.plays
      )
      .slice(0, 3);
  }, [allTracks, targetBpm]);

  const handleArtistQuickPlay = (artistName: string) => {
    const artistTracks = allTracks.filter((t) =>
      t.artist.toLowerCase().includes(artistName.toLowerCase())
    );
    if (artistTracks.length > 0) {
      onPlaySequence(artistTracks);
    } else {
      onOpenArtist(artistName);
    }
  };

  const scrollContainer = (
    ref: RefObject<HTMLDivElement | null>,
    direction: -1 | 1
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: direction * 380, behavior: "smooth" });
  };

  return (
    <div className="space-y-10 sm:space-y-14 pb-8">
      {/* 1. Editorial Header + Artwork-Anchored Focus Stage */}
      <section aria-label="Featured playback" className="space-y-5 sm:space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
              {getGreeting()}, {activeProfile.name}
            </h1>
            <p className="font-mono-tabular text-xs text-[var(--luma-muted)]">
              {allTracks.length} tracks · {albums.length} albums · {playlistsCount} playlists
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("Albums")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 text-xs font-medium text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              <Disc3 size={13} />
              <span>Albums</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onPlaySequence([...allTracks].sort(() => Math.random() - 0.5))
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              <Shuffle size={13} />
              <span>Shuffle library</span>
            </button>
          </div>
        </header>

        {/* Artwork-Led Hero Banner (Zero Neon Blobs) */}
        <div className="relative overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 sm:p-6 lg:p-8">
          {/* Subtle blurred cover art ambient backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <CoverArt
              src={featuredTrack.cover}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-[0.14] blur-2xl saturate-125"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--luma-surface)] via-[var(--luma-surface)]/85 to-[var(--luma-surface)]/65" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-5 sm:gap-6 lg:gap-8">
            {/* Artwork or Radial Stage */}
            {visualizerMode === "radial" ? (
              <button
                type="button"
                onClick={onOpenLyrics}
                aria-label={`Open Now Playing for ${featuredTrack.title}`}
                className="relative mx-auto md:mx-0 flex h-36 w-36 sm:h-40 sm:w-40 shrink-0 items-center justify-center rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)]/75"
              >
                {Array.from({ length: 20 }).map((_, idx) => {
                  const angle = (idx / 20) * 360;
                  const band = computeBandProfile(
                    idx,
                    20,
                    progress,
                    featuredTrack.bpm,
                    featuredTrack.rootMidi,
                    0.85,
                    0.95
                  );
                  const barHeight = isPlaying
                    ? Math.round(9 + band.heightPct * 0.17)
                    : 7;
                  return (
                    <div
                      key={idx}
                      className="pointer-events-none absolute left-1/2 top-1/2 origin-bottom"
                      style={{
                        transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-46px)`,
                        height: `${barHeight}px`,
                        width: "3px",
                      }}
                    >
                      <span
                        className={`block h-full w-full rounded-sm ${
                          isPlaying ? "luma-eq-bar opacity-95" : "opacity-40"
                        }`}
                        style={{
                          backgroundColor: getBandColor(idx, 20),
                          animationDuration: band.duration,
                          animationDelay: band.delay,
                        }}
                      />
                    </div>
                  );
                })}
                <div className="relative z-10 h-20 w-20 overflow-hidden rounded-full border border-[var(--luma-lime)]/70 shadow-lg">
                  <CoverArt
                    src={featuredTrack.cover}
                    alt={featuredTrack.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLyrics}
                aria-label={`Open Now Playing for ${featuredTrack.title}`}
                className="group relative mx-auto md:mx-0 h-36 w-36 sm:h-40 sm:w-40 shrink-0 overflow-hidden rounded-lg border border-[var(--luma-border)] shadow-lg"
              >
                <CoverArt
                  src={featuredTrack.cover}
                  alt={featuredTrack.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {isPlaying && (
                  <span className="absolute bottom-2 right-2 flex h-6 items-end gap-0.5 rounded-md bg-black/75 px-2 py-1.5 backdrop-blur-xs">
                    <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                    <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                    <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                  </span>
                )}
              </button>
            )}

            {/* Main Copy, Responsive Controls & Waveform Scrubber */}
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-xs font-medium text-[var(--luma-muted)]">
                  Continue listening
                </span>

                <div
                  role="tablist"
                  aria-label="Dashboard player visual mode"
                  className="luma-scroll inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)]/85 p-0.5"
                >
                  {(["standard", "spectrum", "radial", "horizon"] as const).map((m) => {
                    const active = visualizerMode === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChangeVisualizerMode(m)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? "bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                            : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0 space-y-1 text-center md:text-left">
                <h2 className="truncate font-display text-xl sm:text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
                  {featuredTrack.title}
                </h2>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-0.5 text-xs sm:text-sm text-[var(--luma-muted)]">
                  <button
                    type="button"
                    onClick={() => onOpenArtist(featuredTrack.artist)}
                    className="font-medium text-[var(--luma-ink)] hover:text-[var(--luma-lime)] transition-colors"
                  >
                    {featuredTrack.artist}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[200px] sm:max-w-none">{featuredTrack.album}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{featuredTrack.bpm} BPM</span>
                </div>
              </div>

              {/* Wrapping Responsive Controls + Full-Width Waveform Scrubber */}
              <div className="flex flex-col lg:flex-row lg:items-center gap-3.5 pt-1">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 shrink-0">
                  <HapticButton
                    pattern="play"
                    onClick={onTogglePlayFeatured}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)] transition-colors hover:brightness-95 whitespace-nowrap shrink-0"
                  >
                    {isPlaying ? (
                      <>
                        <Pause size={14} fill="currentColor" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play size={14} fill="currentColor" />
                        <span>Resume</span>
                      </>
                    )}
                  </HapticButton>

                  <HapticButton
                    pattern="heart"
                    onClick={() => onToggleLike(featuredTrack.id)}
                    aria-label={isFeaturedLiked ? "Unlike track" : "Like track"}
                    aria-pressed={isFeaturedLiked}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors shrink-0 ${
                      isFeaturedLiked
                        ? "border-[var(--luma-pink)] bg-[var(--luma-pink-soft)] text-[var(--luma-pink)]"
                        : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                    }`}
                  >
                    <Heart size={15} fill={isFeaturedLiked ? "currentColor" : "none"} />
                  </HapticButton>

                  <button
                    type="button"
                    onClick={onNextTrack}
                    aria-label={
                      upNextTrack ? `Next: ${upNextTrack.title}` : "Next track"
                    }
                    title={upNextTrack ? `Up next: ${upNextTrack.title}` : "Next track"}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)] shrink-0"
                  >
                    <SkipForward size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenLyrics}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3.5 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
                  >
                    <Mic2 size={13} />
                    <span>Open player</span>
                  </button>
                </div>

                {/* Full-Width Adaptive Scrubber */}
                <div className="flex flex-1 min-w-0 items-center gap-3">
                  <div
                    className="flex h-8 flex-1 min-w-0 items-end gap-0.5 sm:gap-1"
                    role="group"
                    aria-label="Seek featured track"
                  >
                    {WAVE_BARS.map((height, idx) => {
                      const ratio = (idx + 0.5) / WAVE_BARS.length;
                      const passed = ratio <= progressRatio;
                      const seekTarget = Math.round(
                        (idx / (WAVE_BARS.length - 1)) * featuredTrack.durationSeconds
                      );
                      const band = computeBandProfile(
                        idx,
                        WAVE_BARS.length,
                        progress,
                        featuredTrack.bpm,
                        featuredTrack.rootMidi,
                        0.85,
                        0.95
                      );
                      const activeBar =
                        visualizerMode === "spectrum" || visualizerMode === "horizon";
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onSeek(seekTarget)}
                          aria-label={`Seek to ${formatTime(seekTarget)}`}
                          className="flex h-full flex-1 min-w-0 items-end py-0.5 focus:outline-none"
                        >
                          <span
                            className={`block w-full rounded-[2px] transition-colors ${
                              activeBar
                                ? isPlaying
                                  ? "luma-eq-bar opacity-95"
                                  : "opacity-45"
                                : passed
                                ? "bg-[var(--luma-lime)]"
                                : "bg-[var(--luma-border)] hover:bg-[var(--luma-muted)]/60"
                            }`}
                            style={
                              activeBar
                                ? {
                                    height: `${
                                      isPlaying ? band.heightPct : Math.round(height * 52)
                                    }%`,
                                    backgroundColor: getBandColor(idx, WAVE_BARS.length),
                                    animationDuration: band.duration,
                                    animationDelay: band.delay,
                                  }
                                : { height: `${Math.round(height * 100)}%` }
                            }
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--luma-muted)] whitespace-nowrap shrink-0">
                    {formatTime(progress)} / {featuredTrack.duration}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Recently Played — Clean Open List */}
      <section aria-label="Recently played" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--luma-border)] pb-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--luma-ink)]">
            Recently played
          </h2>
          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigate("Favorite Songs")}
              className="hidden sm:inline-flex items-center gap-1.5 text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-pink)] whitespace-nowrap"
            >
              <Heart size={13} />
              <span>{likedCount} favorites</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("Community")}
              className="hidden sm:inline-flex items-center gap-1.5 text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-lime)] whitespace-nowrap"
            >
              <Globe size={13} />
              <span>{communityCount} community mixes</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("Recently Played")}
              className="inline-flex items-center gap-1 font-semibold text-[var(--luma-ink)] transition-colors hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1">
          {recentTracks.slice(0, 6).map((track) => {
            const active = track.id === featuredTrack.id;
            return (
              <div
                key={track.id}
                className={`group flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors ${
                  active
                    ? "bg-[var(--luma-surface)]"
                    : "hover:bg-[var(--luma-surface)]/75"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md">
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-semibold ${
                        active ? "text-[var(--luma-lime)]" : "text-[var(--luma-ink)]"
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-[var(--luma-muted)]">
                      {track.artist}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAddToQueue(track)}
                    aria-label={`Add ${track.title} to queue`}
                    className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] opacity-0 transition-opacity group-hover:opacity-100 hover:text-[var(--luma-ink)]"
                  >
                    <ListPlus size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={active && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-md transition-opacity ${
                      active
                        ? "opacity-100 text-[var(--luma-lime)]"
                        : "opacity-90 lg:opacity-0 text-[var(--luma-ink)] lg:group-hover:opacity-100 hover:text-[var(--luma-lime)]"
                    }`}
                  >
                    {active && isPlaying ? (
                      <Pause size={14} fill="currentColor" />
                    ) : (
                      <Play size={14} fill="currentColor" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Suggested for you — Open Artwork Shelf */}
      <section aria-label="Suggested songs" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--luma-ink)]">
              Suggested for you
            </h2>
            <button
              type="button"
              onClick={() => onPlaySequence(allTracks)}
              className="text-xs font-medium text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-lime)]"
            >
              Play all
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!suggestedExpanded && (
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollContainer(suggestedScrollRef, -1)}
                  aria-label="Scroll suggested songs left"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)]"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollContainer(suggestedScrollRef, 1)}
                  aria-label="Scroll suggested songs right"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)]"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSuggestedExpanded((v) => !v)}
              className="inline-flex items-center gap-1 pl-1 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:text-[var(--luma-lime)]"
            >
              <span>
                {suggestedExpanded
                  ? "Show shelf"
                  : `See all (${allTracks.length})`}
              </span>
              <ChevronRight
                size={14}
                className={`transition-transform ${suggestedExpanded ? "-rotate-90" : ""}`}
              />
            </button>
          </div>
        </div>

        <div
          ref={suggestedScrollRef}
          className={
            suggestedExpanded
              ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5"
              : "luma-scroll flex gap-4 sm:gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
          }
        >
          {allTracks.map((track) => {
            const isCurrent = track.id === featuredTrack.id;
            const liked = likedIds.has(track.id);
            return (
              <div
                key={track.id}
                className={`group shrink-0 snap-start ${
                  suggestedExpanded
                    ? "w-full"
                    : "w-[42vw] min-w-[146px] max-w-[180px] sm:w-[176px] lg:w-[192px]"
                }`}
              >
                <div className="relative mb-2.5 aspect-square overflow-hidden rounded-lg bg-[var(--luma-surface)]">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={`Play ${track.title}`}
                    className="block h-full w-full"
                  >
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                    <HapticButton
                      pattern="heart"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
                      aria-pressed={liked}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg bg-black/75 backdrop-blur-xs transition-opacity ${
                        liked
                          ? "opacity-100 text-[var(--luma-pink)]"
                          : "opacity-90 lg:opacity-0 text-white lg:group-hover:opacity-100 hover:text-[var(--luma-pink)]"
                      }`}
                    >
                      <Heart size={13} fill={liked ? "currentColor" : "none"} />
                    </HapticButton>
                    <HapticButton
                      pattern="play"
                      onClick={() => onPlayTrack(track)}
                      aria-label={`Play ${track.title}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 ${
                        isCurrent && isPlaying
                          ? "opacity-100 bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                          : "opacity-95 lg:opacity-0 lg:group-hover:opacity-100 bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                      }`}
                    >
                      {isCurrent && isPlaying ? (
                        <Pause size={13} fill="currentColor" />
                      ) : (
                        <Play size={13} fill="currentColor" className="translate-x-0.5" />
                      )}
                    </HapticButton>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className="block w-full text-left"
                >
                  <p
                    className={`truncate text-sm font-semibold ${
                      isCurrent ? "text-[var(--luma-lime)]" : "text-[var(--luma-ink)]"
                    }`}
                  >
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {track.artist}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Made for you — Flat Editorial Mix Strip */}
      <section aria-label="Your daily mixes" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--luma-ink)]">
              Made for you
            </h2>
            <p className="text-xs text-[var(--luma-muted)]">
              Daily listening mixes tailored to your rotation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMixSliceOffset((o) => o + 1)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3 text-xs font-medium text-[var(--luma-muted)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-ink)] whitespace-nowrap shrink-0"
          >
            <RefreshCw size={12} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {dailyMixes.map((mix) => {
            const isOpen = activeMixId === mix.id;
            return (
              <div
                key={mix.id}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:p-5 transition-colors ${
                  isOpen
                    ? "border-[var(--luma-lime)]/60 bg-[var(--luma-surface)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-surface)]/55 hover:bg-[var(--luma-surface)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveMixId(isOpen ? null : mix.id)}
                    className="flex items-start gap-3.5 min-w-0 flex-1 text-left"
                  >
                    <div className="grid h-14 w-14 sm:h-16 sm:w-16 shrink-0 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-lg border border-[var(--luma-border)]">
                      {mix.tracks.slice(0, 4).map((t) => (
                        <CoverArt
                          key={t.id}
                          src={t.cover}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ))}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[11px] font-medium text-[var(--luma-muted)]">
                        {mix.kicker}
                      </p>
                      <h3 className="truncate font-display text-base sm:text-lg font-bold text-[var(--luma-ink)]">
                        {mix.title}
                      </h3>
                      <p className="line-clamp-2 text-xs text-[var(--luma-muted)]">
                        {mix.description}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMixId(isOpen ? null : mix.id)}
                    aria-label={isOpen ? `Hide ${mix.title}` : `Expand ${mix.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  >
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        isOpen ? "rotate-180 text-[var(--luma-lime)]" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 border-t border-[var(--luma-border)]/70">
                  <button
                    type="button"
                    onClick={() => setActiveMixId(isOpen ? null : mix.id)}
                    className="text-xs font-medium text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)]"
                  >
                    {isOpen ? "Hide tracklist" : `${mix.tracks.length} tracks`}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlaySequence(mix.tracks)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:bg-[var(--luma-lime)] hover:text-[var(--luma-lime-ink)] whitespace-nowrap shrink-0"
                  >
                    <Play size={12} fill="currentColor" />
                    <span>Play mix</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <AnimatePresence initial={false}>
          {expandedMix && (
            <motion.div
              key={expandedMix.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[var(--luma-ink)]">
                    {expandedMix.title}
                  </h3>
                  <p className="text-xs text-[var(--luma-muted)]">
                    {expandedMix.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPlaySequence(expandedMix.tracks)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)] whitespace-nowrap shrink-0"
                  >
                    <Play size={13} fill="currentColor" />
                    <span>Play all</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMixId(null)}
                    aria-label="Close mix tracks"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-[var(--luma-border)] pt-2">
                {expandedMix.tracks.map((track, idx) => {
                  const active = track.id === featuredTrack.id;
                  const liked = likedIds.has(track.id);
                  return (
                    <div
                      key={`${expandedMix.id}-${track.id}`}
                      className="group flex items-center justify-between gap-3 border-b border-[var(--luma-border)]/70 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span className="font-mono-tabular w-6 shrink-0 text-xs text-[var(--luma-muted)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <CoverArt
                          src={track.cover}
                          alt={track.title}
                          className="h-9 w-9 shrink-0 rounded-md"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold ${
                              active
                                ? "text-[var(--luma-lime)]"
                                : "text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)]"
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-[var(--luma-muted)]">
                            {track.artist}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                          {track.duration}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleLike(track.id)}
                          aria-label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
                          className={`flex h-7 w-7 items-center justify-center rounded-md transition-opacity ${
                            liked
                              ? "opacity-100 text-[var(--luma-pink)]"
                              : "opacity-80 lg:opacity-0 text-[var(--luma-muted)] lg:group-hover:opacity-100 hover:text-[var(--luma-pink)]"
                          }`}
                        >
                          <Heart size={13} fill={liked ? "currentColor" : "none"} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddToQueue(track)}
                          aria-label={`Add ${track.title} to queue`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--luma-muted)] opacity-80 lg:opacity-0 transition-opacity lg:group-hover:opacity-100 hover:text-[var(--luma-violet)]"
                        >
                          <ListPlus size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 5. Recommended Albums — Open Editorial Gallery */}
      <section aria-label="Recommended albums" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--luma-ink)]">
            Recommended albums
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("Albums")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
          {albums.slice(0, 6).map((album) => (
            <div key={album.id} className="group">
              <div className="relative mb-2.5 aspect-square overflow-hidden rounded-lg bg-[var(--luma-surface)]">
                <button
                  type="button"
                  onClick={() => onOpenAlbum(album)}
                  aria-label={`Open album ${album.title}`}
                  className="block h-full w-full"
                >
                  <CoverArt
                    src={album.cover}
                    alt={album.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onPlayAlbum(album)}
                  aria-label={`Play album ${album.title}`}
                  className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] opacity-90 lg:opacity-0 shadow-md transition-opacity duration-150 lg:group-hover:opacity-100"
                >
                  <Play size={13} fill="currentColor" className="translate-x-0.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenAlbum(album)}
                className="block w-full text-left"
              >
                <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                  {album.title}
                </p>
                <p className="truncate text-xs text-[var(--luma-muted)]">
                  {album.artist} · {album.year}
                </p>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Moods & Genres — Underline Editorial Tabs + Cover Shelf */}
      <section aria-label="Moods and genres" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--luma-ink)]">
              Moods &amp; genres
            </h2>
            <p className="text-xs text-[var(--luma-muted)]">
              {activeMood.group} · {activeMood.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onMatchBpm}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-violet)] hover:text-[var(--luma-violet)] whitespace-nowrap shrink-0"
            >
              <Disc3 size={13} />
              <span>Match {featuredTrack.bpm} BPM</span>
            </button>
            <button
              type="button"
              onClick={() => onStartRadio(activeMood.trackIds)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              <Radio size={13} />
              <span>Start radio</span>
            </button>
          </div>
        </div>

        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-2 border-b border-[var(--luma-border)]">
          <button
            type="button"
            onClick={() => scrollContainer(moodScrollRef, -1)}
            aria-label="Scroll mood categories left"
            className="hidden sm:flex h-8 w-7 shrink-0 items-center justify-center text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)]"
          >
            <ChevronLeft size={15} />
          </button>

          <div
            ref={moodScrollRef}
            role="tablist"
            aria-label="Mood categories"
            className="luma-scroll flex flex-1 gap-5 overflow-x-auto scroll-smooth"
          >
            {moods.map((mood) => {
              const active = mood.id === activeMood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectMood(mood.id)}
                  className={`relative shrink-0 pb-2.5 pt-1 text-xs font-semibold transition-colors whitespace-nowrap border-b-2 ${
                    active
                      ? "border-[var(--luma-lime)] text-[var(--luma-ink)]"
                      : "border-transparent text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  }`}
                >
                  {mood.title}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollContainer(moodScrollRef, 1)}
            aria-label="Scroll mood categories right"
            className="hidden sm:flex h-8 w-7 shrink-0 items-center justify-center text-[var(--luma-muted)] transition-colors hover:text-[var(--luma-ink)]"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="luma-scroll flex gap-4 sm:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth">
          {moodTracks.map((track, idx) => {
            const isCurrent = track.id === featuredTrack.id;
            return (
              <motion.div
                key={`${activeMood.id}-${track.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: idx * 0.02 }}
                className="group w-[42vw] min-w-[146px] max-w-[180px] sm:w-[176px] shrink-0 snap-start"
              >
                <div className="relative mb-2.5 aspect-square overflow-hidden rounded-lg bg-[var(--luma-surface)]">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="block h-full w-full"
                  >
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAddToQueue(track)}
                      aria-label={`Add ${track.title} to queue`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/75 text-white opacity-90 lg:opacity-0 transition-opacity lg:group-hover:opacity-100 hover:bg-[var(--luma-violet)]"
                    >
                      <ListPlus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      aria-label={`Play ${track.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] opacity-95 lg:opacity-0 shadow-md transition-opacity duration-150 lg:group-hover:opacity-100"
                    >
                      {isCurrent && isPlaying ? (
                        <Pause size={13} fill="currentColor" />
                      ) : (
                        <Play size={13} fill="currentColor" className="translate-x-0.5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className="block w-full text-left"
                >
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {track.artist} · {track.bpm} BPM
                  </p>
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. Live Mix Lab & Artists in Rotation */}
      <section
        aria-label="Tempo mix builder and featured artists"
        className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-8 items-start border-t border-[var(--luma-border)] pt-8 sm:pt-10"
      >
        {/* Live Mix Lab */}
        <div className="flex flex-col justify-between gap-5 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)]/65 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--luma-lime)]">
                <SlidersHorizontal size={13} />
                <span>Live mix lab</span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--luma-ink)]">
                Match tracks by tempo
              </h2>
              <p className="text-xs text-[var(--luma-muted)]">
                Dial your target BPM to assemble a transition sequence.
              </p>
            </div>

            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-mono-tabular text-2xl font-bold text-[var(--luma-ink)]">
                {targetBpm}
              </span>
              <span className="text-xs font-medium text-[var(--luma-muted)]">BPM</span>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="range"
              min={72}
              max={124}
              step={1}
              value={targetBpm}
              onChange={(e) => setTargetBpm(Number(e.target.value))}
              aria-label="Target BPM for Live Mix Lab"
              className="w-full cursor-pointer accent-[var(--luma-lime)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: "84 Late Night", bpm: 84 },
                  { label: "96 Groove", bpm: 96 },
                  { label: "110 Peak", bpm: 110 },
                ].map((preset) => (
                  <button
                    key={preset.bpm}
                    type="button"
                    onClick={() => setTargetBpm(preset.bpm)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      Math.abs(targetBpm - preset.bpm) <= 2
                        ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/10 text-[var(--luma-lime)]"
                        : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onPlaySequence(mixLabTracks)}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)] transition-colors hover:brightness-95 whitespace-nowrap shrink-0"
              >
                <Play size={13} fill="currentColor" />
                <span>Launch mix</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-[var(--luma-border)] border-t border-[var(--luma-border)]">
            {mixLabTracks.map((track) => {
              const delta = Math.abs(track.bpm - targetBpm);
              const liked = likedIds.has(track.id);
              const active = track.id === featuredTrack.id;
              return (
                <div
                  key={track.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 py-3 first:pt-3.5 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left group"
                  >
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-10 w-10 shrink-0 rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          active
                            ? "text-[var(--luma-lime)]"
                            : "text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)]"
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-[var(--luma-muted)]">
                        {track.artist} · {track.genre}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0 ml-auto">
                    <span className="font-mono-tabular pr-1 text-[11px] sm:text-xs text-[var(--luma-muted)] whitespace-nowrap">
                      {track.bpm} BPM {delta === 0 ? "· Exact" : `· Δ${delta}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                        liked
                          ? "text-[var(--luma-pink)]"
                          : "text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                      }`}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToQueue(track)}
                      aria-label={`Add ${track.title} to queue`}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] hover:text-[var(--luma-violet)]"
                    >
                      <ListPlus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToPlaylist(track)}
                      aria-label={`Add ${track.title} to playlist`}
                      className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] hover:text-[var(--luma-lime)]"
                    >
                      <ListMusic size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Artists in Rotation — Open Portrait Grid */}
        <div className="space-y-5 pt-1">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-[var(--luma-ink)]">
                Artists in rotation
              </h2>
              <p className="text-xs text-[var(--luma-muted)]">
                Jump into discographies or play an artist mix.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("Artists")}
              className="text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {artists.slice(0, 6).map((artist) => (
              <div
                key={artist.id}
                className="group relative flex flex-col items-center text-center"
              >
                <div className="relative mb-2.5 h-24 w-24 overflow-hidden rounded-full border border-[var(--luma-border)] transition-colors group-hover:border-[var(--luma-lime)]">
                  <button
                    type="button"
                    onClick={() => onOpenArtist(artist.name)}
                    aria-label={`Open ${artist.name}`}
                    className="h-full w-full"
                  >
                    <CoverArt
                      src={artist.cover}
                      alt={artist.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArtistQuickPlay(artist.name)}
                    aria-label={`Play tracks by ${artist.name}`}
                    className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] opacity-90 lg:opacity-0 shadow-md transition-opacity lg:group-hover:opacity-100"
                  >
                    <Play size={12} fill="currentColor" className="translate-x-[0.5px]" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenArtist(artist.name)}
                  className="w-full"
                >
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)] transition-colors">
                    {artist.name}
                  </p>
                  <p className="truncate font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                    {artist.monthlyListeners}
                  </p>
                </button>
              </div>
            ))}
          </div>

          {/* Quick Collection Link */}
          <div className="flex items-center justify-between gap-4 border-t border-[var(--luma-border)] pt-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="grid h-10 w-10 shrink-0 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-lg border border-[var(--luma-border)]">
                {favoriteCovers.slice(0, 3).map((src, i) => (
                  <CoverArt key={i} src={src} alt="" className="h-full w-full object-cover" />
                ))}
                <span className="flex items-center justify-center bg-[var(--luma-pink-soft)] text-[var(--luma-pink)]">
                  <Heart size={10} fill="currentColor" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                  Favorite songs
                </p>
                <p className="font-mono-tabular text-xs text-[var(--luma-muted)]">
                  {likedCount} saved tracks
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("Favorite Songs")}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-pink)] hover:text-[var(--luma-pink)] whitespace-nowrap shrink-0"
            >
              <span>Open</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* Subtle Keyboard Navigation Strip */}
      <footer className="hidden md:flex flex-wrap items-center justify-between gap-3 border-t border-[var(--luma-border)] pt-5 text-[11px] text-[var(--luma-muted)]">
        <span className="flex items-center gap-2">
          <UserRound size={12} />
          <span>LUMA · Interactive Web Player</span>
        </span>
        <div className="flex items-center gap-4 font-mono-tabular">
          <span>Space · Play/Pause</span>
          <span>N · Now Playing</span>
          <span>Q · Queue</span>
          <span>L · Like track</span>
        </div>
      </footer>
    </div>
  );
}
