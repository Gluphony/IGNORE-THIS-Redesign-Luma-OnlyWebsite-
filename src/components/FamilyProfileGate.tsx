import { FormEvent, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PROFILE_ACCENTS } from "../data/catalog";
import type { ListenerProfile, MascotId } from "../types/music";
import { BrandMark } from "./BrandMark";
import { MASCOT_IDS, ProfileMascot } from "./ProfileMascot";

interface FamilyProfileGateProps {
  profiles: ListenerProfile[];
  activeProfileId: string;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (payload: {
    name: string;
    accent: string;
    mascot: MascotId;
    avatarStyle: "mascot" | "initials";
    isGoogleSynced?: boolean;
  }) => void;
  onUpdateProfile: (profileId: string, patch: Partial<ListenerProfile>) => void;
  onDeleteProfile: (profileId: string) => void;
  onContinueWithGoogle: (googleName: string, googleHandle: string) => void;
}

export function FamilyProfileGate({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onContinueWithGoogle,
}: FamilyProfileGateProps) {
  const [manageMode, setManageMode] = useState(false);
  const [creating, setCreating] = useState(false);
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newMascot, setNewMascot] = useState<MascotId>("frog");
  const [newAccent, setNewAccent] = useState<string>(PROFILE_ACCENTS[1]);
  const [newStyle, setNewStyle] = useState<"mascot" | "initials">("mascot");

  const [editName, setEditName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("christhian.ortiz@gmail.com");

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    onCreateProfile({
      name: clean,
      accent: newAccent,
      mascot: newMascot,
      avatarStyle: newStyle,
    });
    setNewName("");
    setCreating(false);
  };

  const handleStartEdit = (profile: ListenerProfile) => {
    setEditingId(profile.id);
    setEditName(profile.name);
  };

  const handleSaveEdit = (profile: ListenerProfile) => {
    const clean = editName.trim();
    if (!clean) return;
    const initials =
      clean
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("") || profile.initials;
    onUpdateProfile(profile.id, {
      name: clean,
      initials,
    });
    setEditingId(null);
  };

  const handleGoogleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = googleEmail.trim();
    if (!cleanEmail) return;
    const rawName = cleanEmail.split("@")[0].replace(/[._-]+/g, " ");
    const displayName = rawName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ") || "Google Listener";
    const handle = `@${cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "luma"}`;
    setGooglePromptOpen(false);
    onContinueWithGoogle(displayName, handle);
  };

  return (
    <div className="fixed inset-0 z-50 flex min-h-dvh flex-col justify-between overflow-y-auto bg-[var(--luma-canvas)] text-[var(--luma-ink)]">
      {/* Top Bar matching Family Screen */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-[var(--luma-border)] px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <BrandMark size={24} />
          <span className="font-display text-sm font-extrabold tracking-[0.2em] text-[var(--luma-ink)]">
            LUMA
          </span>
        </div>
        <p className="text-xs font-medium text-[var(--luma-muted)]">
          A personal listening space
        </p>
      </header>

      {/* Center Stage */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full space-y-8"
        >
          <div className="space-y-3">
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--luma-muted)]">
              YOUR LIBRARY, YOUR SOUND
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--luma-ink)]">
              Who&apos;s listening?
            </h1>
            <p className="mx-auto max-w-md text-xs sm:text-sm text-[var(--luma-muted)]">
              Everyone keeps their own music, favorites, and listening history.
            </p>
          </div>

          {/* Profile Tiles Row */}
          <div className="flex flex-wrap items-start justify-center gap-4 sm:gap-6">
            {profiles.map((profile) => {
              const isCurrent = profile.id === activeProfileId;
              const isEditing = editingId === profile.id;
              const useMascot = profile.avatarStyle !== "initials";

              return (
                <div
                  key={profile.id}
                  className="group relative flex w-24 sm:w-28 flex-col items-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (manageMode) {
                        handleStartEdit(profile);
                      } else {
                        onSelectProfile(profile.id);
                      }
                    }}
                    className={`relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center overflow-hidden rounded-2xl border transition-all duration-150 ${
                      isCurrent && !manageMode
                        ? "border-[var(--luma-lime)] shadow-lg"
                        : "border-[var(--luma-border)] hover:-translate-y-0.5 hover:border-[var(--luma-lime)]/70"
                    }`}
                    style={{
                      backgroundColor: useMascot
                        ? `${profile.accent}1f`
                        : `${profile.accent}24`,
                      boxShadow:
                        isCurrent && !manageMode
                          ? `0 0 24px ${profile.accent}2e`
                          : undefined,
                    }}
                  >
                    {useMascot ? (
                      <ProfileMascot
                        mascotId={profile.mascot}
                        accent={profile.accent}
                        size={74}
                      />
                    ) : (
                      <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--luma-ink)]">
                        {profile.initials}
                      </span>
                    )}

                    {manageMode && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
                        <Pencil size={18} className="text-white" />
                      </span>
                    )}
                  </button>

                  {isEditing ? (
                    <div className="flex w-full items-center gap-1">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveEdit(profile);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                        className="w-full rounded-md border border-[var(--luma-lime)] bg-[var(--luma-surface)] px-2 py-1 text-center text-xs text-[var(--luma-ink)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(profile)}
                        aria-label="Save name"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                      >
                        <Check size={12} />
                      </button>
                    </div>
                  ) : (
                    <span className="w-full truncate text-xs font-medium text-[var(--luma-muted)] group-hover:text-[var(--luma-ink)] transition-colors">
                      {profile.name}
                    </span>
                  )}

                  {manageMode && !isEditing && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProfile(profile.id, {
                            avatarStyle: useMascot ? "initials" : "mascot",
                          })
                        }
                        className="rounded border border-[var(--luma-border)] bg-[var(--luma-surface)] px-1.5 py-0.5 text-[10px] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                      >
                        {useMascot ? "Initials" : "Mascot"}
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(profile.id)}
                          aria-label={`Remove ${profile.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] hover:border-[var(--luma-pink)] hover:text-[var(--luma-pink)]"
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Listener dashed square */}
            <div className="flex w-24 sm:w-28 flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCreating((v) => !v);
                  setGooglePromptOpen(false);
                }}
                aria-label="Add listener"
                className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl border border-dashed border-[var(--luma-border)] bg-[var(--luma-surface)]/45 text-[var(--luma-muted)] transition-colors hover:border-[var(--luma-lime)] hover:text-[var(--luma-ink)]"
              >
                <Plus size={22} />
              </button>
              <span className="text-xs font-medium text-[var(--luma-muted)]">
                Add listener
              </span>
            </div>
          </div>

          {/* Inline Create Listener Form */}
          <AnimatePresence>
            {creating && (
              <motion.form
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                onSubmit={handleCreateSubmit}
                className="mx-auto max-w-md space-y-3 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 text-left shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--luma-ink)]">
                    New family listener
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreating(false)}
                    aria-label="Close"
                    className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Listener name (e.g. Mateo)"
                  required
                  className="h-9 w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs text-[var(--luma-ink)] placeholder:text-[var(--luma-muted)] focus:border-[var(--luma-lime)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(["mascot", "initials"] as const).map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setNewStyle(style)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                          newStyle === style
                            ? "border-[var(--luma-lime)] bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                            : "border-[var(--luma-border)] bg-[var(--luma-canvas)] text-[var(--luma-muted)]"
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {PROFILE_ACCENTS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setNewAccent(hex)}
                        aria-label={`Accent ${hex}`}
                        className={`h-5 w-5 rounded-full transition-transform ${
                          newAccent === hex ? "scale-110 ring-2 ring-white" : ""
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {newStyle === "mascot" && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {MASCOT_IDS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setNewMascot(m)}
                        className={`rounded-lg border p-1 transition-colors ${
                          newMascot === m
                            ? "border-[var(--luma-lime)] bg-[var(--luma-canvas)]"
                            : "border-transparent opacity-70 hover:opacity-100"
                        }`}
                      >
                        <ProfileMascot mascotId={m} accent={newAccent} size={28} />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCreating(false)}
                    className="rounded-lg border border-[var(--luma-border)] px-3 py-1.5 text-xs text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[var(--luma-lime)] px-4 py-1.5 text-xs font-bold text-[var(--luma-lime-ink)]"
                  >
                    Create &amp; enter
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Continue with Google + Manage Profiles */}
          <div className="space-y-4 pt-2">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setGooglePromptOpen((v) => !v);
                  setCreating(false);
                }}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] px-5 text-xs font-semibold text-[var(--luma-ink)] transition-colors hover:border-[var(--luma-lime)] hover:bg-[var(--luma-surface-hover)]"
              >
                Continue with Google
              </button>
            </div>

            <AnimatePresence>
              {googlePromptOpen && (
                <motion.form
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleGoogleSubmit}
                  className="mx-auto max-w-sm space-y-3 rounded-2xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-4 text-left shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[var(--luma-ink)]">
                      Restore Google-synced LUMA library
                    </p>
                    <button
                      type="button"
                      onClick={() => setGooglePromptOpen(false)}
                      aria-label="Close"
                      className="text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    required
                    className="h-9 w-full rounded-lg border border-[var(--luma-border)] bg-[var(--luma-canvas)] px-3 text-xs text-[var(--luma-ink)] focus:border-[var(--luma-lime)] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setGooglePromptOpen(false)}
                      className="rounded-lg border border-[var(--luma-border)] px-3 py-1.5 text-xs text-[var(--luma-muted)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[var(--luma-lime)] px-4 py-1.5 text-xs font-bold text-[var(--luma-lime-ink)]"
                    >
                      Sync &amp; continue
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setManageMode((v) => !v);
                  setEditingId(null);
                }}
                className={`rounded-lg border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  manageMode
                    ? "border-[var(--luma-lime)] bg-[var(--luma-lime)] text-[var(--luma-lime-ink)]"
                    : "border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
                }`}
              >
                {manageMode ? "Done managing" : "Manage profiles"}
              </button>
              <span className="font-mono-tabular text-xs text-[var(--luma-muted)]">
                {profiles.length} {profiles.length === 1 ? "listener" : "listeners"}
              </span>
            </div>

            <p className="text-[11px] text-[var(--luma-muted)]">
              Device profiles stay on this device. Google profiles can restore their library on another device.
            </p>
          </div>
        </motion.div>
      </main>

      {/* Bottom Bar matching Family Screen */}
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-[var(--luma-border)] px-5 py-4 text-xs text-[var(--luma-muted)] sm:px-8">
        <span>Every profile has its own library.</span>
        <span>Choose a listener to continue</span>
      </footer>
    </div>
  );
}
