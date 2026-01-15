import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  ImageIcon,
  PlayCircle,
  FileText,
  Volume2,
  Pause,
  Volume1,
  VolumeX,
} from "lucide-react";
import { ca } from "zod/v4/locales";

export type MediaType = "video" | "image" | "audio" | "pdf" | "unknown";

export interface MediaViewerProps {
  url: string;
  alt?: string;
  className?: string;
  showControls?: boolean;
  autoPlay?: boolean;
  onError?: (error: Error) => void;
  defaultImageUrl?: string;
  // Audio-specific props
  audioControlMode?: "native" | "simple" | "advanced";
  label?: string;
}

const MediaViewer: React.FC<MediaViewerProps> = ({
  url,
  alt = "Media",
  className = "",
  showControls = true,
  autoPlay = false,
  onError,
  defaultImageUrl = "/images/default-publication.png",
  audioControlMode = "native",
  label,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(100);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const getMediaType = (mediaUrl: string): MediaType => {
    const ext = mediaUrl.split(".").pop()?.toLowerCase() || "";

    // Video formats
    if (["mp4", "avi", "mov", "webm", "mkv", "flv", "wmv"].includes(ext)) {
      return "video";
    }

    // Image formats
    if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) {
      return "image";
    }

    // Audio formats
    if (["mp3", "wav", "ogg", "m4a", "aac", "flac"].includes(ext)) {
      return "audio";
    }

    return "unknown";
  };

  const mediaType = getMediaType(url);

  const handleError = (error: Error) => {
    if (onError) {
      onError(error);
    }
    console.error("MediaViewer error:", error);
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch((e) => console.error(e));
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
    if (newVolume > 0) {
      setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume / 100;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  try {
    switch (mediaType) {
      case "video":
        return (
          <video
            src={url}
            controls={showControls}
            autoPlay={autoPlay}
            playsInline
            className={`w-full h-full object-cover ${className}`}
            onError={(e) =>
              handleError(
                new Error(
                  `Failed to load video: ${e.currentTarget.error?.message}`
                )
              )
            }
          />
        );

      case "audio":
        // Mode: Native HTML5 controls (default - simplest)
        if (audioControlMode === "native") {
          return (
            <div
              className={`flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 ${className}`}
            >
              <div className="w-full max-w-md px-4">
                <audio
                  ref={audioRef}
                  src={url}
                  controls={showControls}
                  autoPlay={autoPlay}
                  className="w-full"
                  onError={(e) =>
                    handleError(
                      new Error(
                        `Failed to load audio: ${e.currentTarget.error?.message}`
                      )
                    )
                  }
                />
              </div>
            </div>
          );
        }

        // Mode: Simple custom controls (play/pause + progress)
        if (audioControlMode === "simple") {
          return (
            <div
              className={`flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 ${className}`}
            >
              <div className="w-full max-w-md px-4">
                <audio
                  ref={audioRef}
                  src={url}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onEnded={() => setIsPlaying(false)}
                  onError={(e) =>
                    handleError(
                      new Error(
                        `Failed to load audio: ${e.currentTarget.error?.message}`
                      )
                    )
                  }
                />

                <div className="bg-white rounded-lg shadow-md p-4 space-y-3">
                  {/* Header with label and time */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Volume2 className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {label || "Audio"}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 flex-shrink-0">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    aria-label="Audio progress"
                  />

                  {/* Simple play button */}
                  <button
                    onClick={handlePlayPause}
                    className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors flex items-center justify-center gap-2"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-4 h-4" />
                        Play
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        }

        // Mode: Advanced controls (full featured)
        return (
          <div
            className={`flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 ${className}`}
          >
            <div className="w-full max-w-md px-4">
              <audio
                ref={audioRef}
                src={url}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                onError={(e) =>
                  handleError(
                    new Error(
                      `Failed to load audio: ${e.currentTarget.error?.message}`
                    )
                  )
                }
              />

              <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <Volume2 className="w-6 h-6 text-gray-600 flex-shrink-0" />
                  <div className="text-left flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {label || "Audio"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    aria-label="Audio progress"
                  />
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="flex-shrink-0 p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <PlayCircle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex items-center gap-2 flex-1 max-w-xs">
                    <button
                      onClick={handleToggleMute}
                      className="flex-shrink-0 p-1 rounded hover:bg-gray-200 text-gray-600 transition-colors"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? (
                        <VolumeX className="w-5 h-5" />
                      ) : (
                        <Volume1 className="w-5 h-5" />
                      )}
                    </button>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-full h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      aria-label="Volume"
                    />

                    <span className="text-xs text-gray-600 w-8 text-right">
                      {isMuted ? "0%" : `${volume}%`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "image":
        return (
          <Image
            src={url}
            alt={alt}
            fill
            className={`object-cover ${className}`}
            priority
            onError={() =>
              handleError(new Error(`Failed to load image from URL: ${url}`))
            }
          />
        );
      case "pdf":
        return (
          <iframe
            src={url}
            title={label || "PDF"}
            className={`w-full h-full ${className}`}
            style={{ border: "none" }}
          />
        );

      default:
        // Fallback for unknown media types
        return (
          <div
            className={`flex items-center justify-center w-full h-full bg-gray-100 ${className}`}
          >
            <div className="text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Unsupported media type</p>
            </div>
          </div>
        );
    }
  } catch (error) {
    handleError(error instanceof Error ? error : new Error(String(error)));
    return (
      <div
        className={`flex items-center justify-center w-full h-full bg-red-50 ${className}`}
      >
        <div className="text-center">
          <FileText className="w-12 h-12 text-red-400 mx-auto mb-2" />
          <p className="text-sm text-red-600">Failed to load media</p>
        </div>
      </div>
    );
  }
};

export default MediaViewer;

/**
 * Utility function to detect media type from URL
 */
export const detectMediaType = (url: string): MediaType => {
  const ext = url.split(".").pop()?.toLowerCase() || "";

  if (["mp4", "avi", "mov", "webm", "mkv", "flv", "wmv"].includes(ext)) {
    return "video";
  }
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) {
    return "image";
  }
  if (["mp3", "wav", "ogg", "m4a", "aac", "flac"].includes(ext)) {
    return "audio";
  }
  if (["pdf"].includes(ext)) {
    return "pdf";
  }

  return "unknown";
};

/**
 * Get appropriate icon for media type
 */
export const getMediaTypeIcon = (url: string) => {
  const type = detectMediaType(url);

  switch (type) {
    case "video":
      return <PlayCircle className="w-4 h-4" />;
    case "audio":
      return <Volume2 className="w-4 h-4" />;
    case "image":
      return <ImageIcon className="w-4 h-4" />;
    case "pdf":
      return <FileText className="w-4 h-4" />;
    default:
      return <FileText className="w-4 h-4" />;
  }
};

/**
 * Get localized label for media type
 */
export const getMediaTypeLabel = (
  url: string,
  locale: string = "fr"
): string => {
  const type = detectMediaType(url);

  const labels: Record<MediaType, { fr: string; ar: string }> = {
    video: { fr: "Vidéo", ar: "فيديو" },
    audio: { fr: "Audio", ar: "صوت" },
    image: { fr: "Image", ar: "صورة" },
    pdf: { fr: "Document PDF", ar: "ملف PDF" },
    unknown: { fr: "Fichier", ar: "ملف" },
  };

  return (
    labels[type][locale as keyof (typeof labels)[MediaType]] ||
    labels.unknown.fr
  );
};
