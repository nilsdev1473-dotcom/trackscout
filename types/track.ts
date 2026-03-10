export type TrackStatus = "free" | "beatport" | "not_found";

export interface Track {
  id: string;
  position: number;
  artist: string;
  title: string;
  soundcloudUrl?: string;
  beatportUrl?: string;
  status: TrackStatus;
  isDuplicate?: boolean;
}
