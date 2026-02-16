import { FileText, Download, Eye } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import MediaViewer, {
  detectMediaType,
  MediaType,
} from "@/components/media/MediaViewer";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";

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
}: Readonly<FilePreviewProps>) {
  const { t } = useTranslation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!fileUrl) {
    return <div className="text-sm text-gray-500">{t("common.no_file")}</div>;
  }

  const mediaType: MediaType = fileType
    ? (fileType.toLowerCase() as MediaType)
    : detectMediaType(fileUrl);

  const isPreviewable = ["video", "image", "audio", "pdf"].includes(mediaType);

  // Truncate filename to first 10 characters
  const truncatedFileName = fileName.length > 10 
    ? fileName.slice(0, 10) + "..." 
    : fileName;

  const handleDownload = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    window.open(fileUrl, "_blank");
  };

  // COMPACT MODE
  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <FileText className="w-5 h-5 text-gray-500" />

        <span className="text-sm text-gray-700" title={fileName}>
          {truncatedFileName}
        </span>

        {isPreviewable && (
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="p-1 rounded"
            title={t("actions.preview")}
          >
            <Eye className="w-4 h-4" />
          </button>
        )}

        <FilePreviewModal
          isOpen={isPreviewOpen}
          fileUrl={fileUrl}
          fileName={fileName}
          mediaType={mediaType}
          onClose={() => setIsPreviewOpen(false)}
          onDownload={handleDownload}
        />
      </div>
    );
  }

  // DEFAULT MODE
  return (
    <div className={`bg-gray-50 p-4 rounded-lg ${className}`}>
      <div className="flex items-center justify-between gap-4">
        {isPreviewable && (
          <button
            onClick={() => setIsPreviewOpen(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm border rounded"
          >
            <Eye className="w-4 h-4" />
            {t("actions.preview")}
          </button>
        )}
      </div>

      <FilePreviewModal
        isOpen={isPreviewOpen}
        fileUrl={fileUrl}
        fileName={fileName}
        mediaType={mediaType}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleDownload}
      />
    </div>
  );
}

// MODAL COMPONENT

interface FilePreviewModalProps {
  isOpen: boolean;
  fileUrl: string;
  fileName: string;
  mediaType: MediaType;
  onClose: () => void;
  onDownload: () => void;
}

function FilePreviewModal({
  isOpen,
  fileUrl,
  fileName,
  mediaType,
  onClose,
  onDownload,
}: Readonly<FilePreviewModalProps>) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);

  const headerSubtitle = (
    <Button
      size="sm"
      onClick={onDownload}
      className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white"
    >
      <Download className="w-4 h-4 mr-2" />
      {t("actions.download")}
    </Button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={fileName}
      subtitle={headerSubtitle}
      headerIcon={<Eye className="w-5 h-5" />}
      maxWidth="max-w-6xl"
    >
      <div className="relative bg-gray-100 rounded-lg overflow-auto min-h-[500px]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-100">
            <div className="animate-spin h-10 w-10 border-b-2 border-[#2E7D32] rounded-full" />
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
          <div className="relative flex items-center justify-center h-full p-4 min-h-[500px]">
            <Image
              src={fileUrl}
              alt={fileName}
              fill
              className="object-contain"
              onLoad={() => setLoading(false)}
              unoptimized
            />
          </div>
        )}

        {mediaType === "video" && (
          <div className="flex items-center justify-center h-full p-4 min-h-[500px]">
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
          <div className="flex items-center justify-center h-full p-4 min-h-[200px]">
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
          <div className="flex items-center justify-center h-full min-h-[400px]">
            <div className="text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                {t("common.unsupported_file")}
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
