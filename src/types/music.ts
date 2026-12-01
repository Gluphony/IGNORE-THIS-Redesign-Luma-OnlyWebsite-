export type NavSection =
  | "Browse"
  | "Songs"
  | "Albums"
  | "Artists"
  | "Radio"
  | "Recently Played"
  | "Favorite Songs"
  | "Playlists"
  | "Community"
  | "Downloads"
  | "Local Files"
  | "Profile";

export type MascotId = "fox" | "bear" | "panda" | "frog" | "cat" | "rabbit" | "penguin";

export type VisualizerMode = "standard" | "spectrum" | "radial" | "horizon";

export interface LyricLine {
  time: number;
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  genre: string;
  reason?: string;
  cover: string;
  duration: string;
  durationSeconds: number;
  plays: number;
  bpm: number;
  rootMidi: number;
  localUrl?: string;
  lyrics: LyricLine[];
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: string;
  cover: string;
  notes: string;
  trackIds: string[];
}

export interface ArtistProfile {
  id: string;
  name: string;
  origin: string;
  bio: string;
  cover: string;
  monthlyListeners: string;
}

export interface RadioStation {
  id: string;
  title: string;
  seedTrackTitle: string;
  category: "For you" | "Pop" | "Urban" | "R&B" | "Electronic" | "Indie" | "Chill" | "Workout";
  cover: string;
  trackIds: string[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  cover: string;
  trackIds: string[];
  isPublic?: boolean;
}

export interface CommunityPlaylist {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  ownerName: string;
  ownerHandle: string;
  ownerBio: string;
  ownerAccent: string;
  ownerMascot: MascotId;
  cover: string;
  trackIds: string[];
  updatedAt: string;
}

export interface MoodCategory {
  id: string;
  title: string;
  group: string;
  description: string;
  trackIds: string[];
}

export interface ListenerProfile {
  id: string;
  name: string;
  handle: string;
  bio: string;
  role: string;
  accent: string;
  mascot: MascotId;
  initials: string;
  avatarStyle?: "mascot" | "initials";
  isGoogleSynced?: boolean;
  shareStatsPublicly: boolean;
}

export interface AppNotification {
  id: string;
  category: "release" | "community" | "library";
  title: string;
  summary: string;
  timestamp: string;
  read: boolean;
  targetNav?: NavSection;
  targetPlaylistId?: string;
}
