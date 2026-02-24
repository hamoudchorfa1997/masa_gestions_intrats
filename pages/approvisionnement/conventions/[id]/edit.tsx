import { withAppLayout } from "@/components/layout/withAppLayout";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSidePropsContext } from "next";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { ArrowLeft, Save, Upload, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";
import Loader from "@/components/layout/Loader";

function EditConventionPage() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { id } = router.query;

  const [convention, setConvention] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    montantTotal: 0,
    incoterms: "",
    joursAvantChargement: 0,
    joursAvantReception: 0,
    notes: "",
  });

  // Document upload state
  const [existingDocuments, setExistingDocuments] = useState<
    Array<{ type: string; url: string; title?: string }>
  >([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id || typeof id !== "string") {
      setLoading(false);
      return;
    }

    const fetchConvention = async () => {
      try {
        const response = await axios.get(`/api/conventions/${id}`);
        const conv = response.data;
        setConvention(conv);
        setFormData({
          montantTotal: conv.montantTotal || 0,
          incoterms: conv.incoterms || "",
          joursAvantChargement: conv.delais?.joursAvantChargement || 0,
          joursAvantReception: conv.delais?.joursAvantReception || 0,
          notes: conv.notes || "",
        });
        setExistingDocuments(conv.documentFiles || []);
      } catch (error) {
        console.error("Error fetching convention:", error);
        toast.error(t("common.error"));
      } finally {
        setLoading(false);
      }
    };

    fetchConvention();
  }, [id, t]);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newFiles = Array.from(files);
    setPendingFiles((prev) => [...prev, ...newFiles]);
  };

  // Remove pending file
  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Remove existing document
  const removeExistingDocument = (index: number) => {
    setExistingDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload files to S3
  const uploadFiles = async (): Promise<
    Array<{ type: string; url: string; title: string }>
  > => {
    if (pendingFiles.length === 0) return [];

    const uploadPromises = pendingFiles.map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("resourceType", "conventions");

      const res = await fetch("/api/upload/presigned-url", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      return {
        type: "conventionDocument",
        url: data.fileUrl,
        title: file.name,
      };
    });

    return Promise.all(uploadPromises);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Upload new files if any
      let newUploadedDocs: Array<{ type: string; url: string; title: string }> =
        [];
      if (pendingFiles.length > 0) {
        setUploading(true);
        newUploadedDocs = await uploadFiles();
        setUploading(false);
      }

      // Combine existing and new documents
      const allDocuments = [...existingDocuments, ...newUploadedDocs];

      await axios.put(`/api/conventions/${id}`, {
        montantTotal: formData.montantTotal,
        incoterms: formData.incoterms,
        delais: {
          joursAvantChargement: formData.joursAvantChargement,
          joursAvantReception: formData.joursAvantReception,
        },
        notes: formData.notes,
        documentFiles: allDocuments,
      });

      toast.success(t("conventions.updated_successfully"));

      router.push(`/approvisionnement/conventions/${id}`);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || t("conventions.update_error"),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  if (!convention) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-red-600 mb-4">{t("conventions.notFound")}</p>
        <Button onClick={() => router.push("/approvisionnement/conventions")}>
          {t("common.back")}
        </Button>
      </div>
    );
  }

  const fournisseur = convention.fournisseurId;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5 text-[#023F01]" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-[#023F01]">
              {t("conventions.edit_convention")}
            </h1>
            <p className="text-sm text-gray-500">
              {t("conventions.reference")}: {convention.reference}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6"
      >
        {/* Fournisseur Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">{t("conventions.supplier")}</p>
          <p className="font-semibold text-gray-900">
            {fournisseur?.name || "-"}
          </p>
        </div>

        {/* Montant Total */}
        <div className="space-y-2">
          <Label htmlFor="montantTotal">{t("conventions.totalAmount")}</Label>
          <Input
            id="montantTotal"
            type="number"
            step="0.01"
            value={formData.montantTotal}
            onChange={(e) =>
              setFormData({
                ...formData,
                montantTotal: parseFloat(e.target.value) || 0,
              })
            }
            required
          />
        </div>

        {/* Incoterms */}
        <div className="space-y-2">
          <Label htmlFor="incoterms">{t("conventions.incoterms")}</Label>
          <Input
            id="incoterms"
            type="text"
            value={formData.incoterms}
            onChange={(e) =>
              setFormData({ ...formData, incoterms: e.target.value })
            }
            placeholder="Ex: FOB, CIF, EXW..."
            required
          />
        </div>

        {/* Delais */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="joursAvantChargement">
              {t("conventions.daysBeforeLoading")}
            </Label>
            <Input
              id="joursAvantChargement"
              type="number"
              min="0"
              value={formData.joursAvantChargement}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  joursAvantChargement: parseInt(e.target.value) || 0,
                })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="joursAvantReception">
              {t("conventions.daysBeforeReception")}
            </Label>
            <Input
              id="joursAvantReception"
              type="number"
              min="0"
              value={formData.joursAvantReception}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  joursAvantReception: parseInt(e.target.value) || 0,
                })
              }
              required
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">{t("conventions.notes")}</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            rows={4}
            placeholder={t("conventions.notesPlaceholder")}
          />
        </div>

        {/* Documents */}
        <div className="space-y-4">
          <Label>{t("conventions.documents")}</Label>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Upload button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <Upload className="w-4 h-4 mr-2" />
            {t("common.addFiles")}
          </Button>

          {/* Existing documents */}
          {existingDocuments.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {t("conventions.existingDocuments")}
              </p>
              <div className="space-y-2">
                {existingDocuments.map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {doc.title || doc.url.split("/").pop()}
                      </a>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExistingDocument(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending files to upload */}
          {pendingFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {t("conventions.filesToUpload")}
              </p>
              <div className="space-y-2">
                {pendingFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-blue-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span className="text-sm">{file.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removePendingFile(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={saving}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#2E7D32] hover:bg-[#1B5E20]"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⏳</span>
                {t("common.saving")}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                {t("common.save")}
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("conventions.edit_convention"),
})(EditConventionPage);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
