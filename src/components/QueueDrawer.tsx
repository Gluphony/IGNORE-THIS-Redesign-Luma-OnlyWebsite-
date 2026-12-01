import { ArrowDown, ArrowUp, Clock3, Play, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Track } from "../types/music";
import { CoverArt } from "./CoverArt";

interface QueueDrawerProps {
  open: boolean;
  onClose: () => void;
  currentTrack: Track;
  isPlaying: boolean;
  historyTracks: Track[];
  upNextTracks: Track[];
  onPlayTrack: (track: Track) => void;
  onMoveQueueItem: (index: number, delta: -1 | 1) => void;
  onRemoveFromQueue: (index: number) => void;
  onClearQueue: () => void;
}

export function QueueDrawer({
  open,
  onClose,
  currentTrack,
  isPlaying,
  historyTracks,
  upNextTracks,
  onPlayTrack,
  onMoveQueueItem,
  onRemoveFromQueue,
  onClearQueue,
}: QueueDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Play queue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--luma-border)] bg-[var(--luma-sidebar)] text-[var(--luma-ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--luma-border)] px-6 py-5">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight">
                  Play queue
                </h2>
                <p className="text-xs text-[var(--luma-muted)]">
                  {upNextTracks.length}{" "}
                  {upNextTracks.length === 1 ? "song" : "songs"} waiting
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close play queue"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--luma-border)] bg-[var(--luma-surface)] text-[var(--luma-muted)] hover:text-[var(--luma-ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="luma-scroll flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {/* Now Playing */}
              <div>
                <p className="pb-2.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--luma-muted)]">
                  Now playing
                </p>
                <div className="flex items-center gap-3.5 rounded-xl border border-[var(--luma-border)] bg-[var(--luma-surface)] p-3">
                  <CoverArt
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    className="h-14 w-14 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--luma-ink)]">
                      {currentTrack.title}
                    </p>
                    <p className="truncate text-xs text-[var(--luma-muted)]">
                      {currentTrack.artist} · {currentTrack.album}
                    </p>
                  </div>
                  {isPlaying ? (
                    <span className="flex h-4 items-end gap-0.5 px-1" aria-label="Playing">
                      <span className="luma-eq-bar w-0.5 h-3.5 rounded-full bg-[var(--luma-lime)]" />
                      <span className="luma-eq-bar w-0.5 h-3.5 rounded-full bg-[var(--luma-lime)]" />
                      <span className="luma-eq-bar w-0.5 h-3.5 rounded-full bg-[var(--luma-lime)]" />
                    </span>
                  ) : (
                    <Play size={16} className="text-[var(--luma-muted)]" />
                  )}
                </div>
              </div>

              {/* Up Next with Reorder */}
              <div>
                <div className="flex items-center justify-between pb-2.5">
                  <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--luma-muted)]">
                    Up next
                  </p>
                  {upNextTracks.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearQueue}
                      className="text-xs font-medium text-[var(--luma-muted)] hover:text-[var(--luma-lime)] transition-colors"
                    >
                      Clear queue
                    </button>
                  )}
                </div>

                {upNextTracks.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--luma-border)] px-4 py-6 text-center text-xs text-[var(--luma-muted)]">
                    Queue is empty. Add songs with the +Queue button anywhere on LUMA.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {upNextTracks.map((track, idx) => (
                      <motion.div
                        layout
                        key={`${track.id}-${idx}`}
                        className="group flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-[var(--luma-surface)]"
                      >
                        <span className="font-mono-tabular w-5 text-xs text-[var(--luma-muted)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <CoverArt
                          src={track.cover}
                          alt={track.title}
                          className="h-10 w-10 shrink-0 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => onPlayTrack(track)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-sm font-medium text-[var(--luma-ink)]">
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-[var(--luma-muted)]">
                            {track.artist}
                          </p>
                        </button>
                        <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveQueueItem(idx, -1)}
                            aria-label={`Move ${track.title} up`}
                            className="flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-ink)] disabled:opacity-30"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === upNextTracks.length - 1}
                            onClick={() => onMoveQueueItem(idx, 1)}
                            aria-label={`Move ${track.title} down`}
                            className="flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-ink)] disabled:opacity-30"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromQueue(idx)}
                            aria-label={`Remove ${track.title} from queue`}
                            className="flex h-7 w-7 items-center justify-center rounded text-[var(--luma-muted)] hover:text-[var(--luma-pink)]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Previously Played */}
              {historyTracks.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 pb-2.5 text-[var(--luma-muted)]">
                    <Clock3 size={13} />
                    <p className="text-[11px] font-semibold tracking-[0.08em] uppercase">
                      Previously played
                    </p>
                  </div>
                  <div className="space-y-1">
                    {historyTracks.slice(0, 5).map((track, idx) => (
                      <button
                        key={`hist-${track.id}-${idx}`}
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--luma-surface)]"
                      >
                        <CoverArt
                          src={track.cover}
                          alt={track.title}
                          className="h-9 w-9 shrink-0 rounded-md opacity-85"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-[var(--luma-ink)]">
                            {track.title}
                          </p>
                          <p className="truncate text-[11px] text-[var(--luma-muted)]">
                            {track.artist}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--luma-muted)]">
                          {track.duration}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
