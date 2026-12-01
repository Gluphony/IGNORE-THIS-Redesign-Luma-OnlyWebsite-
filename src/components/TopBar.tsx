import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronRight,
  Disc3,
  Download,
  ListMusic,
  Menu,
  Mic2,
  Moon,
  Palette,
  Radio,
  Search,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  Album,
  AppNotification,
  ArtistProfile,
  ListenerProfile,
  NavSection,
  Track,
  VisualizerMode,
} from "../types/music";
import { BrandMark } from "./BrandMark";
import { CoverArt } from "./CoverArt";
import { ProfileMascot } from "./ProfileMascot";

interface TopBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  isPlaying: boolean;
  tracks: Track[];
  albums: Album[];
  artists: ArtistProfile[];
  recentTracks: Track[];
  onSelectTrack: (track: Track) => void;
  onSelectAlbum: (album: Album) => void;
  onSelectArtist: (artistName: string) => void;
  onNavigate: (nav: NavSection) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  activeProfile: ListenerProfile;
  onOpenProfileView: () => void;
  onOpenProfileModal: () => void;
  onOpenFamilyGate?: () => void;
  onOpenSettings: () => void;
  onInstallApp: () => void;
  onOpenNowPlaying: () => void;
  onMatchBpm: () => void;
  visualizerOpen: boolean;
  visualizerMode: VisualizerMode;
  onToggleVisualizer: () => void;
  syncBrandAccent: boolean;
  onToggleSyncBrandAccent: () => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  query,
  onQueryChange,
  isPlaying,
  tracks,
  albums,
  artists,
  recentTracks,
  onSelectTrack,
  onSelectAlbum,
  onSelectArtist,
  onNavigate,
  theme,
  onToggleTheme,
  activeProfile,
  onOpenProfileView,
  onOpenProfileModal,
  onOpenFamilyGate,
  onOpenSettings,
  onInstallApp,
  onOpenNowPlaying,
  onMatchBpm,
  visualizerOpen,
  visualizerMode,
  onToggleVisualizer,
  syncBrandAccent,
  onToggleSyncBrandAccent,
  notifications,
  onMarkNotificationRead,
  onOpenMobileMenu,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const notifWrapRef = useRef<HTMLDivElement>(null);
  const profileWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (event.key === "Escape") {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifWrapRef.current && !notifWrapRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileWrapRef.current && !profileWrapRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const q = query.trim().toLowerCase();
  const matchedTracks = q
    ? tracks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            t.album.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : recentTracks.slice(0, 3);

  const matchedAlbums = q
    ? albums
        .filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.artist.toLowerCase().includes(q)
        )
        .slice(0, 2)
    : [];

  const matchedArtists = q
    ? artists
        .filter((a) => a.name.toLowerCase().includes(q))
        .slice(0, 2)
    : [];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex h-14 md:h-16 shrink-0 items-center justify-between gap-2.5 sm:gap-4 border-b border-[var(--luma-border)] bg-[var(--luma-canvas)]/92 px-3.5 sm:px-8 lg:px-10 backdrop-blur-md">
      {/* Mobile brand + drawer trigger (<768px only, tablets use icon rail) */}
      <div className="flex items-center gap-2 md:hidden shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-ink)]"
        >
          <Menu size={17} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("Browse")}
          className="hidden sm:flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <BrandMark size={22} animated={isPlaying} />
          <span className="font-display text-sm font-extrabold tracking-[0.16em] text-[var(--luma-ink)]">
            LUMA
          </span>
        </button>
      </div>

      {/* Search bar */}
      <div ref={searchWrapRef} className="relative flex-1 min-w-0 max-w-md lg:max-w-lg">
        <div
          className={`flex h-9 items-center gap-2 rounded-lg border px-3 transition-colors duration-150 ${
            searchFocused
              ? "border-[var(--luma-lime)] bg-[var(--luma-surface)]"
              : "border-[var(--luma-border)] bg-[var(--luma-surface)]/85 hover:bg-[var(--luma-surface)]"
          }`}
        >
          <Search
            size={14}
            className={
              query || searchFocused
                ? "text-[var(--luma-lime)] shrink-0"
                : "text-[var(--luma-muted)] shrink-0"
            }
          />
          <input
            ref={searchInputRef}
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search songs, albums, artists…"
            aria-label="Search music"
            className="w-full bg-transparent text-xs sm:text-sm text-[var(--luma-ink)] placeholder:text-[var(--luma-muted)] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="flex h-6 w-6 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block font-mono-tabular rounded border border-[var(--luma-border)] px-1.5 py-0.5 text-[10px] text-[var(--luma-muted)] whitespace-nowrap shrink-0">
              Ctrl K
            </kbd>
          )}
        </div>

        <AnimatePresence>
          {searchFocused && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="absolute left-0 right-0 top-11 z-30 overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--luma-border)] px-4 py-2.5 text-xs">
                <span className="font-semibold text-[var(--luma-ink)]">
                  {q ? "Top matches" : "Listen again"}
                </span>
                <span className="font-mono-tabular text-[var(--luma-muted)]">
                  {q
                    ? `${matchedTracks.length + matchedAlbums.length + matchedArtists.length} results`
                    : "From your history"}
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto p-1.5 luma-scroll">
                {matchedTracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      onSelectTrack(track);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                  >
                    <CoverArt
                      src={track.cover}
                      alt={track.title}
                      className="h-10 w-10 shrink-0 rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--luma-ink)]">
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-[var(--luma-muted)]">
                        {track.artist} · {track.album}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--luma-muted)]">
                      Song
                    </span>
                  </button>
                ))}

                {matchedArtists.map((artist) => (
                  <button
                    key={artist.id}
                    type="button"
                    onClick={() => {
                      onSelectArtist(artist.name);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                  >
                    <CoverArt
                      src={artist.cover}
                      alt={artist.name}
                      className="h-10 w-10 shrink-0 rounded-full"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--luma-ink)]">
                        {artist.name}
                      </p>
                      <p className="truncate text-xs text-[var(--luma-muted)]">
                        {artist.origin}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--luma-muted)]">
                      Artist
                    </span>
                  </button>
                ))}

                {matchedAlbums.map((album) => (
                  <button
                    key={album.id}
                    type="button"
                    onClick={() => {
                      onSelectAlbum(album);
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                  >
                    <CoverArt
                      src={album.cover}
                      alt={album.title}
                      className="h-10 w-10 shrink-0 rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--luma-ink)]">
                        {album.title}
                      </p>
                      <p className="truncate text-xs text-[var(--luma-muted)]">
                        {album.artist} · {album.year}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--luma-muted)]">
                      Album
                    </span>
                  </button>
                ))}

                {/* Instant Command Actions */}
                <div className="mt-1.5 border-t border-[var(--luma-border)] pt-2 px-1.5 pb-1">
                  <p className="px-1.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--luma-muted)]">
                    Quick actions
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenNowPlaying();
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                    >
                      <Mic2 size={13} className="text-[var(--luma-lime)] shrink-0" />
                      <span className="truncate">Now Playing</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onMatchBpm();
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-violet)]"
                    >
                      <Disc3 size={13} className="text-[var(--luma-violet)] shrink-0" />
                      <span className="truncate">Match Tempo Queue</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate("Playlists");
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                    >
                      <ListMusic size={13} className="text-[var(--luma-muted)] shrink-0" />
                      <span className="truncate">Smart Sort Playlists</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleSyncBrandAccent();
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                    >
                      <Palette size={13} className="text-[var(--luma-lime)] shrink-0" />
                      <span className="truncate">
                        {syncBrandAccent ? "Classic LUMA Green" : "Use Profile Color"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate("Radio");
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                    >
                      <Radio size={13} className="text-[var(--luma-lime)] shrink-0" />
                      <span className="truncate">Open Radio Stations</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleVisualizer();
                        setSearchFocused(false);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-2.5 py-2 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                    >
                      <span className="flex h-3 items-end gap-0.5 shrink-0" aria-hidden="true">
                        <span className={`w-0.5 rounded-full bg-[var(--luma-lime)] ${isPlaying ? "luma-eq-bar h-3" : "h-2"}`} />
                        <span className={`w-0.5 rounded-full bg-[var(--luma-violet)] ${isPlaying ? "luma-eq-bar h-3" : "h-3"}`} />
                        <span className={`w-0.5 rounded-full bg-[var(--luma-pink)] ${isPlaying ? "luma-eq-bar h-3" : "h-1.5"}`} />
                      </span>
                      <span className="truncate">Frequency Visualizer</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Utility actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleVisualizer}
          aria-pressed={visualizerOpen}
          aria-label="Toggle full-screen frequency visualizer"
          title="Frequency visualizer (V)"
          className={`inline-flex h-9 items-center gap-2 rounded-lg border px-2.5 sm:px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            visualizerOpen
              ? "border-[var(--luma-lime)] bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
              : visualizerMode !== "standard"
              ? "border-[var(--luma-lime)]/60 bg-[var(--luma-surface)] text-[var(--luma-lime)]"
              : "border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-ink)] hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)]"
          }`}
        >
          <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
            <span
              className={`w-0.5 rounded-full ${
                visualizerOpen ? "bg-[var(--luma-lime-ink)]" : "bg-[var(--luma-lime)]"
              } ${isPlaying ? "luma-eq-bar h-3" : "h-2"}`}
            />
            <span
              className={`w-0.5 rounded-full ${
                visualizerOpen ? "bg-[var(--luma-lime-ink)]" : "bg-[var(--luma-violet)]"
              } ${isPlaying ? "luma-eq-bar h-3" : "h-3"}`}
            />
            <span
              className={`w-0.5 rounded-full ${
                visualizerOpen ? "bg-[var(--luma-lime-ink)]" : "bg-[var(--luma-pink)]"
              } ${isPlaying ? "luma-eq-bar h-3" : "h-2.5"}`}
            />
          </span>
          <span className="hidden md:inline capitalize">
            {visualizerMode !== "standard" ? visualizerMode : "Visualizer"}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] transition-colors duration-150 hover:text-[var(--luma-ink)]"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications */}
        <div ref={notifWrapRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileMenuOpen(false);
            }}
            aria-label="Open notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] transition-colors duration-150 hover:text-[var(--luma-ink)]"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="font-mono-tabular absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--luma-violet)] px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-11 z-30 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[var(--luma-border)] px-4 py-3">
                  <span className="text-sm font-semibold text-[var(--luma-ink)]">
                    Activity
                  </span>
                  <span className="font-mono-tabular text-xs text-[var(--luma-muted)]">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="divide-y divide-[var(--luma-border)]">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onMarkNotificationRead(item.id);
                        if (item.targetNav) onNavigate(item.targetNav);
                        setNotifOpen(false);
                      }}
                      className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-semibold text-[var(--luma-ink)]">
                          {item.title}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--luma-muted)]">
                          {item.summary}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                          {item.timestamp} {!item.read ? "· Unread" : ""}
                        </p>
                      </div>
                      <ChevronRight size={15} className="mt-0.5 shrink-0 text-[var(--luma-muted)]" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Menu */}
        <div ref={profileWrapRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Open listener menu"
            className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[var(--luma-border)] bg-[var(--luma-surface)] transition-colors duration-150 hover:border-[var(--luma-lime)]"
          >
            <ProfileMascot
              mascotId={activeProfile.mascot}
              accent={activeProfile.accent}
              size={34}
            />
          </button>

          <AnimatePresence>
            {profileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-11 z-30 w-56 overflow-hidden rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-1.5 shadow-2xl"
              >
                <div className="border-b border-[var(--luma-border)] px-3 py-2.5">
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    {activeProfile.name}
                  </p>
                  <p className="text-[11px] text-[var(--luma-muted)]">
                    {activeProfile.handle} · {activeProfile.role}
                  </p>
                </div>
                <div className="pt-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenProfileView();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                  >
                    <UserRound size={14} className="text-[var(--luma-lime)]" />
                    <span>View your profile</span>
                  </button>
                  {onOpenFamilyGate && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenFamilyGate();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                    >
                      <Users size={14} className="text-[var(--luma-violet)]" />
                      <span>Who&apos;s listening?</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenProfileModal();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                  >
                    <Users size={14} className="text-[var(--luma-muted)]" />
                    <span>Quick switch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onInstallApp();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                  >
                    <Download size={14} className="text-[var(--luma-muted)]" />
                    <span>Install app</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleTheme();
                      setProfileMenuOpen(false);
                    }}
                    className="flex sm:hidden w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                  >
                    {theme === "dark" ? (
                      <Sun size={14} className="text-[var(--luma-lime)]" />
                    ) : (
                      <Moon size={14} className="text-[var(--luma-violet)]" />
                    )}
                    <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
                  >
                    <Settings size={14} className="text-[var(--luma-muted)]" />
                    <span>Settings</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
