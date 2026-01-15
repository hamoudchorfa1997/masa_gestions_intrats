import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import MediaViewer, { detectMediaType, getMediaTypeIcon } from "./MediaViewer";
import { PlayCircle } from "lucide-react";

export interface MediaItem {
  url: string;
  label?: string;
  mimetype?: string;
}

export interface MediaGalleryProps {
  media: MediaItem[];
  heroHeight?: "h-64" | "h-96" | "h-[500px]" | string;
  galleryColumns?: number;
  onMediaChange?: (index: number, item: MediaItem) => void;
  defaultImageUrl?: string;
  showGalleryThumbnails?: boolean;
  className?: string;
  heroClassName?: string;
  galleryClassName?: string;
}

const MediaGallery: React.FC<MediaGalleryProps> = ({
  media,
  heroHeight = "h-96",
  galleryColumns = 6,
  onMediaChange,
  defaultImageUrl = "/images/default-publication.png",
  showGalleryThumbnails = true,
  className = "",
  heroClassName = "",
  galleryClassName = "",
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Reset to first media if media array changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [media.length]);

  // Call callback when selection changes
  useEffect(() => {
    if (onMediaChange && media[selectedIndex]) {
      onMediaChange(selectedIndex, media[selectedIndex]);
    }
  }, [selectedIndex, media, onMediaChange]);

  // Early return if no media
  if (!media || media.length === 0) {
    return (
      <Card className={className}>
        <div
          className={`w-full ${heroHeight} md:h-96 lg:h-[500px] relative bg-gray-100 flex items-center justify-center ${heroClassName}`}>
          <div className="text-center">
            <p className="text-gray-500">No media available</p>
          </div>
        </div>
      </Card>
    );
  }

  const selectedMedia = media[selectedIndex];
  const hasMultipleMedia = media.length > 1;

  // Responsive grid columns
  const gridColsClass = {
    3: "grid-cols-3",
    4: "grid-cols-4 md:grid-cols-5",
    5: "grid-cols-4 md:grid-cols-5 lg:grid-cols-5",
    6: "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6",
  };

  const colsKey = (
    galleryColumns >= 6 ? 6 : galleryColumns
  ) as keyof typeof gridColsClass;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Hero Media Section */}
      <Card className="overflow-hidden max-w-4xl mx-auto h-96">
        <div
          className={`w-full ${heroHeight} relative bg-gray-200 ${heroClassName} max-w-4xl mx-auto`}>
          <MediaViewer
            url={selectedMedia.url}
            alt={selectedMedia.label || "Selected media"}
            className="w-full h-full"
            defaultImageUrl={defaultImageUrl}
            showControls={true}
          />
        </div>
      </Card>

      {/* Media Gallery Grid */}
      {hasMultipleMedia && showGalleryThumbnails && (
        <Card>
          <CardContent className={`pt-6 ${galleryClassName}`}>
            <div className={`grid ${gridColsClass[colsKey]} gap-3`}>
              {media.map((item, index) => (
                <MediaThumbnail
                  key={`${item.url}-${index}`}
                  item={item}
                  index={index}
                  isSelected={selectedIndex === index}
                  onSelect={() => setSelectedIndex(index)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

/**
 * MediaThumbnail Component
 *
 * Individual thumbnail for the gallery
 */
interface MediaThumbnailProps {
  item: MediaItem;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}

const MediaThumbnail: React.FC<MediaThumbnailProps> = ({
  item,
  index,
  isSelected,
  onSelect,
}) => {
  const mediaType = detectMediaType(item.url);
  const isVideo = mediaType === "video";

  return (
    <button
      onClick={onSelect}
      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all hover:opacity-80 ${
        isSelected
          ? "border-blue-600 ring-2 ring-blue-300"
          : "border-gray-300 hover:border-gray-400"
      }`}
      aria-label={`Select media ${index + 1}: ${item.label || mediaType}`}
      title={item.label || `Media ${index + 1}`}>
      {isVideo ? (
        <div className="relative w-full h-full bg-black">
          <video
            src={item.url}
            className="w-full h-full object-cover"
            preload="metadata"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 pointer-events-none">
            <PlayCircle className="w-8 h-8 text-white" />
          </div>
        </div>
      ) : (
        <Image
          src={item.url}
          alt={item.label || `Media ${index + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, (max-width: 1024px) 20vw, 16vw"
        />
      )}
    </button>
  );
};

export default MediaGallery;
