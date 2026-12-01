import { useCallback, useEffect, useMemo, useState } from "react";
import { Compass, Heart, ListMusic, Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AppPreloadOverlay } from "./components/AppPreloadOverlay";
import { BrowseView } from "./components/BrowseView";
import {
  AlbumsView,
  ArtistsView,
  CollectionView,
  CommunityView,
  LocalFilesView,
  RadioView,
  SearchResultsView,
  SongsView,
} from "./components/CatalogViews";
import { FamilyProfileGate } from "./components/FamilyProfileGate";
import {
  AddToPlaylistModal,
  MobileMenuDrawer,
  NewPlaylistModal,
  ProfileSwitcherModal,
  SettingsModal,
} from "./components/Modals";
import { FrequencyVisualizerOverlay } from "./components/FrequencyVisualizerOverlay";
import { NowPlayingView } from "./components/NowPlayingView";
import { formatDuration, PlayerBar } from "./components/PlayerBar";
import { PlaylistsView } from "./components/PlaylistsView";
import { ProfileView } from "./components/ProfileView";
import { QueueDrawer } from "./components/QueueDrawer";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import {
  COMMUNITY_PLAYLISTS,
  COVERS,
  DEFAULT_PROFILES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLAYLISTS,
  PROFILE_ACCENTS,
  SEED_ALBUMS,
  SEED_ARTISTS,
  SEED_MOODS,
  SEED_STATIONS,
  SEED_TRACKS,
} from "./data/catalog";
import { sonaAudio } from "./lib/audioEngine";
import type {
  Album,
  AppNotification,
  CommunityPlaylist,
  ListenerProfile,
  MascotId,
  NavSection,
  Playlist,
  RadioStation,
  Track,
  VisualizerMode,
} from "./types/music";

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#08090a";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? "#08090a" : "#ffffff";
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(215, 255, 63, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("luma-theme") === "light" ? "light" : "dark";
  });

  const [syncBrandAccent, setSyncBrandAccent] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("luma-sync-accent") === "true";
  });

  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>(() => {
    if (typeof window === "undefined") return "spectrum";
    const saved = localStorage.getItem("luma-visualizer-mode");
    if (
      saved === "standard" ||
      saved === "spectrum" ||
      saved === "radial" ||
      saved === "horizon"
    ) {
      return saved;
    }
    return "spectrum";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("luma-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("luma-sync-accent", String(syncBrandAccent));
  }, [syncBrandAccent]);

  useEffect(() => {
    localStorage.setItem("luma-visualizer-mode", visualizerMode);
  }, [visualizerMode]);

  // Catalog & user state
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const allTracks = useMemo(() => [...SEED_TRACKS, ...localTracks], [localTracks]);

  const [activeNav, setActiveNav] = useState<NavSection>("Browse");
  const [query, setQuery] = useState("");
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedArtistName, setSelectedArtistName] = useState<string | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [selectedMoodId, setSelectedMoodId] = useState<string>(SEED_MOODS[0].id);

  // Playback state
  const [currentTrackId, setCurrentTrackId] = useState<string>(SEED_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [djMode, setDjMode] = useState(false);
  const [queueIds, setQueueIds] = useState<string[]>([
    SEED_TRACKS[1].id,
    SEED_TRACKS[2].id,
    SEED_TRACKS[3].id,
  ]);
  const [historyIds, setHistoryIds] = useState<string[]>([
    SEED_TRACKS[4].id,
    SEED_TRACKS[5].id,
  ]);

  // Library state
  const [likedIds, setLikedIds] = useState<Set<string>>(
    () => new Set(["trk-blinding-lights", "trk-do-i-wanna-know", "trk-solar-drift"])
  );
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(
    () => new Set(["trk-blinding-lights", "trk-midnight-transit"])
  );
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [profiles, setProfiles] = useState<ListenerProfile[]>(DEFAULT_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string>(DEFAULT_PROFILES[1].id);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    "Luma is being updated. Please wait before starting another online track."
  );

  // Startup Preload & Family Profile Selector Gate
  const [familyGateOpen, setFamilyGateOpen] = useState(true);
  const [preloadLabel, setPreloadLabel] = useState<string | null>(
    "LOADING MUSIC CATALOG"
  );

  useEffect(() => {
    const bootTimer = window.setTimeout(() => {
      setPreloadLabel(null);
    }, 680);
    return () => window.clearTimeout(bootTimer);
  }, []);

  // Overlays
  const [queueOpen, setQueueOpen] = useState(false);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [newPlaylistOpen, setNewPlaylistOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [playlistModalTrack, setPlaylistModalTrack] = useState<Track | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const currentTrack = useMemo(
    () => allTracks.find((t) => t.id === currentTrackId) || SEED_TRACKS[0],
    [allTracks, currentTrackId]
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (syncBrandAccent) {
      root.style.setProperty("--luma-lime", activeProfile.accent);
      root.style.setProperty("--luma-lime-ink", getContrastInk(activeProfile.accent));
      root.style.setProperty("--luma-lime-glow", hexToRgba(activeProfile.accent, 0.36));
    } else {
      root.style.removeProperty("--luma-lime");
      root.style.removeProperty("--luma-lime-ink");
      root.style.removeProperty("--luma-lime-glow");
    }
  }, [activeProfile.accent, syncBrandAccent, theme]);

  const toggleSyncBrandAccent = useCallback(() => {
    setSyncBrandAccent((prev) => {
      const next = !prev;
      showToast(
        next
          ? `LUMA UI & icon synced to ${activeProfile.accent}`
          : "Restored classic LUMA green frequency"
      );
      return next;
    });
  }, [activeProfile.accent, showToast]);

  const handleChangeVisualizerMode = useCallback(
    (mode: VisualizerMode) => {
      setVisualizerMode(mode);
      const labelMap: Record<VisualizerMode, string> = {
        standard: "Standard player layout",
        spectrum: "Spectrum bars across player",
        radial: "Radial orbital player ring",
        horizon: "Horizon mirrored wave",
      };
      showToast(`Visual mode: ${labelMap[mode]}`);
    },
    [showToast]
  );

  const cycleVisualizerMode = useCallback(() => {
    const order: VisualizerMode[] = ["standard", "spectrum", "radial", "horizon"];
    setVisualizerMode((prev) => {
      const next = order[(order.indexOf(prev) + 1) % order.length];
      const labelMap: Record<VisualizerMode, string> = {
        standard: "Standard player layout",
        spectrum: "Spectrum bars across player",
        radial: "Radial orbital player ring",
        horizon: "Horizon mirrored wave",
      };
      showToast(`Visual mode: ${labelMap[next]}`);
      return next;
    });
  }, [showToast]);

  const recentTracks = useMemo(() => {
    const ids = [currentTrackId, ...historyIds];
    const seen = new Set<string>();
    const list: Track[] = [];
    for (const id of ids) {
      if (seen.has(id)) continue;
      const found = allTracks.find((t) => t.id === id);
      if (found) {
        seen.add(id);
        list.push(found);
      }
    }
    for (const t of SEED_TRACKS) {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        list.push(t);
      }
    }
    return list;
  }, [allTracks, currentTrackId, historyIds]);

  const queueTracks = useMemo(
    () =>
      queueIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t)),
    [allTracks, queueIds]
  );

  const historyTracks = useMemo(
    () =>
      historyIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t)),
    [allTracks, historyIds]
  );

  const playTrack = useCallback(
    (track: Track, crossfadeOverride?: boolean) => {
      if (track.id !== currentTrackId) {
        setHistoryIds((prev) =>
          [currentTrackId, ...prev.filter((id) => id !== currentTrackId)].slice(0, 12)
        );
        setCurrentTrackId(track.id);
        setProgress(0);
      }
      setIsPlaying(true);
      sonaAudio.startTrack(
        track,
        track.id === currentTrackId ? progress : 0,
        crossfadeOverride ?? djMode
      );
    },
    [currentTrackId, djMode, progress]
  );

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      sonaAudio.pause();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      sonaAudio.startTrack(currentTrack, progress, false);
    }
  }, [currentTrack, isPlaying, progress]);

  const stepTrack = useCallback(
    (delta: number) => {
      if (delta > 0 && queueIds.length > 0 && !shuffle) {
        const [nextId, ...rest] = queueIds;
        const nextTrack = allTracks.find((t) => t.id === nextId);
        if (nextTrack) {
          setQueueIds(rest);
          playTrack(nextTrack, djMode);
          return;
        }
      }
      if (delta < 0 && progress > 4) {
        setProgress(0);
        sonaAudio.seekLocal(0);
        return;
      }
      const idx = allTracks.findIndex((t) => t.id === currentTrackId);
      if (shuffle && allTracks.length > 1) {
        const pool = allTracks.filter((t) => t.id !== currentTrackId);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        playTrack(pick, djMode);
        return;
      }
      const nextIdx = (idx + delta + allTracks.length) % allTracks.length;
      playTrack(allTracks[nextIdx], djMode);
    },
    [allTracks, currentTrackId, djMode, playTrack, progress, queueIds, shuffle]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + 1 >= currentTrack.durationSeconds) {
          if (repeat) {
            sonaAudio.seekLocal(0);
            return 0;
          }
          window.setTimeout(() => stepTrack(1), 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentTrack.durationSeconds, isPlaying, repeat, stepTrack]);

  useEffect(() => {
    return () => sonaAudio.stopAll();
  }, []);

  const handleSeek = (seconds: number) => {
    setProgress(seconds);
    sonaAudio.seekLocal(seconds);
  };

  const handleVolume = (vol: number) => {
    setVolume(vol);
    sonaAudio.setVolume(vol);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "n") {
        setNowPlayingOpen((v) => !v);
      } else if (e.key.toLowerCase() === "q") {
        setQueueOpen((v) => !v);
      } else if (e.key.toLowerCase() === "v") {
        setVisualizerOpen((v) => !v);
      } else if (e.key.toLowerCase() === "l") {
        setLikedIds((prev) => {
          const next = new Set(prev);
          if (next.has(currentTrack.id)) next.delete(currentTrack.id);
          else next.add(currentTrack.id);
          return next;
        });
      } else if (e.shiftKey && e.key === "ArrowRight") {
        stepTrack(1);
      } else if (e.shiftKey && e.key === "ArrowLeft") {
        stepTrack(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentTrack.id, stepTrack, togglePlay]);

  const toggleLike = (trackId: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  };

  const toggleDownload = (trackId: string) => {
    setDownloadedIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) {
        next.delete(trackId);
        showToast("Removed from offline downloads");
      } else {
        next.add(trackId);
        showToast("Saved for offline playback");
      }
      return next;
    });
  };

  const handleAddToQueue = (track: Track) => {
    setQueueIds((prev) => [...prev, track.id]);
    showToast(`Added "${track.title}" to Play queue`);
  };

  const handleMoveQueueItem = (index: number, delta: -1 | 1) => {
    setQueueIds((prev) => {
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
  };

  const navigate = (nav: NavSection) => {
    setActiveNav(nav);
    setQuery("");
    setNowPlayingOpen(false);
    setSelectedAlbumId(null);
    setSelectedArtistName(null);
    if (nav !== "Playlists") {
      setSelectedPlaylistId(null);
    }
  };

  const handleCreatePlaylist = (name: string, description: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description,
      cover: currentTrack.cover || COVERS.velvetEcho,
      trackIds: [currentTrack.id],
      isPublic: false,
    };
    setPlaylists((prev) => [newPl, ...prev]);
    setActiveNav("Playlists");
    setSelectedPlaylistId(newPl.id);
    setNowPlayingOpen(false);
    showToast(`Created playlist "${name}"`);
  };

  const handleUpdatePlaylist = (playlistId: string, patch: Partial<Playlist>) => {
    setPlaylists((prev) =>
      prev.map((pl) => (pl.id === playlistId ? { ...pl, ...patch } : pl))
    );
  };

  const handleToggleTrackInPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.trackIds.includes(trackId);
        return {
          ...pl,
          trackIds: exists
            ? pl.trackIds.filter((id) => id !== trackId)
            : [...pl.trackIds, trackId],
        };
      })
    );
  };

  const handleMoveTrackInPlaylist = (
    playlistId: string,
    index: number,
    delta: -1 | 1
  ) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const nextIndex = index + delta;
        if (nextIndex < 0 || nextIndex >= pl.trackIds.length) return pl;
        const copy = [...pl.trackIds];
        const [item] = copy.splice(index, 1);
        copy.splice(nextIndex, 0, item);
        return { ...pl, trackIds: copy };
      })
    );
  };

  const handleStartSequence = (tracks: Track[], shuffleFirst = false) => {
    if (tracks.length === 0) return;
    const seq = shuffleFirst
      ? [...tracks].sort(() => Math.random() - 0.5)
      : tracks;
    setQueueIds(seq.slice(1).map((t) => t.id));
    playTrack(seq[0], false);
  };

  const handleStartRadio = (trackIds: string[]) => {
    const tracks = trackIds
      .map((id) => allTracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));
    handleStartSequence(tracks, false);
  };

  const handleMatchBpm = () => {
    const matched = [...allTracks]
      .filter((t) => t.id !== currentTrack.id)
      .sort(
        (a, b) =>
          Math.abs(a.bpm - currentTrack.bpm) - Math.abs(b.bpm - currentTrack.bpm)
      )
      .slice(0, 6);
    if (matched.length === 0) return;
    setQueueIds(matched.map((t) => t.id));
    showToast(`Matched ${matched.length} tracks around ${currentTrack.bpm} BPM`);
  };

  const handleSaveCommunityPlaylist = (comm: CommunityPlaylist) => {
    const exists = playlists.some((p) => p.name === comm.name);
    if (exists) return;
    setPlaylists((prev) => [
      {
        id: `pl-${comm.id}-${Date.now()}`,
        name: comm.name,
        description: comm.description,
        cover: comm.cover,
        trackIds: [...comm.trackIds],
        isPublic: false,
      },
      ...prev,
    ]);
  };

  const handleUploadLocalFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const objectUrl = URL.createObjectURL(file);
      const probe = new Audio(objectUrl);
      probe.addEventListener("loadedmetadata", () => {
        const durSec = Number.isFinite(probe.duration)
          ? Math.round(probe.duration)
          : 180;
        const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
        const newTrack: Track = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          artist: "Local Device",
          album: "Local Audio",
          year: new Date().getFullYear(),
          genre: "Local File",
          cover: COVERS.velvetEcho,
          duration: formatDuration(durSec),
          durationSeconds: durSec,
          plays: 1,
          bpm: 100,
          rootMidi: 48,
          localUrl: objectUrl,
          lyrics: [],
        };
        setLocalTracks((prev) => [newTrack, ...prev]);
      });
    });
  };

  const handleCreateProfile = (name: string) => {
    const clean = name.trim();
    const initials =
      clean
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("") || "L";
    const mascots = ["fox", "bear", "panda", "frog", "cat", "rabbit", "penguin"] as const;
    const created: ListenerProfile = {
      id: `prof-${Date.now()}`,
      name: clean,
      handle: `@${clean.toLowerCase().replace(/[^a-z0-9]/g, "") || "listener"}`,
      bio: "Exploring playlists and nocturnal tracks on LUMA.",
      role: "Listener",
      accent: PROFILE_ACCENTS[profiles.length % PROFILE_ACCENTS.length],
      mascot: mascots[profiles.length % mascots.length],
      initials,
      shareStatsPublicly: true,
    };
    setProfiles((prev) => [...prev, created]);
    setActiveProfileId(created.id);
    showToast(`Switched to ${created.name}`);
  };

  const handleUpdateProfile = (
    profileId: string,
    patch: Partial<ListenerProfile>
  ) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, ...patch } : p))
    );
  };

  const triggerCatalogPreload = useCallback((label = "LOADING MUSIC CATALOG") => {
    setPreloadLabel(label);
    window.setTimeout(() => {
      setPreloadLabel(null);
    }, 560);
  }, []);

  const handleEnterFromFamilyGate = (profileId: string) => {
    setActiveProfileId(profileId);
    setFamilyGateOpen(false);
    setActiveNav("Browse");
    setNowPlayingOpen(false);
    triggerCatalogPreload("LOADING MUSIC CATALOG");
    const target = profiles.find((p) => p.id === profileId);
    if (target) showToast(`Listening as ${target.name}`);
  };

  const handleCreateFamilyProfile = (payload: {
    name: string;
    accent: string;
    mascot: MascotId;
    avatarStyle: "mascot" | "initials";
    isGoogleSynced?: boolean;
  }) => {
    const clean = payload.name.trim();
    const initials =
      clean
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("") || "L";
    const created: ListenerProfile = {
      id: `prof-${Date.now()}`,
      name: clean,
      handle: `@${clean.toLowerCase().replace(/[^a-z0-9]/g, "") || "listener"}`,
      bio: "Personal playlists, liked tracks, and listening frequency on LUMA.",
      role: payload.isGoogleSynced ? "Google Synced" : "Family Member",
      accent: payload.accent,
      mascot: payload.mascot,
      initials,
      avatarStyle: payload.avatarStyle,
      isGoogleSynced: payload.isGoogleSynced,
      shareStatsPublicly: true,
    };
    setProfiles((prev) => [...prev, created]);
    setActiveProfileId(created.id);
    setFamilyGateOpen(false);
    setActiveNav("Browse");
    triggerCatalogPreload("LOADING MUSIC CATALOG");
    showToast(`Welcome, ${created.name}`);
  };

  const handleContinueWithGoogle = (googleName: string, googleHandle: string) => {
    const existing = profiles.find(
      (p) => p.handle.toLowerCase() === googleHandle.toLowerCase()
    );
    if (existing) {
      handleUpdateProfile(existing.id, { isGoogleSynced: true });
      handleEnterFromFamilyGate(existing.id);
      return;
    }
    const initials =
      googleName
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("") || "G";
    const created: ListenerProfile = {
      id: `prof-google-${Date.now()}`,
      name: googleName,
      handle: googleHandle,
      bio: "Google-restored LUMA library and listening frequency.",
      role: "Google Synced",
      accent: "#d7ff3f",
      mascot: "frog",
      initials,
      avatarStyle: "mascot",
      isGoogleSynced: true,
      shareStatsPublicly: true,
    };
    setProfiles((prev) => [...prev, created]);
    setActiveProfileId(created.id);
    setFamilyGateOpen(false);
    setActiveNav("Browse");
    triggerCatalogPreload("RESTORING GOOGLE LIBRARY");
    showToast(`Restored library for ${created.name}`);
  };

  const handleDeleteProfile = (profileId: string) => {
    setProfiles((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((p) => p.id !== profileId);
      if (profileId === activeProfileId && filtered.length > 0) {
        setActiveProfileId(filtered[0].id);
      }
      return filtered;
    });
    showToast("Removed listener profile");
  };

  const viewKey = query.trim()
    ? "search"
    : nowPlayingOpen
    ? "now-playing"
    : `${activeNav}-${selectedAlbumId || ""}-${selectedArtistName || ""}-${selectedPlaylistId || ""}`;

  const renderMainContent = () => {
    if (query.trim()) {
      return (
        <SearchResultsView
          query={query}
          allTracks={allTracks}
          currentTrackId={currentTrack.id}
          isPlaying={isPlaying}
          likedIds={likedIds}
          downloadedIds={downloadedIds}
          onPlayTrack={(t) => playTrack(t)}
          onToggleLike={toggleLike}
          onToggleDownload={toggleDownload}
          onAddToQueue={handleAddToQueue}
          onAddToPlaylist={setPlaylistModalTrack}
          onClearSearch={() => setQuery("")}
          onNavigate={navigate}
        />
      );
    }

    if (nowPlayingOpen) {
      return (
        <NowPlayingView
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          progress={progress}
          volume={volume}
          isLiked={likedIds.has(currentTrack.id)}
          visualizerMode={visualizerMode}
          onChangeVisualizerMode={handleChangeVisualizerMode}
          onOpenFullscreenVisualizer={() => setVisualizerOpen(true)}
          historyTracks={historyTracks}
          upNextTracks={queueTracks}
          recommendedAlbums={SEED_ALBUMS}
          onBack={() => setNowPlayingOpen(false)}
          onTogglePlay={togglePlay}
          onStepTrack={stepTrack}
          onSeek={handleSeek}
          onToggleLike={() => toggleLike(currentTrack.id)}
          onAddToQueue={handleAddToQueue}
          onAddToPlaylist={setPlaylistModalTrack}
          onShareTrack={(track) => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard
                .writeText(`${track.title} — ${track.artist} on LUMA`)
                .catch(() => {});
            }
            showToast(`Copied share details for "${track.title}"`);
          }}
          onMatchBpm={handleMatchBpm}
          onPlayTrack={(t) => playTrack(t)}
          onOpenAlbum={(album) => {
            setNowPlayingOpen(false);
            setActiveNav("Albums");
            setSelectedAlbumId(album.id);
          }}
          onViewAllAlbums={() => {
            setNowPlayingOpen(false);
            setActiveNav("Albums");
            setSelectedAlbumId(null);
          }}
          onOpenArtist={(name) => {
            setNowPlayingOpen(false);
            setActiveNav("Artists");
            setSelectedArtistName(name);
          }}
        />
      );
    }

    switch (activeNav) {
      case "Browse":
        return (
          <BrowseView
            featuredTrack={currentTrack}
            isPlaying={isPlaying}
            progress={progress}
            isFeaturedLiked={likedIds.has(currentTrack.id)}
            visualizerMode={visualizerMode}
            onChangeVisualizerMode={handleChangeVisualizerMode}
            likedIds={likedIds}
            recentTracks={recentTracks}
            upNextTrack={queueTracks[0]}
            likedCount={likedIds.size}
            playlistsCount={playlists.length}
            communityCount={COMMUNITY_PLAYLISTS.length}
            moods={SEED_MOODS}
            selectedMoodId={selectedMoodId}
            allTracks={allTracks}
            albums={SEED_ALBUMS}
            artists={SEED_ARTISTS}
            activeProfile={activeProfile}
            onSelectMood={setSelectedMoodId}
            onPlayTrack={(t) => playTrack(t)}
            onPlaySequence={(tracks) => {
              handleStartSequence(tracks, false);
              showToast(`Playing ${tracks.length}-track mix`);
            }}
            onPlayAlbum={(album: Album) => {
              handleStartRadio(album.trackIds);
              showToast(`Playing "${album.title}"`);
            }}
            onOpenAlbum={(album: Album) => {
              setActiveNav("Albums");
              setSelectedAlbumId(album.id);
            }}
            onTogglePlayFeatured={togglePlay}
            onNextTrack={() => stepTrack(1)}
            onSeek={handleSeek}
            onToggleLike={toggleLike}
            onAddToQueue={handleAddToQueue}
            onMatchBpm={handleMatchBpm}
            onOpenLyrics={() => setNowPlayingOpen(true)}
            onOpenArtist={(name) => {
              setActiveNav("Artists");
              setSelectedArtistName(name);
            }}
            onNavigate={navigate}
            onStartRadio={handleStartRadio}
            onAddToPlaylist={setPlaylistModalTrack}
          />
        );

      case "Songs":
        return (
          <SongsView
            allTracks={allTracks}
            recentTracks={recentTracks}
            likedIds={likedIds}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            onPlayTrack={(t) => playTrack(t)}
            onShuffleAll={(tracks) => {
              handleStartSequence(tracks, true);
              showToast("Shuffling songs");
            }}
            onToggleLike={toggleLike}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
          />
        );

      case "Albums":
        return (
          <AlbumsView
            albums={SEED_ALBUMS}
            allTracks={allTracks}
            selectedAlbumId={selectedAlbumId}
            onSelectAlbum={setSelectedAlbumId}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onPlayAlbum={(album: Album) => handleStartRadio(album.trackIds)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
          />
        );

      case "Artists":
        return (
          <ArtistsView
            artists={SEED_ARTISTS}
            allTracks={allTracks}
            selectedArtistName={selectedArtistName}
            onSelectArtist={setSelectedArtistName}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
          />
        );

      case "Radio":
        return (
          <RadioView
            stations={SEED_STATIONS}
            onStartStation={(station: RadioStation) => {
              handleStartRadio(station.trackIds);
              showToast(`Tuned into ${station.title}`);
            }}
          />
        );

      case "Recently Played":
        return (
          <CollectionView
            title="Recently Played"
            subtitle="Songs spun during your recent LUMA sessions."
            emptyTitle="No listening history yet"
            emptyBody="Play any song from Browse and it will stay here."
            tracks={historyTracks}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
            onExplore={() => navigate("Browse")}
          />
        );

      case "Favorite Songs":
        return (
          <CollectionView
            title="Favorite Songs"
            subtitle="Your liked tracks across every mood and album."
            emptyTitle="Your favorite songs are empty"
            emptyBody="Like any song on LUMA and it will appear here."
            tracks={allTracks.filter((t) => likedIds.has(t.id))}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
            onExplore={() => navigate("Browse")}
          />
        );

      case "Playlists":
        return (
          <PlaylistsView
            playlists={playlists}
            allTracks={allTracks}
            selectedPlaylistId={selectedPlaylistId}
            onSelectPlaylist={setSelectedPlaylistId}
            onCreatePlaylist={() => setNewPlaylistOpen(true)}
            onUpdatePlaylist={handleUpdatePlaylist}
            onDeletePlaylist={(id) =>
              setPlaylists((prev) => prev.filter((p) => p.id !== id))
            }
            onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
            onMoveTrackInPlaylist={handleMoveTrackInPlaylist}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            onPlayTrack={(t) => playTrack(t)}
            onPlayPlaylist={handleStartSequence}
            onAddToQueue={handleAddToQueue}
            onToggleLike={toggleLike}
          />
        );

      case "Community":
        return (
          <CommunityView
            communityPlaylists={COMMUNITY_PLAYLISTS}
            allTracks={allTracks}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onPlayPlaylist={(tracks) => handleStartSequence(tracks, false)}
            onSaveToLibrary={handleSaveCommunityPlaylist}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
          />
        );

      case "Downloads":
        return (
          <CollectionView
            title="Downloads"
            subtitle="Songs saved for offline playback."
            emptyTitle="No downloads yet"
            emptyBody="Save any song offline and it will appear here."
            tracks={allTracks.filter((t) => downloadedIds.has(t.id))}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onPlayTrack={(t) => playTrack(t)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
            onExplore={() => navigate("Browse")}
          />
        );

      case "Local Files":
        return (
          <LocalFilesView
            localTracks={localTracks}
            currentTrackId={currentTrack.id}
            isPlaying={isPlaying}
            likedIds={likedIds}
            downloadedIds={downloadedIds}
            onUploadFiles={handleUploadLocalFiles}
            onPlayTrack={(t) => playTrack(t)}
            onToggleLike={toggleLike}
            onToggleDownload={toggleDownload}
            onAddToQueue={handleAddToQueue}
            onAddToPlaylist={setPlaylistModalTrack}
            onRemoveLocal={(id) =>
              setLocalTracks((prev) => prev.filter((t) => t.id !== id))
            }
          />
        );

      case "Profile":
        return (
          <ProfileView
            profile={activeProfile}
            allProfiles={profiles}
            allTracks={allTracks}
            likedCount={likedIds.size}
            downloadedCount={downloadedIds.size}
            playlists={playlists}
            syncBrandAccent={syncBrandAccent}
            onToggleSyncBrandAccent={toggleSyncBrandAccent}
            onUpdateProfile={handleUpdateProfile}
            onSwitchProfile={(id) => {
              setActiveProfileId(id);
              const target = profiles.find((p) => p.id === id);
              if (target) showToast(`Switched to ${target.name}`);
            }}
            onCreateProfile={handleCreateProfile}
            onPlayTrack={(t) => playTrack(t)}
            onOpenPlaylist={(id) => {
              setActiveNav("Playlists");
              setSelectedPlaylistId(id);
            }}
          />
        );
    }
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--luma-canvas)] text-[var(--luma-ink)]">
      {/* Subtle Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.16 }}
            role="status"
            aria-live="polite"
            className="fixed right-5 top-20 z-50 rounded-xl border border-[var(--luma-lime)]/40 bg-[var(--luma-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--luma-ink)] shadow-2xl"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          activeNav={activeNav}
          selectedPlaylistId={selectedPlaylistId}
          isPlaying={isPlaying}
          onNavigate={navigate}
          onOpenPlaylist={(id) => {
            setActiveNav("Playlists");
            setSelectedPlaylistId(id);
            setNowPlayingOpen(false);
            setQuery("");
          }}
          onCreatePlaylist={() => setNewPlaylistOpen(true)}
          onOpenProfileView={() => navigate("Profile")}
          playlists={playlists}
          likedCount={likedIds.size}
          downloadedCount={downloadedIds.size}
          localCount={localTracks.length}
          activeProfile={activeProfile}
          topArtist={currentTrack.artist}
        />

        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <TopBar
            query={query}
            onQueryChange={setQuery}
            isPlaying={isPlaying}
            tracks={allTracks}
            albums={SEED_ALBUMS}
            artists={SEED_ARTISTS}
            recentTracks={recentTracks}
            onSelectTrack={(t) => {
              setQuery("");
              playTrack(t);
            }}
            onSelectAlbum={(alb) => {
              setQuery("");
              setNowPlayingOpen(false);
              setActiveNav("Albums");
              setSelectedAlbumId(alb.id);
            }}
            onSelectArtist={(name) => {
              setQuery("");
              setNowPlayingOpen(false);
              setActiveNav("Artists");
              setSelectedArtistName(name);
            }}
            onNavigate={navigate}
            theme={theme}
            onToggleTheme={() =>
              setTheme((prev) => (prev === "dark" ? "light" : "dark"))
            }
            activeProfile={activeProfile}
            onOpenProfileView={() => navigate("Profile")}
            onOpenProfileModal={() => setProfileModalOpen(true)}
            onOpenFamilyGate={() => setFamilyGateOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onInstallApp={() =>
              showToast("Install LUMA from your browser menu for desktop playback")
            }
            onOpenNowPlaying={() => setNowPlayingOpen(true)}
            onMatchBpm={handleMatchBpm}
            visualizerOpen={visualizerOpen}
            visualizerMode={visualizerMode}
            onToggleVisualizer={() => setVisualizerOpen((v) => !v)}
            syncBrandAccent={syncBrandAccent}
            onToggleSyncBrandAccent={toggleSyncBrandAccent}
            notifications={notifications}
            onMarkNotificationRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className="luma-scroll relative flex-1 min-w-0 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
            {maintenanceEnabled && maintenanceMessage.trim() && (
              <div className="mx-auto mb-6 max-w-[1360px] rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
                {maintenanceMessage}
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mx-auto max-w-[1360px]"
              >
                {renderMainContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Persistent Player Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        progress={progress}
        volume={volume}
        shuffle={shuffle}
        repeat={repeat}
        djMode={djMode}
        nowPlayingOpen={nowPlayingOpen}
        queueOpen={queueOpen}
        queueCount={queueIds.length}
        isLiked={likedIds.has(currentTrack.id)}
        isDownloaded={downloadedIds.has(currentTrack.id)}
        visualizerMode={visualizerMode}
        onCycleVisualizerMode={cycleVisualizerMode}
        onTogglePlay={togglePlay}
        onStepTrack={stepTrack}
        onSeek={handleSeek}
        onVolumeChange={handleVolume}
        onToggleShuffle={() => setShuffle((v) => !v)}
        onToggleRepeat={() => setRepeat((v) => !v)}
        onToggleDjMode={() => setDjMode((v) => !v)}
        onOpenNowPlaying={() => setNowPlayingOpen((v) => !v)}
        onToggleQueue={() => setQueueOpen((v) => !v)}
        onToggleLike={() => toggleLike(currentTrack.id)}
        onToggleDownload={() => toggleDownload(currentTrack.id)}
      />

      {/* Mobile Bottom Nav (< 768px only; tablets use compact icon rail) */}
      <nav
        aria-label="Quick mobile navigation"
        className="flex md:hidden h-11 shrink-0 items-center justify-around border-t border-[var(--luma-border)] bg-[var(--luma-sidebar)] px-1"
      >
        <button
          type="button"
          onClick={() => navigate("Browse")}
          className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold ${
            activeNav === "Browse" && !nowPlayingOpen
              ? "text-[var(--luma-lime)]"
              : "text-[var(--luma-muted)]"
          }`}
        >
          <Compass size={14} />
          <span>Browse</span>
        </button>
        <button
          type="button"
          onClick={() => navigate("Favorite Songs")}
          className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold ${
            activeNav === "Favorite Songs"
              ? "text-[var(--luma-pink)]"
              : "text-[var(--luma-muted)]"
          }`}
        >
          <Heart size={14} />
          <span>Favorites</span>
        </button>
        <button
          type="button"
          onClick={() => setQueueOpen(true)}
          className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-[var(--luma-muted)]"
        >
          <ListMusic size={14} />
          <span>Queue</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-semibold text-[var(--luma-muted)]"
        >
          <Menu size={14} />
          <span>More</span>
        </button>
      </nav>

      {/* Drawers & Modals */}
      <QueueDrawer
        open={queueOpen}
        onClose={() => setQueueOpen(false)}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        historyTracks={historyTracks}
        upNextTracks={queueTracks}
        onPlayTrack={(t) => playTrack(t)}
        onMoveQueueItem={handleMoveQueueItem}
        onRemoveFromQueue={(idx) =>
          setQueueIds((prev) => prev.filter((_, i) => i !== idx))
        }
        onClearQueue={() => setQueueIds([])}
      />

      <NewPlaylistModal
        open={newPlaylistOpen}
        onClose={() => setNewPlaylistOpen(false)}
        onCreate={handleCreatePlaylist}
      />

      <AddToPlaylistModal
        track={playlistModalTrack}
        playlists={playlists}
        onClose={() => setPlaylistModalTrack(null)}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onOpenNewPlaylist={() => setNewPlaylistOpen(true)}
      />

      <ProfileSwitcherModal
        open={profileModalOpen}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={(id) => {
          setActiveProfileId(id);
          const target = profiles.find((p) => p.id === id);
          if (target) showToast(`Switched to ${target.name}`);
        }}
        onCreateProfile={handleCreateProfile}
        onOpenFullProfile={() => navigate("Profile")}
        onClose={() => setProfileModalOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onSetTheme={setTheme}
        djMode={djMode}
        onToggleDjMode={() => setDjMode((v) => !v)}
        activeProfile={activeProfile}
        syncBrandAccent={syncBrandAccent}
        onToggleSyncBrandAccent={toggleSyncBrandAccent}
        onToggleShareStats={() =>
          handleUpdateProfile(activeProfile.id, {
            shareStatsPublicly: !activeProfile.shareStatsPublicly,
          })
        }
        onSyncLibrary={() =>
          showToast(
            `Synced ${playlists.length} playlists and ${likedIds.size} favorite songs`
          )
        }
        maintenanceEnabled={maintenanceEnabled}
        onToggleMaintenance={() => setMaintenanceEnabled((v) => !v)}
        maintenanceMessage={maintenanceMessage}
        onChangeMaintenanceMessage={setMaintenanceMessage}
      />

      <MobileMenuDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        activeNav={activeNav}
        onNavigate={navigate}
      />

      <FrequencyVisualizerOverlay
        open={visualizerOpen}
        onClose={() => setVisualizerOpen(false)}
        mode={visualizerMode}
        onChangeMode={handleChangeVisualizerMode}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        progress={progress}
        volume={volume}
        isLiked={likedIds.has(currentTrack.id)}
        activeProfile={activeProfile}
        onTogglePlay={togglePlay}
        onStepTrack={stepTrack}
        onSeek={handleSeek}
        onVolumeChange={handleVolume}
        onToggleLike={() => toggleLike(currentTrack.id)}
        onMatchBpm={handleMatchBpm}
        onOpenNowPlaying={() => setNowPlayingOpen(true)}
      />

      {familyGateOpen && (
        <FamilyProfileGate
          profiles={profiles}
          activeProfileId={activeProfileId}
          onSelectProfile={handleEnterFromFamilyGate}
          onCreateProfile={handleCreateFamilyProfile}
          onUpdateProfile={handleUpdateProfile}
          onDeleteProfile={handleDeleteProfile}
          onContinueWithGoogle={handleContinueWithGoogle}
        />
      )}

      <AppPreloadOverlay
        open={Boolean(preloadLabel)}
        label={preloadLabel || "LOADING MUSIC CATALOG"}
      />
    </div>
  );
}
