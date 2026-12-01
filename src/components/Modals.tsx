import { useState, type FormEvent } from "react";
import { Check, ListMusic, Moon, Palette, Plus, Radio, Sun, X } from "lucide-react";
import { motion } from "motion/react";
import type {
  ListenerProfile,
  NavSection,
  Playlist,
  Track,
} from "../types/music";
import { BrandMark } from "./BrandMark";
import { CoverArt } from "./CoverArt";
import { ProfileMascot } from "./ProfileMascot";

/* 1. Create Playlist Modal */
interface NewPlaylistModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
}

export function NewPlaylistModal({ open, onClose, onCreate }: NewPlaylistModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim());
    setName("");
    setDescription("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create playlist"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-[var(--luma-violet)] text-white">
              <ListMusic size={20} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
                New Playlist
              </h2>
              <p className="text-xs text-[var(--luma-muted)]">
                Build a mix around your frequency.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block pb-1.5 text-xs font-semibold text-[var(--luma-ink)]">
              Playlist name
            </label>
            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Late Night Vinyl"
              className="h-10 w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-sm text-[var(--luma-ink)] placeholder:text-[var(--luma-muted)] focus:border-[var(--luma-lime)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block pb-1.5 text-xs font-semibold text-[var(--luma-ink)]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional liner notes…"
              className="w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] p-3 text-sm text-[var(--luma-ink)] placeholder:text-[var(--luma-muted)] focus:border-[var(--luma-lime)] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--luma-border)] px-4 py-2 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--luma-lime)] px-4 py-2 text-xs font-bold text-[var(--luma-lime-ink)]"
            >
              Create Playlist
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

/* 2. Add Track to Playlist Modal */
interface AddToPlaylistModalProps {
  track: Track | null;
  playlists: Playlist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => void;
  onOpenNewPlaylist: () => void;
}

export function AddToPlaylistModal({
  track,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onOpenNewPlaylist,
}: AddToPlaylistModalProps) {
  if (!track) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add to playlist"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <CoverArt src={track.cover} alt={track.title} className="h-10 w-10 rounded-lg shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                {track.title}
              </p>
              <p className="truncate text-xs text-[var(--luma-muted)]">
                Add to playlist
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-1.5 max-h-64 overflow-y-auto luma-scroll">
          {playlists.map((pl) => {
            const included = pl.trackIds.includes(track.id);
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--luma-surface-hover)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--luma-ink)]">
                    {pl.name}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                    {pl.trackIds.length} tracks
                  </p>
                </div>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded ${
                    included
                      ? "bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                      : "border border-[var(--luma-border)] text-transparent"
                  }`}
                >
                  <Check size={13} />
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenNewPlaylist();
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--luma-border)] py-2 text-xs font-semibold text-[var(--luma-ink)] hover:border-[var(--luma-violet)] hover:text-[var(--luma-violet)]"
        >
          <Plus size={14} />
          <span>Create new playlist</span>
        </button>
      </motion.div>
    </div>
  );
}

/* 3. Listener Profile Switcher Modal */
interface ProfileModalProps {
  open: boolean;
  profiles: ListenerProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (name: string) => void;
  onOpenFullProfile: () => void;
  onClose: () => void;
}

export function ProfileSwitcherModal({
  open,
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onOpenFullProfile,
  onClose,
}: ProfileModalProps) {
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  if (!open) return null;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim());
    setNewName("");
    setCreating(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Switch listener profile"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-5">
          <div className="flex items-center gap-2.5">
            <BrandMark size={24} />
            <span className="font-display text-sm font-extrabold tracking-[0.16em] text-[var(--luma-ink)]">
              LUMA
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          >
            <X size={18} />
          </button>
        </div>

        <h2 className="font-display text-2xl font-bold text-[var(--luma-ink)]">
          Who&apos;s listening?
        </h2>
        <p className="pt-1 pb-5 text-sm text-[var(--luma-muted)]">
          Everyone keeps their own music, favorites, and listening history.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profiles.map((profile) => {
            const active = profile.id === activeProfileId;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  onSelectProfile(profile.id);
                  onClose();
                }}
                className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[var(--luma-lime)] bg-[var(--luma-surface-hover)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)] hover:bg-[var(--luma-surface-hover)]"
                }`}
              >
                <ProfileMascot
                  mascotId={profile.mascot}
                  accent={profile.accent}
                  size={44}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                    {profile.name}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {profile.role}
                  </p>
                </div>
              </button>
            );
          })}

          {!creating && profiles.length < 6 && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--luma-border)] p-3.5 text-xs font-semibold text-[var(--luma-muted)] hover:border-[var(--luma-lime)] hover:text-[var(--luma-ink)]"
            >
              <Plus size={16} />
              <span>Add listener</span>
            </button>
          )}
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="mt-4 flex gap-2">
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Listener name"
              className="h-10 flex-1 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-sm text-[var(--luma-ink)] focus:border-[var(--luma-lime)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)]"
            >
              Add
            </button>
          </form>
        )}

        <div className="mt-5 flex justify-end border-t border-[var(--luma-border)] pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullProfile();
            }}
            className="text-xs font-semibold text-[var(--luma-lime)] hover:underline"
          >
            Customize your profile & stats →
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* 4. Settings Modal (matches image_9b86091e.png) */
interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  onSetTheme: (t: "dark" | "light") => void;
  djMode: boolean;
  onToggleDjMode: () => void;
  activeProfile: ListenerProfile;
  syncBrandAccent: boolean;
  onToggleSyncBrandAccent: () => void;
  onToggleShareStats: () => void;
  onSyncLibrary: () => void;
  maintenanceEnabled: boolean;
  onToggleMaintenance: () => void;
  maintenanceMessage: string;
  onChangeMaintenanceMessage: (msg: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onSetTheme,
  djMode,
  onToggleDjMode,
  activeProfile,
  syncBrandAccent,
  onToggleSyncBrandAccent,
  onToggleShareStats,
  onSyncLibrary,
  maintenanceEnabled,
  onToggleMaintenance,
  maintenanceMessage,
  onChangeMaintenanceMessage,
}: SettingsModalProps) {
  const [syncedJustNow, setSyncedJustNow] = useState(false);
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="luma-scroll max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--luma-border)]">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--luma-ink)]">
              Settings
            </h2>
            <p className="text-xs text-[var(--luma-muted)]">
              Playback and account preferences for this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="divide-y divide-[var(--luma-border)]">
          {/* Appearance switch */}
          <div className="space-y-3.5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {theme === "dark" ? (
                  <Moon size={16} className="text-[var(--luma-lime)] shrink-0" />
                ) : (
                  <Sun size={16} className="text-[var(--luma-violet)] shrink-0" />
                )}
                <div>
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    Appearance
                  </p>
                  <p className="text-[11px] text-[var(--luma-muted)]">
                    {theme === "dark" ? "Dark theme" : "Light theme"} · saved on this device
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={theme === "dark"}
                aria-label="Toggle dark theme"
                onClick={() => onSetTheme(theme === "dark" ? "light" : "dark")}
                className={`relative h-7 w-12 rounded-full border transition-colors ${
                  theme === "dark"
                    ? "border-[var(--luma-lime)]/50 bg-[var(--luma-lime)]/25"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)]"
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full transition-transform ${
                    theme === "dark"
                      ? "translate-x-6 bg-white"
                      : "translate-x-1 bg-[var(--luma-muted)]"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Palette size={15} className="text-[var(--luma-lime)] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    Match LUMA UI to profile color
                  </p>
                  <p className="text-[11px] text-[var(--luma-muted)]">
                    Uses {activeProfile.accent} for the LUMA mark &amp; controls
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={syncBrandAccent}
                aria-label="Match LUMA UI to profile color"
                onClick={onToggleSyncBrandAccent}
                className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  syncBrandAccent
                    ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/25"
                    : "border-[var(--luma-border)] bg-[var(--luma-surface)]"
                }`}
              >
                <span
                  className={`block h-4 w-4 rounded-full transition-transform ${
                    syncBrandAccent
                      ? "translate-x-5 bg-[var(--luma-lime)]"
                      : "translate-x-1 bg-[var(--luma-muted)]"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Share listening stats */}
          <div className="py-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={activeProfile.shareStatsPublicly}
                onChange={onToggleShareStats}
                className="mt-0.5 h-4 w-4 rounded border-[var(--luma-border)] accent-[var(--luma-lime)]"
              />
              <div>
                <p className="text-xs font-semibold text-[var(--luma-ink)]">
                  Share listening stats
                </p>
                <p className="pt-0.5 text-[11px] leading-relaxed text-[var(--luma-muted)]">
                  Show your most-played songs, artists, and albums on your public profile. Your likes and private playlists stay private.
                </p>
              </div>
            </label>
          </div>

          {/* Listener Sync & DJ Crossfade */}
          <div className="space-y-3 py-4">
            <div>
              <p className="text-xs font-semibold text-[var(--luma-ink)]">
                Listener profile
              </p>
              <p className="pt-0.5 text-[11px] text-[var(--luma-muted)]">
                {activeProfile.handle} · {syncedJustNow ? "Synced just now" : "Changes queued on this device"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSyncedJustNow(true);
                  onSyncLibrary();
                }}
                className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#08090a] hover:brightness-95"
              >
                Sync library
              </button>
              <button
                type="button"
                onClick={onToggleDjMode}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  djMode
                    ? "border-[var(--luma-lime)] bg-[var(--luma-lime)]/15 text-[var(--luma-lime)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)]"
                }`}
              >
                <Radio size={13} />
                <span>DJ Mix Crossfade: {djMode ? "On" : "Off"}</span>
              </button>
            </div>
          </div>

          {/* Maintenance notice card */}
          <div className="py-4">
            <div className="space-y-3 rounded-xl border border-amber-500/40 bg-amber-950/15 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    Maintenance notice
                  </p>
                  <p className="pt-0.5 text-[11px] text-[var(--luma-muted)]">
                    Turn this on before an update so listeners know what is happening.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={maintenanceEnabled}
                  aria-label="Toggle maintenance notice"
                  onClick={onToggleMaintenance}
                  className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
                    maintenanceEnabled
                      ? "border-amber-400 bg-amber-400/25"
                      : "border-[var(--luma-border)] bg-[var(--luma-canvas)]"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full transition-transform ${
                      maintenanceEnabled
                        ? "translate-x-6 bg-amber-300"
                        : "translate-x-1 bg-[var(--luma-muted)]"
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block pb-1.5 text-[11px] font-semibold text-[var(--luma-ink)]">
                  Message for listeners
                </label>
                <input
                  value={maintenanceMessage}
                  onChange={(e) => onChangeMaintenanceMessage(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs text-[var(--luma-ink)] focus:border-amber-400 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-[var(--luma-muted)]">
                This appears in notification details. Active playback continues cleanly.
              </p>
            </div>
          </div>

          {/* Your data box */}
          <div className="pt-4">
            <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] p-4">
              <p className="text-xs font-semibold text-[var(--luma-ink)]">
                Your data
              </p>
              <p className="pt-1 text-[11px] leading-relaxed text-[var(--luma-muted)]">
                Likes, playlists, and listening history belong to this listener profile. Published playlists can be previewed in Community, and local audio files stay inside this browser.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* 5. Mobile Navigation Drawer */
interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  activeNav: NavSection;
  onNavigate: (nav: NavSection) => void;
}

const ALL_SECTIONS: NavSection[] = [
  "Browse",
  "Songs",
  "Albums",
  "Artists",
  "Radio",
  "Recently Played",
  "Favorite Songs",
  "Playlists",
  "Community",
  "Downloads",
  "Local Files",
  "Profile",
];

export function MobileMenuDrawer({
  open,
  onClose,
  activeNav,
  onNavigate,
}: MobileMenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className="fixed inset-0 z-50 flex bg-black/65 backdrop-blur-xs lg:hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-72 flex-col border-r border-[var(--luma-border)] bg-[var(--luma-sidebar)] p-5"
      >
        <div className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={26} />
            <span className="font-display text-base font-extrabold tracking-[0.16em] text-[var(--luma-ink)]">
              LUMA
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="text-[var(--luma-muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="luma-scroll flex-1 space-y-1 overflow-y-auto">
          {ALL_SECTIONS.map((nav) => {
            const active = activeNav === nav;
            return (
              <button
                key={nav}
                type="button"
                onClick={() => {
                  onNavigate(nav);
                  onClose();
                }}
                className={`flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active
                    ? "bg-[var(--luma-surface)] text-[var(--luma-lime)] font-semibold"
                    : "text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                }`}
              >
                {nav === "Profile" ? "Your Profile" : nav}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
