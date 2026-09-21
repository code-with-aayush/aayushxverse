"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

function extractYouTubeId(url: string): string | null {
  const match = url.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
  if (match) return match[1];
  const vMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (vMatch) return vMatch[1];
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  return null;
}

/**
 * Click-to-play YouTube embed showing authentic high-resolution thumbnail
 * and instant direct playback on click.
 */
export function VideoEmbed({ embedUrl, title }: { embedUrl: string; title: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = extractYouTubeId(embedUrl);
  const [thumbnailSrc, setThumbnailSrc] = useState(
    videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null
  );

  if (isPlaying) {
    return (
      <div className="ax-video-frame">
        <iframe
          src={`${embedUrl}?autoplay=1&rel=0`}
          title={`${title} - video walkthrough`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      className="ax-video-preview"
      onClick={() => setIsPlaying(true)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsPlaying(true);
        }
      }}
      aria-label={`Play video: ${title}`}
    >
      {thumbnailSrc && (
        <Image
          src={thumbnailSrc}
          alt={`Video thumbnail for ${title}`}
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          className="ax-video-preview__thumb"
          onError={() => {
            if (videoId && !thumbnailSrc.includes("hqdefault")) {
              setThumbnailSrc(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`);
            }
          }}
          priority
        />
      )}

      <div className="ax-video-preview__overlay" />

      <div className="ax-video-preview__badge">
        <span className="ax-video-badge-dot" />
        Video Walkthrough
      </div>

      <button
        type="button"
        className="ax-video-play-btn"
        aria-label="Play video"
        onClick={(e) => {
          e.stopPropagation();
          setIsPlaying(true);
        }}
      >
        <span className="ax-video-play-btn__pulse" />
        <span className="ax-video-play-btn__icon">
          <Play size={24} fill="currentColor" />
        </span>
      </button>

      <div className="ax-video-preview__footer">
        <p className="ax-video-preview__title">{title}</p>
        <span className="ax-video-preview__hint">Click to play directly</span>
      </div>
    </div>
  );
}

