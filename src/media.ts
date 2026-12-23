// Photos and videos. Files live in public/media.
// A video needs a cover image beside it with the same name: reel-1.mp4 and reel-1.jpg.
export const media = {
  "reel-1": "media/reel-1.mp4",
  "reel-2": "media/reel-2.mp4",
  "reel-3": "media/reel-3.mp4",
  "reel-4": "media/reel-4.mp4",
  "reel-5": "media/reel-5.mp4",
  "reel-6": "media/reel-6.mp4",
  "tea-1": "media/tea-1.webp",
  "tea-2": "media/tea-2.webp",
  "tea-3": "media/tea-3.webp",
  "tea-4": "media/tea-4.webp",
  "rock-1": "media/rock-1.webp",
  "rock-2": "media/rock-2.webp",
  "rock-3": "media/rock-3.webp",
} as const;

export type MediaId = keyof typeof media;

// Views shown under each reel.
export const views: Partial<Record<MediaId, string>> = {
  "reel-1": "13.7M",
  "reel-2": "10.5M",
  "reel-3": "14M",
  "reel-4": "8.7M",
  "reel-5": "8.2M",
  "reel-6": "8M",
};
