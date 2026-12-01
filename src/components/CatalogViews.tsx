import { useRef, useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Download,
  FileAudio,
  Heart,
  ListMusic,
  ListPlus,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  Shuffle,
  Trash2,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import type {
  Album,
  ArtistProfile,
  CommunityPlaylist,
  NavSection,
  RadioStation,
  Track,
} from "../types/music";
import { CoverArt } from "./CoverArt";
import { HapticButton } from "./HapticButton";
import { ProfileMascot } from "./ProfileMascot";

interface TrackTableProps {
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onRemoveTrack?: (trackId: string) => void;
}

export function TrackTable({
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
  onRemoveTrack,
}: TrackTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)]">
      <div className="hidden md:grid grid-cols-[44px_minmax(0,1.5fr)_minmax(0,1fr)_74px_150px] items-center gap-3 border-b border-[var(--luma-border)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--luma-muted)]">
        <span>#</span>
        <span>Title</span>
        <span>Album</span>
        <span className="text-right">Time</span>
        <span className="sr-only">Actions</span>
      </div>

      <div className="divide-y divide-[var(--luma-border)]">
        {tracks.map((track, idx) => {
          const active = track.id === currentTrackId;
          const liked = likedIds.has(track.id);
          const downloaded = downloadedIds.has(track.id);
          return (
            <div
              key={`${track.id}-${idx}`}
              className={`grid grid-cols-[36px_minmax(0,1fr)_auto] md:grid-cols-[44px_minmax(0,1.5fr)_minmax(0,1fr)_74px_150px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--luma-surface-hover)] ${
                active ? "bg-[var(--luma-violet-soft)]" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => onPlayTrack(track)}
                aria-label={`Play ${track.title}`}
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
                  className="h-10 w-10 shrink-0 rounded-md"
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
                    {track.artist}
                  </p>
                </div>
              </button>

              <p className="hidden md:block truncate text-xs text-[var(--luma-muted)]">
                {track.album}
              </p>

              <p className="hidden md:block font-mono-tabular text-right text-xs text-[var(--luma-muted)]">
                {track.duration}
              </p>

              <div className="flex items-center justify-end gap-1">
                <HapticButton
                  pattern="heart"
                  onClick={() => onToggleLike(track.id)}
                  aria-label={liked ? "Unlike track" : "Like track"}
                  aria-pressed={liked}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    liked
                      ? "text-[var(--luma-pink)]"
                      : "text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                  }`}
                >
                  <Heart size={15} fill={liked ? "currentColor" : "none"} />
                </HapticButton>
                <button
                  type="button"
                  onClick={() => onToggleDownload(track.id)}
                  aria-label={downloaded ? "Remove download" : "Save offline"}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    downloaded
                      ? "text-[var(--luma-lime)]"
                      : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  }`}
                >
                  <Download size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onAddToQueue(track)}
                  aria-label={`Add ${track.title} to queue`}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] hover:text-[var(--luma-violet)]"
                >
                  <ListPlus size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onAddToPlaylist(track)}
                  aria-label={`Add ${track.title} to playlist`}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] hover:text-[var(--luma-lime)]"
                >
                  <ListMusic size={15} />
                </button>
                {onRemoveTrack && (
                  <button
                    type="button"
                    onClick={() => onRemoveTrack(track.id)}
                    aria-label={`Remove ${track.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Songs View (5-column square card grid matching image_0ecc267d.png) */
interface SongsViewProps {
  allTracks: Track[];
  recentTracks: Track[];
  likedIds: Set<string>;
  currentTrackId: string;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onShuffleAll: (tracks: Track[]) => void;
  onToggleLike: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function SongsView({
  allTracks,
  recentTracks,
  likedIds,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  onShuffleAll,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
}: SongsViewProps) {
  const [tab, setTab] = useState<"for-you" | "recent" | "liked">("for-you");

  const visible =
    tab === "recent"
      ? recentTracks
      : tab === "liked"
      ? allTracks.filter((t) => likedIds.has(t.id))
      : [...allTracks].sort((a, b) => b.plays - a.plays);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
        Songs
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--luma-border)] pb-3">
        <div role="tablist" aria-label="Song categories" className="flex items-center gap-6">
          {(
            [
              { id: "for-you", label: "For you" },
              { id: "recent", label: "Recently played" },
              { id: "liked", label: "Liked songs" },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative pb-3 -mb-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "text-[var(--luma-ink)]"
                    : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="luma-songs-tab"
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--luma-lime)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onShuffleAll(visible.length > 0 ? visible : allTracks)}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)] whitespace-nowrap shrink-0"
        >
          <Shuffle size={14} />
          <span>Shuffle all</span>
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)] p-12 text-center">
          <p className="text-sm font-semibold text-[var(--luma-ink)]">
            No songs in this view yet
          </p>
          <p className="pt-1 text-xs text-[var(--luma-muted)]">
            Like or play tracks on LUMA and they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-6">
          {visible.map((track) => {
            const active = track.id === currentTrackId;
            const liked = likedIds.has(track.id);
            return (
              <div
                key={`${tab}-${track.id}`}
                className="group"
              >
                <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-[var(--luma-surface)] shadow-md">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={`Play ${track.title}`}
                    className="block h-full w-full"
                  >
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </button>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-xs"
                  >
                    {active && isPlaying ? (
                      <span className="flex h-3 items-end gap-0.5">
                        <span className="luma-eq-bar w-0.5 h-2.5 bg-[var(--luma-lime)]" />
                        <span className="luma-eq-bar w-0.5 h-3 bg-[var(--luma-lime)]" />
                      </span>
                    ) : (
                      <Music size={12} />
                    )}
                  </span>

                  <HapticButton
                    pattern="play"
                    onClick={() => onPlayTrack(track)}
                    aria-label={active && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                    className={`absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] shadow-lg transition-all duration-150 ${
                      active
                        ? "opacity-100 scale-100"
                        : "opacity-90 lg:opacity-0 lg:scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100"
                    }`}
                  >
                    {active && isPlaying ? (
                      <Pause size={15} fill="currentColor" />
                    ) : (
                      <Play size={15} fill="currentColor" className="translate-x-0.5" />
                    )}
                  </HapticButton>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={`truncate text-sm font-bold ${
                        active ? "text-[var(--luma-lime)]" : "text-[var(--luma-ink)]"
                      }`}
                    >
                      {track.title}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <HapticButton
                      pattern="heart"
                      onClick={() => onToggleLike(track.id)}
                      aria-label={liked ? "Unlike song" : "Like song"}
                      aria-pressed={liked}
                      className={`transition-colors ${
                        liked
                          ? "text-[var(--luma-pink)]"
                          : "text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                      }`}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                    </HapticButton>
                    <button
                      type="button"
                      onClick={() => onAddToQueue(track)}
                      aria-label={`Add ${track.title} to queue`}
                      className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)] transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToPlaylist(track)}
                      aria-label={`Add ${track.title} to playlist`}
                      className="text-[var(--luma-muted)] hover:text-[var(--luma-lime)] transition-colors"
                    >
                      <MoreHorizontal size={14} />
                    </button>
                  </div>
                </div>

                <p className="truncate text-xs text-[var(--luma-muted)]">
                  {track.artist}
                </p>
                <p className="truncate pt-1 text-[11px] text-[var(--luma-muted)]/75">
                  {track.reason || `Because you played ${track.album}`}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* Albums View + Featured Hero Banner (matches image_0fe8256d.png) */
interface AlbumsViewProps {
  albums: Album[];
  allTracks: Track[];
  selectedAlbumId: string | null;
  onSelectAlbum: (id: string | null) => void;
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onPlayAlbum: (album: Album) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function AlbumsView({
  albums,
  allTracks,
  selectedAlbumId,
  onSelectAlbum,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onPlayAlbum,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
}: AlbumsViewProps) {
  const selected = albums.find((a) => a.id === selectedAlbumId) || null;
  const featured = albums[0];

  if (selected) {
    const albumTracks = selected.trackIds
      .map((id) => allTracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onSelectAlbum(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
        >
          <ArrowLeft size={14} />
          <span>Back to albums</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] items-end gap-6 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6">
          <CoverArt
            src={selected.cover}
            alt={selected.title}
            className="aspect-square w-full max-w-[220px] rounded-xl"
          />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--luma-lime)]">
              Album · {selected.year}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--luma-ink)]">
              {selected.title}
            </h1>
            <p className="text-sm text-[var(--luma-muted)]">
              {selected.artist} · {selected.genre} · {albumTracks.length} songs
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--luma-muted)]">
              {selected.notes}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onPlayAlbum(selected)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--luma-lime)] px-5 text-xs font-bold text-[var(--luma-lime-ink)] hover:brightness-95"
              >
                <Play size={15} fill="currentColor" />
                <span>Play album</span>
              </button>
            </div>
          </div>
        </div>

        <TrackTable
          tracks={albumTracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
          Albums
        </h1>
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-lg font-bold text-[var(--luma-ink)]">
            Recent albums
          </p>
          <span className="font-mono-tabular rounded-md border border-[var(--luma-border)] bg-[var(--luma-surface)] px-2.5 py-1 text-xs text-[var(--luma-muted)]">
            {albums.length} releases
          </span>
        </div>
      </div>

      {/* Featured Album Hero Banner */}
      {featured && (
        <div
          className="relative overflow-hidden rounded-2xl border border-[var(--luma-border)] p-6 sm:p-7"
          style={{
            background:
              "linear-gradient(125deg, rgba(84, 58, 42, 0.42) 0%, rgba(30, 27, 46, 0.55) 55%, var(--luma-surface) 100%)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <CoverArt
              src={featured.cover}
              alt={featured.title}
              className="aspect-square w-40 sm:w-48 shrink-0 rounded-xl shadow-2xl border border-white/10"
            />
            <div className="min-w-0 space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--luma-ink)]">
                {featured.title}
              </h2>
              <p className="text-sm text-[var(--luma-muted)]">
                {featured.artist} · {featured.year}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onSelectAlbum(featured.id)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--luma-lime)] px-5 text-xs font-bold text-[var(--luma-lime-ink)] shadow-lg transition-transform hover:scale-[1.02]"
                >
                  <Play size={14} fill="currentColor" />
                  <span>Open album</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Album Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-6">
        {albums.map((album) => (
          <div
            key={album.id}
            className="group text-left"
          >
            <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-[var(--luma-surface)] shadow-md">
              <button
                type="button"
                onClick={() => onSelectAlbum(album.id)}
                aria-label={`Open ${album.title}`}
                className="block h-full w-full"
              >
                <CoverArt
                  src={album.cover}
                  alt={album.title}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </button>
              <button
                type="button"
                onClick={() => onPlayAlbum(album)}
                aria-label={`Play ${album.title}`}
                className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] opacity-90 lg:opacity-0 lg:scale-90 shadow-lg transition-all duration-150 lg:group-hover:opacity-100 lg:group-hover:scale-100"
              >
                <Play size={14} fill="currentColor" className="translate-x-0.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onSelectAlbum(album.id)}
              className="block w-full text-left"
            >
              <p className="truncate font-display text-sm font-bold text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)] transition-colors">
                {album.title}
              </p>
              <p className="truncate text-xs text-[var(--luma-muted)]">
                {album.artist} · {album.year}
              </p>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Artists View (Circular Avatar Grid matching image_21d1a833.png) */
interface ArtistsViewProps {
  artists: ArtistProfile[];
  allTracks: Track[];
  selectedArtistName: string | null;
  onSelectArtist: (name: string | null) => void;
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function ArtistsView({
  artists,
  allTracks,
  selectedArtistName,
  onSelectArtist,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
}: ArtistsViewProps) {
  const selected = artists.find((a) => a.name === selectedArtistName) || null;

  if (selected) {
    const artistTracks = allTracks.filter(
      (t) => t.artist.toLowerCase() === selected.name.toLowerCase()
    );
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onSelectArtist(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
        >
          <ArrowLeft size={14} />
          <span>Back to artists</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] items-center gap-6 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6">
          <CoverArt
            src={selected.cover}
            alt={selected.name}
            className="h-44 w-44 rounded-full"
          />
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--luma-violet)]">
              Artist · {selected.origin}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--luma-ink)]">
              {selected.name}
            </h1>
            <p className="font-mono-tabular text-xs text-[var(--luma-muted)]">
              {selected.monthlyListeners}
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--luma-muted)]">
              {selected.bio}
            </p>
          </div>
        </div>

        <TrackTable
          tracks={artistTracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
          Artists
        </h1>
        <span className="inline-block font-mono-tabular rounded-md border border-[var(--luma-border)] bg-[var(--luma-surface)] px-2.5 py-1 text-xs text-[var(--luma-muted)]">
          {artists.length} artists
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {artists.map((artist) => (
          <button
            key={artist.id}
            type="button"
            onClick={() => onSelectArtist(artist.name)}
            className="group flex flex-col items-center text-center"
          >
            <div className="mb-3 aspect-square w-full overflow-hidden rounded-full border border-[var(--luma-border)] transition-all duration-200 group-hover:border-[var(--luma-lime)]">
              <CoverArt
                src={artist.cover}
                alt={artist.name}
                className="h-full w-full transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <p className="w-full truncate font-display text-sm font-bold text-[var(--luma-ink)] group-hover:text-[var(--luma-lime)] transition-colors">
              {artist.name}
            </p>
            <p className="text-xs text-[var(--luma-muted)]">View songs</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* Radio Stations View (matches image_c14bfe49.png) */
interface RadioViewProps {
  stations: RadioStation[];
  onStartStation: (station: RadioStation) => void;
}

const RADIO_CATEGORIES = [
  "For you",
  "Pop",
  "Urban",
  "R&B",
  "Electronic",
  "Indie",
  "Chill",
  "Workout",
] as const;

export function RadioView({ stations, onStartStation }: RadioViewProps) {
  const [category, setCategory] =
    useState<(typeof RADIO_CATEGORIES)[number]>("For you");

  const filtered =
    category === "For you"
      ? stations
      : stations.filter((s) => s.category === category);

  const visibleStations = filtered.length > 0 ? filtered : stations;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
          Radio
        </h1>
        <p className="font-display text-xl font-bold text-[var(--luma-ink)]">
          Stations
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Radio categories"
        className="flex flex-wrap items-center gap-2"
      >
        {RADIO_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? "border-[var(--luma-ink)] bg-[var(--luma-surface-hover)] text-[var(--luma-ink)]"
                  : "border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visibleStations.map((station) => (
          <button
            key={station.id}
            type="button"
            onClick={() => onStartStation(station)}
            className="group flex items-center gap-4 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-3.5 text-left transition-colors hover:border-[var(--luma-lime)]/50 hover:bg-[var(--luma-surface-hover)]"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
              <CoverArt
                src={station.cover}
                alt={station.title}
                className="h-full w-full transition-transform duration-200 group-hover:scale-105"
              />
              <span className="absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/75 text-white backdrop-blur-xs group-hover:text-[var(--luma-lime)] transition-colors">
                <Radio size={14} />
              </span>
            </div>

            <div className="min-w-0 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--luma-muted)]">
                Start with
              </p>
              <p className="truncate font-display text-sm font-bold text-[var(--luma-ink)]">
                {station.title}
              </p>
              <p className="truncate text-xs text-[var(--luma-muted)]">
                {station.seedTrackTitle}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* Community View */
interface CommunityViewProps {
  communityPlaylists: CommunityPlaylist[];
  allTracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onPlayPlaylist: (tracks: Track[]) => void;
  onSaveToLibrary: (comm: CommunityPlaylist) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
}

export function CommunityView({
  communityPlaylists,
  allTracks,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onPlayPlaylist,
  onSaveToLibrary,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
}: CommunityViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const selected = communityPlaylists.find((c) => c.id === selectedId) || null;

  if (selected) {
    const tracks = selected.trackIds
      .map((id) => allTracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
        >
          <ArrowLeft size={14} />
          <span>All community playlists</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] items-end gap-6 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6">
          <CoverArt
            src={selected.cover}
            alt={selected.name}
            className="aspect-square w-full max-w-[200px] rounded-xl"
          />
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <ProfileMascot
                mascotId={selected.ownerMascot}
                accent={selected.ownerAccent}
                size={28}
              />
              <p className="text-xs font-semibold text-[var(--luma-violet)]">
                Curated by {selected.ownerName} · {selected.ownerHandle}
              </p>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--luma-ink)]">
              {selected.name}
            </h1>
            <p className="max-w-xl text-sm text-[var(--luma-muted)]">
              {selected.description}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onPlayPlaylist(tracks)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--luma-lime)] px-5 text-xs font-bold text-[var(--luma-lime-ink)] hover:brightness-95"
              >
                <Play size={15} fill="currentColor" />
                <span>Play playlist</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveToLibrary(selected);
                  setSavedToast(`Added "${selected.name}" to your playlists.`);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-4 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
              >
                <Plus size={15} />
                <span>Add to my library</span>
              </button>
            </div>
            {savedToast && (
              <p className="text-xs font-medium text-[var(--luma-lime)]">
                {savedToast}
              </p>
            )}
          </div>
        </div>

        <TrackTable
          tracks={tracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
          Community playlists
        </h1>
        <p className="text-sm text-[var(--luma-muted)]">
          Public mixes shared by LUMA listeners around the room.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {communityPlaylists.map((comm) => (
          <button
            key={comm.id}
            type="button"
            onClick={() => {
              setSavedToast(null);
              setSelectedId(comm.id);
            }}
            className="group flex flex-col rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
          >
            <div className="mb-3.5 aspect-square overflow-hidden rounded-lg">
              <CoverArt
                src={comm.cover}
                alt={comm.name}
                className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </div>
            <p className="font-display text-lg font-bold text-[var(--luma-ink)]">
              {comm.name}
            </p>
            <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-[var(--luma-muted)]">
              {comm.description}
            </p>
            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-[var(--luma-muted)]">
              <span className="flex items-center gap-2 font-medium text-[var(--luma-ink)]">
                <ProfileMascot
                  mascotId={comm.ownerMascot}
                  accent={comm.ownerAccent}
                  size={22}
                />
                {comm.ownerName}
              </span>
              <span className="font-mono-tabular">{comm.trackIds.length} songs</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* Collection View (Favorites, Recently Played, Downloads) */
interface CollectionViewProps {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyBody: string;
  tracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onExplore: () => void;
}

export function CollectionView({
  title,
  subtitle,
  emptyTitle,
  emptyBody,
  tracks,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
  onExplore,
}: CollectionViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
            {title}
          </h1>
          <p className="text-sm text-[var(--luma-muted)]">{subtitle}</p>
        </div>
        <span className="font-mono-tabular text-xs text-[var(--luma-muted)]">
          {tracks.length} {tracks.length === 1 ? "song" : "songs"}
        </span>
      </div>

      {tracks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)] px-6 py-14 text-center">
          <Clock3 size={24} className="mb-3 text-[var(--luma-muted)]" />
          <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
            {emptyTitle}
          </h2>
          <p className="max-w-md pt-1 pb-5 text-xs text-[var(--luma-muted)]">
            {emptyBody}
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="rounded-xl bg-[var(--luma-lime)] px-5 py-2.5 text-xs font-bold text-[var(--luma-lime-ink)]"
          >
            Explore music
          </button>
        </div>
      ) : (
        <TrackTable
          tracks={tracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
        />
      )}
    </div>
  );
}

/* Local Files View */
interface LocalFilesViewProps {
  localTracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onUploadFiles: (files: FileList) => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onRemoveLocal: (trackId: string) => void;
}

export function LocalFilesView({
  localTracks,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onUploadFiles,
  onPlayTrack,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
  onRemoveLocal,
}: LocalFilesViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
            Local Files
          </h1>
          <p className="text-sm text-[var(--luma-muted)]">
            Play MP3, WAV, FLAC, or M4A recordings stored on this device only.
          </p>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)]"
          >
            <Upload size={15} />
            <span>Add audio files</span>
          </button>
        </div>
      </div>

      {localTracks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)] px-6 py-14 text-center">
          <FileAudio size={26} className="mb-3 text-[var(--luma-muted)]" />
          <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
            No local music yet
          </h2>
          <p className="max-w-md pt-1 pb-5 text-xs text-[var(--luma-muted)]">
            Add audio files from this device to play them directly inside LUMA.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-5 py-2.5 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
          >
            Choose files from device
          </button>
        </div>
      ) : (
        <TrackTable
          tracks={localTracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
          onRemoveTrack={onRemoveLocal}
        />
      )}
    </div>
  );
}

/* Search Results View */
interface SearchResultsViewProps {
  query: string;
  allTracks: Track[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: Set<string>;
  downloadedIds: Set<string>;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (track: Track) => void;
  onClearSearch: () => void;
  onNavigate: (nav: NavSection) => void;
}

export function SearchResultsView({
  query,
  allTracks,
  currentTrackId,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onToggleLike,
  onToggleDownload,
  onAddToQueue,
  onAddToPlaylist,
  onClearSearch,
}: SearchResultsViewProps) {
  const q = query.trim().toLowerCase();
  const matches = allTracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
            Search results
          </h1>
          <p className="text-sm text-[var(--luma-muted)]">
            Showing matches for &ldquo;{query}&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={onClearSearch}
          className="rounded-lg border border-[var(--luma-border)] px-3.5 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
        >
          Clear search
        </button>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)] px-6 py-14 text-center">
          <Search size={24} className="mb-3 text-[var(--luma-muted)]" />
          <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
            No songs found
          </h2>
          <p className="max-w-md pt-1 pb-5 text-xs text-[var(--luma-muted)]">
            Try another song, artist, or album.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="rounded-xl bg-[var(--luma-lime)] px-5 py-2.5 text-xs font-bold text-[var(--luma-lime-ink)]"
          >
            Reset search
          </button>
        </div>
      ) : (
        <TrackTable
          tracks={matches}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={onPlayTrack}
          onToggleLike={onToggleLike}
          onToggleDownload={onToggleDownload}
          onAddToQueue={onAddToQueue}
          onAddToPlaylist={onAddToPlaylist}
        />
      )}
    </div>
  );
}
