import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";
import { Media } from "@/types/publications";
import { useTranslation } from "react-i18next";

interface MediaFieldsProps {
  mediaUrls: Media[];
  setMediaUrls: (value: Media[]) => void;
  isMultiple?: boolean;
}

export function MediaFields({
  mediaUrls = [],
  setMediaUrls,
  isMultiple = true,
}: MediaFieldsProps) {
  const mediaList = mediaUrls.length
    ? mediaUrls
    : [{ label: "", url: "", mimetype: "" }];

  const updateMedia = (index: number, field: keyof Media, value: string) => {
    const updated = [...mediaList];
    updated[index][field] = value;
    setMediaUrls(updated);
  };

  const addMedia = () => {
    if (!isMultiple) return;
    setMediaUrls([...mediaList, { label: "", url: "", mimetype: "" }]);
  };

  const removeMedia = (index: number) => {
    if (!isMultiple) return;
    setMediaUrls(mediaList.filter((_, i) => i !== index));
  };
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      {mediaList.map((media, index) => (
        <Card key={index} className="w-full max-w-3xl mx-auto shadow-sm">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-md font-semibold">
              {t("media")} {index + 1}
            </CardTitle>
            {isMultiple && mediaList.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeMedia(index)}
                className="hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  {t("label")}
                </label>
                <Input
                  placeholder="Titre du média"
                  value={media.label}
                  onChange={(e) => updateMedia(index, "label", e.target.value)}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  {t("URL")}
                </label>
                <Input
                  placeholder="https://..."
                  value={media.url}
                  onChange={(e) => updateMedia(index, "url", e.target.value)}
                />
              </div>

              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  {t("MIME_type")}
                </label>
                <Input
                  placeholder="image/png"
                  value={media.mimetype}
                  onChange={(e) =>
                    updateMedia(index, "mimetype", e.target.value)
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {isMultiple && (
        <Button
          type="button"
          variant="outline"
          onClick={addMedia}
          className="w-full max-w-3xl mx-auto flex justify-center items-center"
        >
          <Plus className="w-4 h-4 mr-2" /> {t("ajouter_media")}
        </Button>
      )}
    </div>
  );
}
