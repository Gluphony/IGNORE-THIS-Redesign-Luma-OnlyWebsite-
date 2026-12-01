import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Palette, Pencil, Play, Plus, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { PROFILE_ACCENTS } from "../data/catalog";
import type { ListenerProfile, MascotId, Playlist, Track } from "../types/music";
import { BrandMark } from "./BrandMark";
import { CoverArt } from "./CoverArt";
import { MASCOT_IDS, ProfileMascot } from "./ProfileMascot";

interface ProfileViewProps {
  profile: ListenerProfile;
  allProfiles: ListenerProfile[];
  allTracks: Track[];
  likedCount: number;
  downloadedCount: number;
  playlists: Playlist[];
  syncBrandAccent: boolean;
  onToggleSyncBrandAccent: () => void;
  onUpdateProfile: (profileId: string, patch: Partial<ListenerProfile>) => void;
  onSwitchProfile: (profileId: string) => void;
  onCreateProfile: (name: string) => void;
  onPlayTrack: (track: Track) => void;
  onOpenPlaylist: (playlistId: string) => void;
}

export function ProfileView({
  profile,
  allProfiles,
  allTracks,
  likedCount,
  downloadedCount,
  playlists,
  syncBrandAccent,
  onToggleSyncBrandAccent,
  onUpdateProfile,
  onSwitchProfile,
  onCreateProfile,
  onPlayTrack,
  onOpenPlaylist,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [newProfileName, setNewProfileName] = useState("");
  const [addingListener, setAddingListener] = useState(false);

  const topTracks = [...allTracks].sort((a, b) => b.plays - a.plays).slice(0, 5);
  const topArtist = topTracks[0]?.artist || "The Weeknd";

  // Genre distribution across catalog plays
  const genreTotals = new Map<string, number>();
  let totalPlays = 0;
  for (const t of allTracks) {
    genreTotals.set(t.genre, (genreTotals.get(t.genre) || 0) + t.plays);
    totalPlays += t.plays;
  }
  const genreBreakdown = Array.from(genreTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const saveProfileEdits = (e: FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const clean = draftName.trim();
    const initials = clean
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || "")
      .join("") || "L";
    onUpdateProfile(profile.id, {
      name: clean,
      bio: draftBio.trim(),
      initials,
    });
    setEditing(false);
  };

  const handleAddListener = (e: FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    onCreateProfile(newProfileName.trim());
    setNewProfileName("");
    setAddingListener(false);
  };

  return (
    <div className="space-y-8">
      {/* 1. Listener Identity Header */}
      <section
        aria-label="Your listening profile"
        className="rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-6 lg:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <ProfileMascot
              mascotId={profile.mascot}
              accent={profile.accent}
              size={84}
              className="shrink-0"
            />
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--luma-lime)]">
                Your Listening Profile · {profile.role}
              </p>
              {editing ? (
                <form onSubmit={saveProfileEdits} className="space-y-2.5 pt-1">
                  <input
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-full max-w-sm rounded-lg border border-[var(--luma-lime)] bg-[var(--luma-canvas)] px-3 py-1.5 font-display text-xl font-bold text-[var(--luma-ink)] focus:outline-none"
                  />
                  <input
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    placeholder="Your listening note or favorite sound…"
                    className="w-full max-w-lg rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-1.5 text-xs text-[var(--luma-ink)] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--luma-lime)] px-3.5 py-1.5 text-xs font-bold text-[var(--luma-lime-ink)]"
                    >
                      <Check size={13} />
                      <span>Save profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg border border-[var(--luma-border)] px-3 py-1.5 text-xs text-[var(--luma-muted)]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--luma-ink)]">
                    {profile.name}
                  </h1>
                  <p className="max-w-xl text-sm text-[var(--luma-muted)]">
                    {profile.bio}
                  </p>
                  <p className="font-mono-tabular text-xs text-[var(--luma-muted)]">
                    {profile.handle} · {topArtist} leads your sound
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setDraftName(profile.name);
                  setDraftBio(profile.bio);
                  setEditing(true);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-4 text-xs font-semibold text-[var(--luma-ink)] hover:bg-[var(--luma-surface-hover)]"
              >
                <Pencil size={14} />
                <span>Edit profile</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onUpdateProfile(profile.id, {
                  shareStatsPublicly: !profile.shareStatsPublicly,
                })
              }
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                profile.shareStatsPublicly
                  ? "border-[var(--luma-violet)] bg-[var(--luma-violet-soft)] text-[var(--luma-violet)]"
                  : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)]"
              }`}
            >
              {profile.shareStatsPublicly ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>
                {profile.shareStatsPublicly ? "Public stats on" : "Stats private"}
              </span>
            </button>
          </div>
        </div>

        {/* Mascot & Accent Customizer */}
        <div className="mt-7 border-t border-[var(--luma-border)] pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <p className="pb-2.5 text-xs font-semibold text-[var(--luma-ink)]">
              Choose your LUMA mascot
            </p>
            <div className="flex flex-wrap gap-2">
              {MASCOT_IDS.map((mId: MascotId) => {
                const selected = profile.mascot === mId;
                return (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => onUpdateProfile(profile.id, { mascot: mId })}
                    aria-label={`Select ${mId} mascot`}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 transition-all ${
                      selected
                        ? "border-[var(--luma-lime)] bg-[var(--luma-surface-hover)] scale-[1.03]"
                        : "border-[var(--luma-border)] bg-[var(--luma-canvas)] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <ProfileMascot mascotId={mId} accent={profile.accent} size={36} />
                    <span className="text-[10px] font-medium capitalize text-[var(--luma-muted)]">
                      {mId}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--luma-ink)]">
                Profile accent frequency
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[var(--luma-muted)]">
                <BrandMark
                  size={20}
                  animated
                  colorOverride={syncBrandAccent ? profile.accent : undefined}
                />
                <span className="font-mono-tabular">
                  {syncBrandAccent ? `Synced (${profile.accent})` : "Classic LUMA"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {PROFILE_ACCENTS.map((hex) => {
                const active = profile.accent === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateProfile(profile.id, { accent: hex })}
                    aria-label={`Set profile accent ${hex}`}
                    className={`h-9 w-9 rounded-full border-2 transition-transform ${
                      active ? "scale-110 border-white" : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>

            {/* Activatable Profile Color Sync Mode */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3.5 py-3">
              <div className="flex items-start gap-2.5">
                <Palette size={15} className="mt-0.5 shrink-0 text-[var(--luma-lime)]" />
                <div>
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    Sync LUMA icon &amp; UI to profile color
                  </p>
                  <p className="text-[11px] text-[var(--luma-muted)]">
                    Replaces LUMA&apos;s green frequency accents across buttons, active tabs, and logo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={syncBrandAccent}
                aria-label="Toggle adaptive profile color theme"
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
        </div>
      </section>

      {/* 2. Listening Snapshot Stats */}
      <section aria-label="Listening summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4">
          <p className="text-xs text-[var(--luma-muted)]">Saved favorites</p>
          <p className="pt-1 font-display text-2xl font-bold tabular-nums text-[var(--luma-pink)]">
            {likedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4">
          <p className="text-xs text-[var(--luma-muted)]">Playlists built</p>
          <p className="pt-1 font-display text-2xl font-bold tabular-nums text-[var(--luma-violet)]">
            {playlists.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4">
          <p className="text-xs text-[var(--luma-muted)]">Offline cached</p>
          <p className="pt-1 font-display text-2xl font-bold tabular-nums text-[var(--luma-lime)]">
            {downloadedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4">
          <p className="text-xs text-[var(--luma-muted)]">Lead artist</p>
          <p className="pt-1 truncate font-display text-xl font-bold text-[var(--luma-ink)]">
            {topArtist}
          </p>
        </div>
      </section>

      {/* 3. Genre Frequency + Top Played Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label="Top songs in rotation"
          className="rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
              Your most played
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--luma-muted)]">
              Top {topTracks.length}
            </span>
          </div>

          <div className="divide-y divide-[var(--luma-border)]">
            {topTracks.map((track, idx) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onPlayTrack(track)}
                className="group flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:bg-[var(--luma-surface-hover)] rounded-lg px-2"
              >
                <span className="font-mono-tabular w-5 text-xs text-[var(--luma-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <CoverArt src={track.cover} alt={track.title} className="h-10 w-10 rounded-md shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {track.artist}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-[var(--luma-muted)]">
                  {track.plays} plays
                </span>
                <Play size={14} className="text-[var(--luma-lime)] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </section>

        <section
          aria-label="Sound signature by genre"
          className="rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
              Frequency breakdown
            </h2>
            <Sparkles size={15} className="text-[var(--luma-violet)]" />
          </div>

          <div className="space-y-4 pt-1">
            {genreBreakdown.map(([genre, plays], idx) => {
              const pct = totalPlays > 0 ? Math.round((plays / totalPlays) * 100) : 0;
              const barColor =
                idx === 0
                  ? "var(--luma-lime)"
                  : idx === 1
                  ? "var(--luma-violet)"
                  : idx === 2
                  ? "var(--luma-pink)"
                  : "var(--luma-muted)";
              return (
                <div key={genre} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--luma-ink)]">
                      {genre}
                    </span>
                    <span className="font-mono-tabular text-[var(--luma-muted)]">
                      {pct}% · {plays} plays
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--luma-canvas)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Your Playlists Shelf */}
          <div className="border-t border-[var(--luma-border)] pt-4">
            <p className="pb-2.5 text-xs font-semibold text-[var(--luma-ink)]">
              Playlists on your profile
            </p>
            <div className="flex flex-wrap gap-2">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onOpenPlaylist(pl.id)}
                  className="flex items-center gap-2 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
                >
                  <CoverArt src={pl.cover} alt={pl.name} className="h-5 w-5 rounded" />
                  <span>{pl.name}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Switch or Add Listener Strip */}
      <section
        aria-label="Switch listener"
        className="rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--luma-ink)]">
              Listener profiles on this device
            </h2>
            <p className="text-xs text-[var(--luma-muted)]">
              Switch spaces instantly or create a new listener profile.
            </p>
          </div>

          {!addingListener && allProfiles.length < 6 && (
            <button
              type="button"
              onClick={() => setAddingListener(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3.5 text-xs font-semibold text-[var(--luma-ink)] hover:border-[var(--luma-lime)]"
            >
              <Plus size={14} />
              <span>New listener</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {allProfiles.map((item) => {
            const isCurrent = item.id === profile.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchProfile(item.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  isCurrent
                    ? "border-[var(--luma-lime)] bg-[var(--luma-surface-hover)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-canvas)] hover:bg-[var(--luma-surface-hover)]"
                }`}
              >
                <ProfileMascot mascotId={item.mascot} accent={item.accent} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                    {item.name}
                  </p>
                  <p className="truncate text-xs text-[var(--luma-muted)]">
                    {item.role} {isCurrent ? "· Active" : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {addingListener && (
          <form onSubmit={handleAddListener} className="flex max-w-md gap-2 pt-1">
            <input
              autoFocus
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="New listener name…"
              className="h-9 flex-1 rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs text-[var(--luma-ink)] focus:border-[var(--luma-lime)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--luma-lime)] px-4 text-xs font-bold text-[var(--luma-lime-ink)]"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setAddingListener(false)}
              className="rounded-lg border border-[var(--luma-border)] px-3 text-xs text-[var(--luma-muted)]"
            >
              Cancel
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
