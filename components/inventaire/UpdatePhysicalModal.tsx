import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUpdatePhysicalInventory } from "@/lib/api/hooks/useInventory";
import { X, Save } from "lucide-react";

interface UpdatePhysicalModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventoryId?: string;
  currentQuantity?: number;
}

const UpdatePhysicalModal: React.FC<UpdatePhysicalModalProps> = ({
  isOpen,
  onClose,
  inventoryId,
  currentQuantity = 0,
}) => {
  const { t } = useTranslation();
  const [actualQuantity, setActualQuantity] = useState(currentQuantity);
  const updateMutation = useUpdatePhysicalInventory();

  useEffect(() => {
    if (isOpen) {
      setActualQuantity(currentQuantity);
    }
  }, [isOpen, currentQuantity]);

  const handleSubmit = async () => {
    if (!inventoryId) return;

    try {
      await updateMutation.mutateAsync({
        id: inventoryId,
        actualQuantity,
      });
      alert(t("inventory.update_success"));
      onClose();
    } catch (error) {
      alert(t("inventory.update_error"));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold">
            {t("inventory.update_physical")}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("inventory.actual_quantity")}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={actualQuantity}
                onChange={(e) =>
                  setActualQuantity(parseFloat(e.target.value) || 0)
                }
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div className="p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">
                {t("inventory.physical_quantity")}: {currentQuantity.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-4 p-6 border-t">
          <button
            onClick={onClose}
            disabled={updateMutation.isPending}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={18} />
            {updateMutation.isPending ? t("common.saving") : t("common.save")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdatePhysicalModal;
