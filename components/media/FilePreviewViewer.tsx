import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoClose } from "react-icons/io5";
import { createPortal } from "react-dom";
import MediaViewer, {
  detectMediaType,
  MediaType,
} from "@/components/media/MediaViewer";

interface FilePreviewViewerProps {
  file: File | string;
  fileName: string;
  mimeType?: string;
  onClose: () => void;
}

export function FilePreviewViewer({
  file,
  fileName,
  mimeType,
  onClose,
}: FilePreviewViewerProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted before rendering portal
  useEffect(() => {
    setMounted(true);
  }, []);

  // Create file URL
  const fileUrl = typeof file === "string" ? file : URL.createObjectURL(file);

  // Detect media type - prioritize MIME type for File objects
  const getMediaType = (): MediaType => {
    if (mimeType) {
      // For File objects, use the MIME type
      if (mimeType.startsWith("image/")) return "image";
      if (mimeType.startsWith("video/")) return "video";
      if (mimeType.startsWith("audio/")) return "audio";
      if (mimeType.includes("pdf")) return "pdf";
    }

    // Fallback to detectMediaType for URLs
    const detected = detectMediaType(fileUrl);
    return detected || "unknown";
  };

  const mediaType = getMediaType();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  // Manage loading state
  useEffect(() => {
    if (["pdf", "image", "video", "audio"].includes(mediaType)) {
      setLoading(true);
      // For video and audio, set a timeout since MediaViewer doesn't have onLoad
      if (["video", "audio"].includes(mediaType)) {
        const timer = setTimeout(() => {
          setLoading(false);
        }, 1500); // Give it 1.5 seconds to load
        return () => clearTimeout(timer);
      }
    } else {
      setLoading(false);
    }
    setError(null);
  }, [mediaType]);

  const handleImageError = () => {
    setError("Failed to load image");
    setLoading(false);
  };

  const handleImageLoad = () => {
    setLoading(false);
    setError(null);
  };

  const handleIframeLoad = () => {
    setLoading(false);
    setError(null);
  };

  const handleMediaError = (err: Error) => {
    console.error("Media error:", err);
    setError(err.message || "Failed to load media");
    setLoading(false);
  };

  // Don't render until mounted to avoid hydration mismatch
  if (!mounted) {
    return null;
  }

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 pointer-events-auto"
      onClick={handleBackdropClick}
      style={{ pointerEvents: "auto" }}>
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col pointer-events-auto"
        onClick={(e) => {
          e.stopPropagation();
        }}
        style={{ pointerEvents: "auto" }}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="truncate text-lg font-semibold">{fileName}</h3>
          <button
            type="button"
            onClick={handleCloseClick}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close preview">
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="relative flex-1 bg-gray-100 overflow-auto">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-100">
              <div className="animate-spin h-10 w-10 border-b-2 border-[#335D03] rounded-full" />
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-100">
              <div className="text-center">
                <p className="text-red-500 font-semibold">{error}</p>
                <button
                  onClick={onClose}
                  className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition-colors">
                  Close
                </button>
              </div>
            </div>
          )}

          {/* PDF Preview */}
          {mediaType === "pdf" && !error && (
            <iframe
              src={fileUrl}
              className="w-full h-full min-h-[600px]"
              onLoad={handleIframeLoad}
              onError={() => {
                setError("Failed to load PDF");
                setLoading(false);
              }}
              title={fileName}
            />
          )}

          {/* Image Preview */}
          {mediaType === "image" && !error && (
            <div className="flex items-center justify-center h-full p-4">
              <img
                src={fileUrl}
                alt={fileName}
                className="max-w-full max-h-full object-contain"
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            </div>
          )}

          {/* Video Preview */}
          {mediaType === "video" && !error && (
            <div className="flex items-center justify-center h-full p-4">
              <video
                controls
                className="max-w-full max-h-full"
                onLoadedMetadata={() => setLoading(false)}
                onError={(e) => {
                  console.error("Video error:", e);
                  setError("Failed to load video");
                  setLoading(false);
                }}>
                <source src={fileUrl} type={mimeType} />
                Your browser does not support the video tag.
              </video>
            </div>
          )}

          {/* Audio Preview */}
          {mediaType === "audio" && !error && (
            <div className="flex items-center justify-center h-full p-4">
              <audio
                controls
                className="max-w-full"
                onLoadedMetadata={() => setLoading(false)}
                onError={(e) => {
                  console.error("Audio error:", e);
                  setError("Failed to load audio");
                  setLoading(false);
                }}>
                <source src={fileUrl} type={mimeType} />
                Your browser does not support the audio tag.
              </audio>
            </div>
          )}

          {/* Unsupported File Type */}
          {!["pdf", "image", "video", "audio"].includes(mediaType) && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="text-6xl">📄</div>
              <div className="text-center">
                <p className="text-lg font-semibold text-gray-900">
                  {fileName}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Preview not available for{" "}
                  {mediaType !== "unknown" ? mediaType : "this file"} type
                </p>
                <a
                  href={fileUrl}
                  download={fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm text-white rounded bg-[#335D03] hover:bg-[#4a7d05] transition-colors">
                  Download File
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
