import { AnimatePresence, motion } from "motion/react";

interface AppPreloadOverlayProps {
  open: boolean;
  label?: string;
}

export function AppPreloadOverlay({
  open,
  label = "LOADING MUSIC CATALOG",
}: AppPreloadOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/82 px-6 text-center backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-6"
          >
            {/* Outer Orbital Preload Ring matching LUMA App Loader */}
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-[#0d0e11]/90 shadow-2xl">
              <div
                aria-hidden="true"
                className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[var(--luma-lime)] border-r-[var(--luma-lime)]/35"
                style={{ animationDuration: "1.15s" }}
              />
              <div
                aria-hidden="true"
                className="flex h-10 items-end gap-1.5"
              >
                <span className="luma-eq-bar w-1.5 h-5 rounded-full bg-white/85" />
                <span className="luma-eq-bar w-1.5 h-8 rounded-full bg-[var(--luma-lime)]" />
                <span className="luma-eq-bar w-1.5 h-6 rounded-full bg-white/85" />
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-display text-lg sm:text-xl font-bold tracking-[0.5em] text-white pl-[0.5em]">
                LUMA
              </p>
              <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
                {label}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
