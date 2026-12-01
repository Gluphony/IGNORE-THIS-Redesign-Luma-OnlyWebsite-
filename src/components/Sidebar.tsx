import {
  ChevronRight,
  Clock3,
  Compass,
  Disc3,
  Download,
  FileAudio,
  Globe,
  Heart,
  ListMusic,
  Mic2,
  Music2,
  Plus,
  Radio,
} from "lucide-react";
import { motion } from "motion/react";
import type { ListenerProfile, NavSection, Playlist } from "../types/music";
import { BrandMark } from "./BrandMark";
import { CoverArt } from "./CoverArt";
import { ProfileMascot } from "./ProfileMascot";

interface SidebarProps {
  activeNav: NavSection;
  selectedPlaylistId: string | null;
  isPlaying: boolean;
  onNavigate: (nav: NavSection) => void;
  onOpenPlaylist: (playlistId: string) => void;
  onCreatePlaylist: () => void;
  onOpenProfileView: () => void;
  playlists: Playlist[];
  likedCount: number;
  downloadedCount: number;
  localCount: number;
  activeProfile: ListenerProfile;
  topArtist: string;
}

const DISCOVER_ITEMS: { label: NavSection; icon: typeof Compass }[] = [
  { label: "Browse", icon: Compass },
  { label: "Songs", icon: Music2 },
  { label: "Albums", icon: Disc3 },
  { label: "Artists", icon: Mic2 },
  { label: "Radio", icon: Radio },
];

const LIBRARY_ITEMS: { label: NavSection; icon: typeof Clock3 }[] = [
  { label: "Recently Played", icon: Clock3 },
  { label: "Favorite Songs", icon: Heart },
  { label: "Downloads", icon: Download },
  { label: "Local Files", icon: FileAudio },
  { label: "Community", icon: Globe },
  { label: "Playlists", icon: ListMusic },
];

export function Sidebar({
  activeNav,
  selectedPlaylistId,
  isPlaying,
  onNavigate,
  onOpenPlaylist,
  onCreatePlaylist,
  onOpenProfileView,
  playlists,
  likedCount,
  downloadedCount,
  localCount,
  activeProfile,
  topArtist,
}: SidebarProps) {
  const getCount = (label: NavSection): number | null => {
    if (label === "Favorite Songs") return likedCount;
    if (label === "Downloads") return downloadedCount;
    if (label === "Local Files") return localCount;
    if (label === "Playlists") return playlists.length;
    return null;
  };

  return (
    <>
      {/* Tablet Compact Icon Rail (768px - 1023px) */}
      <aside
        aria-label="Tablet navigation rail"
        className="hidden md:flex lg:hidden w-[76px] shrink-0 flex-col items-center border-r border-[var(--luma-border)] bg-[var(--luma-sidebar)] py-5 select-none"
      >
        <button
          type="button"
          onClick={() => onNavigate("Browse")}
          aria-label="LUMA Browse"
          className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl transition-opacity hover:opacity-90"
        >
          <BrandMark size={28} animated={isPlaying} />
        </button>

        <div className="luma-scroll flex flex-1 flex-col items-center gap-1.5 overflow-y-auto px-2">
          {[...DISCOVER_ITEMS, ...LIBRARY_ITEMS].map(({ label, icon: Icon }) => {
            const isActive = activeNav === label && !selectedPlaylistId;
            return (
              <button
                key={`rail-${label}`}
                type="button"
                onClick={() => onNavigate(label)}
                title={label}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? "bg-[var(--luma-surface)] text-[var(--luma-lime)]"
                    : "text-[var(--luma-muted)] hover:bg-[var(--luma-surface-hover)] hover:text-[var(--luma-ink)]"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--luma-lime)]" />
                )}
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.75} />
              </button>
            );
          })}

          <button
            type="button"
            onClick={onCreatePlaylist}
            title="New playlist"
            aria-label="New playlist"
            className="mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)]/50 text-[var(--luma-ink)] hover:border-[var(--luma-lime)] hover:text-[var(--luma-lime)]"
          >
            <Plus size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenProfileView}
          title={`${activeProfile.name} profile`}
          aria-label={`Open ${activeProfile.name} profile`}
          className={`mt-4 flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
            activeNav === "Profile"
              ? "border-[var(--luma-lime)]"
              : "border-[var(--luma-border)] hover:border-[var(--luma-lime)]"
          }`}
        >
          <ProfileMascot
            mascotId={activeProfile.mascot}
            accent={activeProfile.accent}
            size={36}
          />
        </button>
      </aside>

      {/* Desktop Full Sidebar (1024px+) */}
      <aside
        aria-label="Primary sidebar"
        className="hidden lg:flex w-[248px] shrink-0 flex-col border-r border-[var(--luma-border)] bg-[var(--luma-sidebar)] px-4 py-6 select-none"
      >
      {/* LUMA Brand Lockup */}
      <button
        type="button"
        onClick={() => onNavigate("Browse")}
        className="mb-8 flex items-center gap-3 px-2 text-left transition-opacity duration-150 hover:opacity-90"
      >
        <BrandMark size={28} animated={isPlaying} />
        <span className="font-display text-base font-extrabold tracking-[0.2em] text-[var(--luma-ink)]">
          LUMA
        </span>
      </button>

      <div className="luma-scroll flex-1 overflow-y-auto pr-1 space-y-7">
        {/* Discover */}
        <div>
          <p className="px-3 pb-2 text-[11px] font-medium tracking-[0.06em] text-[var(--luma-muted)]">
            Discover
          </p>
          <nav aria-label="Discover music" className="space-y-0.5">
            {DISCOVER_ITEMS.map(({ label, icon: Icon }) => {
              const isActive = activeNav === label && !selectedPlaylistId;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onNavigate(label)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? "text-[var(--luma-ink)] font-semibold bg-[var(--luma-surface)]/80"
                      : "text-[var(--luma-muted)] hover:bg-[var(--luma-surface-hover)]/60 hover:text-[var(--luma-ink)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="luma-sidebar-bar"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--luma-lime)]"
                    />
                  )}
                  <Icon
                    size={16}
                    strokeWidth={isActive ? 2.2 : 1.75}
                    className={`shrink-0 ${isActive ? "text-[var(--luma-lime)]" : ""}`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Your Music */}
        <div>
          <p className="px-3 pb-2 text-[11px] font-medium tracking-[0.06em] text-[var(--luma-muted)]">
            Library
          </p>
          <nav aria-label="Personal library" className="space-y-0.5">
            {LIBRARY_ITEMS.map(({ label, icon: Icon }) => {
              const isActive = activeNav === label && !selectedPlaylistId;
              const count = getCount(label);
              const displayLabel = label === "Community" ? "Community" : label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onNavigate(label)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? "text-[var(--luma-ink)] font-semibold bg-[var(--luma-surface)]/80"
                      : "text-[var(--luma-muted)] hover:bg-[var(--luma-surface-hover)]/60 hover:text-[var(--luma-ink)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="luma-sidebar-bar"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[var(--luma-lime)]"
                    />
                  )}
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      strokeWidth={isActive ? 2.2 : 1.75}
                      className={`shrink-0 ${
                        isActive
                          ? label === "Favorite Songs"
                            ? "text-[var(--luma-pink)]"
                            : "text-[var(--luma-lime)]"
                          : ""
                      }`}
                    />
                    <span className="truncate">{displayLabel}</span>
                  </span>
                  {count !== null && (
                    <span className="font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Your Playlists */}
        <div>
          <div className="flex items-center justify-between px-3 pb-2">
            <span className="text-[11px] font-medium tracking-[0.06em] text-[var(--luma-muted)]">
              Playlists
            </span>
            <button
              type="button"
              onClick={onCreatePlaylist}
              title="New playlist"
              aria-label="Create new playlist"
              className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--luma-muted)] transition-colors hover:bg-[var(--luma-surface-hover)] hover:text-[var(--luma-lime)]"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="space-y-0.5">
            {playlists.slice(0, 4).map((pl) => {
              const isSelected = activeNav === "Playlists" && selectedPlaylistId === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onOpenPlaylist(pl.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-colors duration-150 ${
                    isSelected
                      ? "bg-[var(--luma-surface)] text-[var(--luma-ink)]"
                      : "hover:bg-[var(--luma-surface-hover)]/60"
                  }`}
                >
                  <CoverArt
                    src={pl.cover}
                    alt={pl.name}
                    className="h-8 w-8 shrink-0 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[13px] font-medium ${
                        isSelected ? "text-[var(--luma-lime)]" : "text-[var(--luma-ink)]"
                      }`}
                    >
                      {pl.name}
                    </p>
                    <p className="font-mono-tabular truncate text-[11px] text-[var(--luma-muted)]">
                      {pl.trackIds.length} tracks
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Listening Profile Footer */}
      <button
        type="button"
        onClick={onOpenProfileView}
        aria-current={activeNav === "Profile" ? "page" : undefined}
        className={`mt-4 flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 ${
          activeNav === "Profile"
            ? "bg-[var(--luma-surface)]"
            : "hover:bg-[var(--luma-surface-hover)]/70"
        }`}
      >
        <ProfileMascot
          mascotId={activeProfile.mascot}
          accent={activeProfile.accent}
          size={36}
          className="shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-[var(--luma-ink)]">
            {activeProfile.name}
          </p>
          <p className="truncate text-[11px] text-[var(--luma-muted)]">
            {topArtist} · Profile
          </p>
        </div>
        <ChevronRight size={14} className="shrink-0 text-[var(--luma-muted)]" />
      </button>
    </aside>
    </>
  );
}
