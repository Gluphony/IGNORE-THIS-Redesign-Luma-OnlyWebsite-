import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowLeft,
  ArrowUp,
  Calendar,
  Check,
  Columns2,
  Disc3,
  Globe,
  LayoutGrid,
  List,
  ListPlus,
  Lock,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import type { Playlist, Track } from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";
import { formatDuration } from "./PlayerBar";

interface PlaylistsViewProps {
  playlists: Playlist[];
  allTracks: Track[];
  selectedPlaylistId: string | null;
  onSelectPlaylist: (id: string | null) => void;
  onCreatePlaylist: () => void;
  onUpdatePlaylist: (playlistId: string, patch: Partial<Playlist>) => void;
  onDeletePlaylist: (id: string) => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  onMoveTrackInPlaylist: (playlistId: string, index: number, delta: -1 | 1) => void;
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onPlayPlaylist: (tracks: Track[], shuffleFirst?: boolean) => void;
  onAddToQueue: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
}

type ViewMode = "split" | "grid" | "list";
type SmartSortKey = "bpm" | "year" | "artist";
type SortDirection = "asc" | "desc";

function PlaylistMosaic({
  tracks,
  fallbackCover,
  alt,
  className = "",
}: {
  tracks: Track[];
  fallbackCover: string;
  alt: string;
  className?: string;
}) {
  const uniqueCovers = Array.from(new Set(tracks.map((t) => t.cover))).slice(0, 4);
  if (uniqueCovers.length >= 4) {
    return (
      <div className={`grid grid-cols-2 grid-rows-2 overflow-hidden ${className}`}>
        {uniqueCovers.map((cover, idx) => (
          <CoverArt
            key={idx}
            src={cover}
            alt={`${alt} cover ${idx + 1}`}
            className="h-full w-full"
          />
        ))}
      </div>
    );
  }
  return <CoverArt src={uniqueCovers[0] || fallbackCover} alt={alt} className={className} />;
}

export function PlaylistsView({
  playlists,
  allTracks,
  selectedPlaylistId,
  onSelectPlaylist,
  onCreatePlaylist,
  onUpdatePlaylist,
  onDeletePlaylist,
  onToggleTrackInPlaylist,
  onMoveTrackInPlaylist,
  currentTrackId,
  isPlaying,
  likedIds,
  onPlayTrack,
  onPlayPlaylist,
  onAddToQueue,
  onToggleLike,
}: PlaylistsViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [previewId, setPreviewId] = useState<string>(playlists[0]?.id || "");
  const [activeSmartSort, setActiveSmartSort] = useState<{
    key: SmartSortKey;
    dir: SortDirection;
  } | null>(null);
  const [previousOrderMap, setPreviousOrderMap] = useState<Record<string, string[]>>({});
  const [editingMeta, setEditingMeta] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftDesc, setDraftDesc] = useState("");
  const [showAdder, setShowAdder] = useState(false);
  const [addSearch, setAddSearch] = useState("");

  const activeDetail =
    playlists.find((p) => p.id === selectedPlaylistId) || null;
  const activeSplit =
    playlists.find((p) => p.id === previewId) || playlists[0] || null;

  const targetPlaylist = activeDetail || (viewMode === "split" ? activeSplit : null);

  const resolvedTracks = useMemo(() => {
    if (!targetPlaylist) return [];
    return targetPlaylist.trackIds
      .map((id) => allTracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));
  }, [allTracks, targetPlaylist]);

  const totalSeconds = resolvedTracks.reduce((acc, t) => acc + t.durationSeconds, 0);
  const avgBpm =
    resolvedTracks.length > 0
      ? Math.round(resolvedTracks.reduce((acc, t) => acc + t.bpm, 0) / resolvedTracks.length)
      : 0;
  const minYear =
    resolvedTracks.length > 0 ? Math.min(...resolvedTracks.map((t) => t.year)) : null;
  const maxYear =
    resolvedTracks.length > 0 ? Math.max(...resolvedTracks.map((t) => t.year)) : null;
  const maxBpm = Math.max(120, ...resolvedTracks.map((t) => t.bpm));

  const startEditing = (pl: Playlist) => {
    setDraftName(pl.name);
    setDraftDesc(pl.description);
    setEditingMeta(true);
  };

  const saveEditing = (pl: Playlist) => {
    if (draftName.trim()) {
      onUpdatePlaylist(pl.id, {
        name: draftName.trim(),
        description: draftDesc.trim(),
      });
    }
    setEditingMeta(false);
  };

  const handleSmartSort = (pl: Playlist, key: SmartSortKey) => {
    if (resolvedTracks.length < 2) return;

    // Toggle direction if clicking the already active criteria
    const nextDir: SortDirection =
      activeSmartSort?.key === key
        ? activeSmartSort.dir === "asc"
          ? "desc"
          : "asc"
        : key === "artist"
        ? "asc"
        : "desc";

    // Snapshot previous order once so the user can always revert to their custom sequence
    setPreviousOrderMap((prev) =>
      prev[pl.id] ? prev : { ...prev, [pl.id]: [...pl.trackIds] }
    );

    const sorted = [...resolvedTracks].sort((a, b) => {
      let cmp = 0;
      if (key === "bpm") {
        cmp = a.bpm - b.bpm;
      } else if (key === "year") {
        cmp = a.year - b.year;
      } else {
        cmp = a.artist.localeCompare(b.artist, undefined, { sensitivity: "base" });
      }
      if (cmp === 0) {
        cmp = a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
      }
      return nextDir === "asc" ? cmp : -cmp;
    });

    setActiveSmartSort({ key, dir: nextDir });
    onUpdatePlaylist(pl.id, { trackIds: sorted.map((t) => t.id) });
  };

  const handleRevertOrder = (pl: Playlist) => {
    const saved = previousOrderMap[pl.id];
    if (!saved) return;
    const stillPresent = saved.filter((id) => pl.trackIds.includes(id));
    const newlyAdded = pl.trackIds.filter((id) => !stillPresent.includes(id));
    onUpdatePlaylist(pl.id, { trackIds: [...stillPresent, ...newlyAdded] });
    setPreviousOrderMap((prev) => {
      const copy = { ...prev };
      delete copy[pl.id];
      return copy;
    });
    setActiveSmartSort(null);
  };

  const adderCandidates = useMemo(() => {
    if (!targetPlaylist) return [];
    const q = addSearch.trim().toLowerCase();
    return allTracks.filter((t) => {
      if (targetPlaylist.trackIds.includes(t.id)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q)
      );
    });
  }, [addSearch, allTracks, targetPlaylist]);

  const renderStudioPanel = (pl: Playlist, isStandalone: boolean) => {
    const canRevert = Boolean(previousOrderMap[pl.id]);

    return (
      <div className="space-y-5">
        {isStandalone && (
          <button
            type="button"
            onClick={() => onSelectPlaylist(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
          >
            <ArrowLeft size={14} />
            <span>All playlists</span>
          </button>
        )}

        {/* Playlist Studio Header */}
        <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] items-end gap-6 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-5 sm:p-6">
          <PlaylistMosaic
            tracks={resolvedTracks}
            fallbackCover={pl.cover}
            alt={pl.name}
            className="aspect-square w-full max-w-[190px] rounded-xl border border-[var(--luma-border)]"
          />

          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[0.08em] text-[var(--luma-violet)]">
                Playlist Studio
              </span>
              <span className="text-[var(--luma-muted)]">·</span>
              <button
                type="button"
                onClick={() => onUpdatePlaylist(pl.id, { isPublic: !pl.isPublic })}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
              >
                {pl.isPublic ? (
                  <Globe size={13} className="text-[var(--luma-lime)]" />
                ) : (
                  <Lock size={13} />
                )}
                <span>{pl.isPublic ? "Public" : "Private"}</span>
              </button>
            </div>

            {editingMeta ? (
              <div className="space-y-2.5">
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--luma-lime)] bg-[var(--luma-canvas)] px-3 py-1.5 font-display text-xl font-bold text-[var(--luma-ink)] focus:outline-none"
                />
                <input
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  placeholder="Add liner notes..."
                  className="w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-1.5 text-xs text-[var(--luma-ink)] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => saveEditing(pl)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--luma-lime)] px-3 py-1.5 text-xs font-semibold text-[var(--luma-lime-ink)]"
                  >
                    <Check size={13} />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMeta(false)}
                    className="rounded-lg border border-[var(--luma-border)] px-3 py-1.5 text-xs text-[var(--luma-muted)]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
                    {pl.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => startEditing(pl)}
                    aria-label="Edit playlist details"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--luma-border)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
                {pl.description && (
                  <p className="max-w-xl text-sm text-[var(--luma-muted)]">
                    {pl.description}
                  </p>
                )}
              </>
            )}

            <p className="font-mono-tabular text-xs text-[var(--luma-muted)]">
              {resolvedTracks.length} tracks · {formatDuration(totalSeconds)} total
              {avgBpm > 0 ? ` · ${avgBpm} avg BPM` : ""}
              {minYear && maxYear
                ? ` · ${minYear === maxYear ? minYear : `${minYear}–${maxYear}`}`
                : ""}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <HapticButton
                pattern="play"
                disabled={resolvedTracks.length === 0}
                onClick={() => onPlayPlaylist(resolvedTracks, false)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--luma-lime)] px-5 text-xs font-bold text-[var(--luma-lime-ink)] hover:brightness-95 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Play size={15} fill="currentColor" />
                <span>Play sequence</span>
              </HapticButton>

              <button
                type="button"
                disabled={resolvedTracks.length === 0}
                onClick={() => onPlayPlaylist(resolvedTracks, true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-4 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Shuffle size={14} />
                <span>Shuffle</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAdder((v) => !v)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showAdder
                    ? "border-[var(--luma-violet)] bg-[var(--luma-violet-soft)] text-[var(--luma-violet)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                }`}
              >
                <Plus size={14} />
                <span>Add tracks</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onDeletePlaylist(pl.id);
                  if (isStandalone) onSelectPlaylist(null);
                }}
                aria-label="Delete playlist"
                className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--luma-border)] px-3.5 text-xs font-semibold text-[var(--luma-muted)] hover:text-[var(--luma-pink)] whitespace-nowrap shrink-0"
              >
                <Trash2 size={14} />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          </div>
        </div>

        {/* Inline Quick Add Drawer */}
        {showAdder && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[var(--luma-violet)]/40 bg-[var(--luma-surface)] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[var(--luma-ink)]">
                Quick add from LUMA catalog
              </p>
              <div className="flex h-8 items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5">
                <Search size={13} className="text-[var(--luma-muted)]" />
                <input
                  value={addSearch}
                  onChange={(e) => setAddSearch(e.target.value)}
                  placeholder="Filter songs…"
                  className="w-40 bg-transparent text-xs text-[var(--luma-ink)] focus:outline-none"
                />
              </div>
            </div>

            {adderCandidates.length === 0 ? (
              <p className="py-3 text-center text-xs text-[var(--luma-muted)]">
                All matching catalog tracks are already inside this playlist.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto luma-scroll">
                {adderCandidates.map((track) => (
                  <div
                    key={track.id}
                    className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] p-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CoverArt
                        src={track.cover}
                        alt={track.title}
                        className="h-9 w-9 rounded shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--luma-ink)]">
                          {track.title}
                        </p>
                        <p className="truncate text-[11px] text-[var(--luma-muted)]">
                          {track.artist} · {track.year}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-[var(--luma-violet)] px-2.5 text-[11px] font-semibold text-white hover:brightness-110 shrink-0"
                    >
                      <Plus size={12} />
                      <span>Add</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Smart Sort Studio Toolbar + Live Tempo Arc */}
        {resolvedTracks.length > 0 && (
          <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]">
                  <Sparkles size={14} />
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--luma-ink)]">
                    Smart Sort
                  </p>
                  <p className="text-[11px] text-[var(--luma-muted)]">
                    Reorder playlist sequence cleanly by tempo, era, or artist.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "bpm", label: "BPM", icon: Disc3 },
                    { id: "year", label: "Release Year", icon: Calendar },
                    { id: "artist", label: "Artist", icon: UserRound },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const isActive = activeSmartSort?.key === id;
                  const dirLabel = isActive
                    ? activeSmartSort.dir === "asc"
                      ? "↑"
                      : "↓"
                    : "";
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleSmartSort(pl, id)}
                      aria-pressed={isActive}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? "border-[var(--luma-lime)] bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                          : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-ink)] hover:border-[var(--luma-lime)]/60"
                      }`}
                    >
                      <Icon size={13} />
                      <span>{label}</span>
                      {dirLabel ? (
                        <span className="font-mono-tabular font-bold">{dirLabel}</span>
                      ) : (
                        <ArrowDownUp size={11} className="opacity-60" />
                      )}
                    </motion.button>
                  );
                })}

                {canRevert && (
                  <button
                    type="button"
                    onClick={() => handleRevertOrder(pl)}
                    title="Restore previous manual track order"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs font-semibold text-[var(--luma-muted)] hover:text-[var(--luma-ink)] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw size={12} />
                    <span>Revert</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Tempo Arc Preview (morphs alongside track FLIP animation) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--luma-muted)]">
                <span>Tempo sequence curve</span>
                <span className="font-mono-tabular">
                  {activeSmartSort
                    ? `Sorted by ${
                        activeSmartSort.key === "bpm"
                          ? "BPM"
                          : activeSmartSort.key === "year"
                          ? "Release Year"
                          : "Artist"
                      } (${activeSmartSort.dir === "asc" ? "Low → High" : "High → Low"})`
                    : "Custom order"}
                </span>
              </div>
              <div className="flex h-8 items-end gap-1.5 rounded-lg bg-[var(--luma-canvas)] px-2.5 py-1.5">
                {resolvedTracks.map((track) => {
                  const pct = Math.max(22, Math.round((track.bpm / maxBpm) * 100));
                  const active = track.id === currentTrackId;
                  return (
                    <motion.button
                      key={`arc-${pl.id}-${track.id}`}
                      layout
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      title={`${track.title} · ${track.bpm} BPM (${track.year})`}
                      className="group flex flex-1 flex-col items-center justify-end h-full"
                    >
                      <span
                        className={`w-full rounded-sm transition-colors ${
                          active
                            ? "bg-[var(--luma-lime)]"
                            : "bg-[var(--luma-violet)]/65 group-hover:bg-[var(--luma-lime)]/80"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Track Sequence with Smooth FLIP Animation */}
        {resolvedTracks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)] p-10 text-center">
            <p className="text-sm font-semibold text-[var(--luma-ink)]">
              This playlist has no tracks yet
            </p>
            <p className="pt-1 pb-4 text-xs text-[var(--luma-muted)]">
              Click &ldquo;Add tracks&rdquo; above to build your sequence.
            </p>
            <button
              type="button"
              onClick={() => setShowAdder(true)}
              className="rounded-lg bg-[var(--luma-violet)] px-4 py-2 text-xs font-semibold text-white"
            >
              Browse catalog tracks
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)]">
            <LayoutGroup id={`playlist-flip-${pl.id}`}>
              <div className="divide-y divide-[var(--luma-border)]">
                {resolvedTracks.map((track, idx) => {
                  const active = track.id === currentTrackId;
                  const liked = likedIds.has(track.id);
                  return (
                    <motion.div
                      key={`${pl.id}-${track.id}`}
                      layout
                      layoutId={`pl-track-${pl.id}-${track.id}`}
                      transition={{
                        layout: {
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                          mass: 0.85,
                        },
                      }}
                      className={`group grid grid-cols-[34px_minmax(0,1fr)_auto] md:grid-cols-[40px_minmax(0,1.4fr)_64px_76px_60px_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--luma-surface-hover)] ${
                        active ? "bg-[var(--luma-violet-soft)]" : "bg-[var(--luma-surface)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="font-mono-tabular flex h-8 w-8 items-center justify-center text-xs text-[var(--luma-muted)]"
                      >
                        {active && isPlaying ? (
                          <span className="flex h-3.5 items-end gap-0.5">
                            <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                            <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                            <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                          </span>
                        ) : (
                          String(idx + 1).padStart(2, "0")
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <CoverArt
                          src={track.cover}
                          alt={track.title}
                          className="h-10 w-10 rounded-md shrink-0"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold ${
                              active ? "text-[var(--luma-lime)]" : "text-[var(--luma-ink)]"
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-[var(--luma-muted)]">
                            {track.artist} · {track.album}
                          </p>
                        </div>
                      </button>

                      <span className="hidden md:block font-mono-tabular text-right text-xs text-[var(--luma-muted)]">
                        {track.year}
                      </span>

                      <span className="hidden md:block font-mono-tabular text-right text-xs text-[var(--luma-muted)]">
                        {track.bpm} BPM
                      </span>

                      <span className="hidden md:block font-mono-tabular text-right text-xs text-[var(--luma-muted)]">
                        {track.duration}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            setActiveSmartSort(null);
                            onMoveTrackInPlaylist(pl.id, idx, -1);
                          }}
                          aria-label={`Move ${track.title} up`}
                          className="hidden sm:flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-ink)] disabled:opacity-25"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resolvedTracks.length - 1}
                          onClick={() => {
                            setActiveSmartSort(null);
                            onMoveTrackInPlaylist(pl.id, idx, 1);
                          }}
                          aria-label={`Move ${track.title} down`}
                          className="hidden sm:flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-ink)] disabled:opacity-25"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddToQueue(track)}
                          aria-label={`Add ${track.title} to queue`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-violet)]"
                        >
                          <ListPlus size={14} />
                        </button>
                        <HapticButton
                          pattern="heart"
                          onClick={() => onToggleLike(track.id)}
                          aria-label={liked ? "Unlike" : "Like"}
                          aria-pressed={liked}
                          className={`flex h-7 w-7 items-center justify-center rounded text-xs ${
                            liked ? "text-[var(--luma-pink)]" : "text-[var(--luma-muted)]"
                          }`}
                        >
                          ♥
                        </HapticButton>
                        <button
                          type="button"
                          onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                          aria-label={`Remove ${track.title} from playlist`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        )}
      </div>
    );
  };

  if (activeDetail) {
    return renderStudioPanel(activeDetail, true);
  }

  return (
    <div className="space-y-6">
      {/* Header + View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
            Playlist Studio
          </h1>
          <p className="text-sm text-[var(--luma-muted)]">
            Inspect, smart-sort, and sequence mixes across your library.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] p-1">
            {(
              [
                { id: "split", label: "Split", icon: Columns2 },
                { id: "grid", label: "Gallery", icon: LayoutGrid },
                { id: "list", label: "Index", icon: List },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`relative flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "text-[var(--luma-lime-ink)]"
                      : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="playlist-view-mode"
                      transition={{ duration: 0.16 }}
                      className="absolute inset-0 rounded-md bg-[var(--luma-lime)]"
                    />
                  )}
                  <Icon size={13} className="relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onCreatePlaylist}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--luma-violet)] px-3.5 text-xs font-semibold text-white hover:brightness-110 whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Editorial Split View */}
      {viewMode === "split" && (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] items-start gap-5">
          <div className="space-y-2 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-3">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--luma-muted)]">
              Your Mixes ({playlists.length})
            </p>
            {playlists.map((pl) => {
              const tracks = pl.trackIds
                .map((id) => allTracks.find((t) => t.id === id))
                .filter((t): t is Track => Boolean(t));
              const active = activeSplit?.id === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    setPreviewId(pl.id);
                    setActiveSmartSort(null);
                    setEditingMeta(false);
                    setShowAdder(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                    active
                      ? "border-[var(--luma-lime)] bg-[var(--luma-surface-hover)]"
                      : "border-transparent hover:bg-[var(--luma-surface-hover)]"
                  }`}
                >
                  <PlaylistMosaic
                    tracks={tracks}
                    fallbackCover={pl.cover}
                    alt={pl.name}
                    className="h-12 w-12 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                      {pl.name}
                    </p>
                    <p className="font-mono-tabular truncate text-[11px] text-[var(--luma-muted)]">
                      {tracks.length} tracks · {pl.isPublic ? "Public" : "Private"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="min-w-0">
            {activeSplit ? renderStudioPanel(activeSplit, false) : null}
          </div>
        </div>
      )}

      {/* Mode 2: Gallery Grid */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {playlists.map((pl) => {
            const tracks = pl.trackIds
              .map((id) => allTracks.find((t) => t.id === id))
              .filter((t): t is Track => Boolean(t));
            return (
              <div
                key={pl.id}
                className="group rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 transition-colors hover:bg-[var(--luma-surface-hover)]"
              >
                <div className="relative mb-3.5 aspect-square overflow-hidden rounded-xl">
                  <PlaylistMosaic
                    tracks={tracks}
                    fallbackCover={pl.cover}
                    alt={pl.name}
                    className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <button
                    type="button"
                    onClick={() => onPlayPlaylist(tracks, false)}
                    aria-label={`Play ${pl.name}`}
                    className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] shadow-lg transition-transform hover:scale-105"
                  >
                    <Play size={17} fill="currentColor" className="translate-x-0.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSmartSort(null);
                    onSelectPlaylist(pl.id);
                  }}
                  className="block w-full text-left"
                >
                  <p className="truncate font-display text-lg font-bold text-[var(--luma-ink)]">
                    {pl.name}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {tracks.length} tracks · {pl.isPublic ? "Public" : "Private"}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Mode 3: Compact Index */}
      {viewMode === "list" && (
        <div className="overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)]">
          <div className="grid grid-cols-[minmax(0,1.6fr)_100px_90px_100px] items-center gap-3 border-b border-[var(--luma-border)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--luma-muted)]">
            <span>Playlist</span>
            <span>Visibility</span>
            <span className="text-right">Tracks</span>
            <span className="text-right">Action</span>
          </div>
          <div className="divide-y divide-[var(--luma-border)]">
            {playlists.map((pl) => {
              const tracks = pl.trackIds
                .map((id) => allTracks.find((t) => t.id === id))
                .filter((t): t is Track => Boolean(t));
              return (
                <div
                  key={pl.id}
                  className="grid grid-cols-[minmax(0,1.6fr)_100px_90px_100px] items-center gap-3 px-4 py-3 hover:bg-[var(--luma-surface-hover)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSmartSort(null);
                      onSelectPlaylist(pl.id);
                    }}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    <PlaylistMosaic
                      tracks={tracks}
                      fallbackCover={pl.cover}
                      alt={pl.name}
                      className="h-10 w-10 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                        {pl.name}
                      </p>
                      <p className="truncate text-xs text-[var(--luma-muted)]">
                        {pl.description || "Personal mix"}
                      </p>
                    </div>
                  </button>
                  <span className="text-xs text-[var(--luma-muted)]">
                    {pl.isPublic ? "Public" : "Private"}
                  </span>
                  <span className="font-mono-tabular text-right text-xs text-[var(--luma-muted)]">
                    {tracks.length}
                  </span>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onPlayPlaylist(tracks, false)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--luma-lime)] px-3 text-xs font-bold text-[var(--luma-lime-ink)]"
                    >
                      <Play size={12} fill="currentColor" />
                      <span>Play</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
