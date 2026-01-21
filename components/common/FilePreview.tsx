import { FileText, Download, Eye, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import MediaViewer, {
  detectMediaType,
  MediaType,
} from "@/components/media/MediaViewer";
import { IoClose } from "react-icons/io5";

interface FilePreviewProps {
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  className?: string;
  showDownload?: boolean;
  compact?: boolean;
}

export function FilePreview({
  fileUrl,
  fileName = "Document",
  fileType,
  className = "",
  showDownload = true,
  compact = false,
}: FilePreviewProps) {
  const { t } = useTranslation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!fileUrl) {
    return <div className="text-sm text-gray-500">{t("common.no_file")}</div>;
  }

  const mediaType: MediaType = fileType
    ? (fileType.toLowerCase() as MediaType)
    : detectMediaType(fileUrl);

  const isPreviewable = ["video", "image", "audio", "pdf"].includes(mediaType);

  const handleDownload = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    window.open(fileUrl, "_blank");
  };

  //     COMPACT MODE

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <FileText className="w-5 h-5 text-gray-500" />

        <span className="truncate max-w-[200px] text-sm text-gray-700">
          {fileName}
        </span>

        <div className="flex gap-1">
          {isPreviewable && (
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="p-1 rounded hover:bg-gray-100"
              title={t("actions.preview")}
            >
              <Eye className="w-4 h-4" />
            </button>
          )}

          {showDownload && (
            <button
              onClick={handleDownload}
              className="p-1 rounded hover:bg-gray-100"
              title={t("actions.download")}
            >
              <Download className="w-4 h-4" />
            </button>
          )}
        </div>

        {isPreviewOpen && (
          <FilePreviewModal
            fileUrl={fileUrl}
            fileName={fileName}
            mediaType={mediaType}
            onClose={() => setIsPreviewOpen(false)}
            onDownload={handleDownload}
          />
        )}
      </div>
    );
  }

  //  DEFAULT MODE
  return (
    <div className={`bg-gray-50 p-4 rounded-lg ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <FileText className="w-8 h-8 text-gray-500" />

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-900">
              {fileName}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {mediaType.toUpperCase()}
              {isPreviewable && ` • ${t("common.previewable")}`}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {isPreviewable && (
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm border rounded hover:bg-gray-50"
            >
              <Eye className="w-4 h-4" />
              {t("actions.preview")}
            </button>
          )}

          {showDownload && (
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 text-sm text-white rounded bg-[#335D03] hover:bg-[#4a7d05]"
            >
              <Download className="w-4 h-4" />
              {t("actions.download")}
            </button>
          )}
        </div>
      </div>

      {isPreviewOpen && (
        <FilePreviewModal
          fileUrl={fileUrl}
          fileName={fileName}
          mediaType={mediaType}
          onClose={() => setIsPreviewOpen(false)}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}

//MODAL

interface FilePreviewModalProps {
  fileUrl: string;
  fileName: string;
  mediaType: MediaType;
  onClose: () => void;
  onDownload: () => void;
}

function FilePreviewModal({
  fileUrl,
  fileName,
  mediaType,
  onClose,
  onDownload,
}: FilePreviewModalProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    console.log("Close clicked", e);
    // e.stopPropagation();
    onClose();
  };

  return (
    <div
      className="fixed inset-0  z-50 flex items-center justify-center  bg-black/70 p-4 "
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="truncate text-lg font-semibold">{fileName}</h3>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // sécurité
              console.log("Close clicked");
              onClose();
            }}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close preview"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="relative flex-1 bg-gray-100 overflow-auto">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="animate-spin h-10 w-10 border-b-2 border-[#335D03] rounded-full" />
            </div>
          )}

          {mediaType === "pdf" && (
            <iframe
              src={fileUrl}
              className="w-full h-full min-h-[600px]"
              onLoad={() => setLoading(false)}
              title={fileName}
            />
          )}

          {mediaType === "image" && (
            <div className="flex items-center justify-center h-full p-4">
              <img
                src={fileUrl}
                alt={fileName}
                className="max-w-full max-h-full object-contain"
                onLoad={() => setLoading(false)}
              />
            </div>
          )}

          {mediaType === "video" && (
            <div className="flex items-center justify-center h-full p-4">
              <MediaViewer
                url={fileUrl}
                alt={fileName}
                showControls={true}
                className="max-w-full max-h-full"
                onError={(error) => {
                  console.error("Video error:", error);
                  setLoading(false);
                }}
              />
            </div>
          )}

          {mediaType === "audio" && (
            <div className="flex items-center justify-center h-full p-4">
              <MediaViewer
                url={fileUrl}
                label={fileName}
                audioControlMode="advanced"
                className="w-full"
                onError={(error) => {
                  console.error("Audio error:", error);
                  setLoading(false);
                }}
              />
            </div>
          )}

          {mediaType === "unknown" && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">
                  {t("common.unsupported_file")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
