import React, { useState, useEffect } from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStockLots } from "@/lib/api/hooks/useStockLots";

interface LotAllocation {
  lotId: string;
  quantityFromLot: number;
}

interface LotAllocationFieldProps {
  productId: string;
  entrepotId: string;
  quantity: number;
  onAllocate: (allocations: LotAllocation[]) => void;
  disabled?: boolean;
}

export function LotAllocationField({
  productId,
  entrepotId,
  quantity,
  onAllocate,
  disabled = false,
}: LotAllocationFieldProps) {
  const { t } = useTranslation();
  const [allocations, setAllocations] = useState<LotAllocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { data: availableLots, isLoading } = useStockLots(
    entrepotId,
    productId,
  );

  useEffect(() => {
    onAllocate(allocations);
  }, [allocations]);

  const totalAllocated = allocations.reduce(
    (sum, a) => sum + a.quantityFromLot,
    0,
  );
  const remainingQuantity = quantity - totalAllocated;

  const handleAddAllocation = (lotId: string) => {
    const lot = availableLots?.find((l) => l.lotId === lotId);
    if (!lot) return;

    const existingAllocation = allocations.find((a) => a.lotId === lotId);
    if (existingAllocation) return;

    const maxQty = Math.min(lot.quantity, remainingQuantity);
    if (maxQty > 0) {
      setAllocations([
        ...allocations,
        {
          lotId,
          quantityFromLot: maxQty,
        },
      ]);
    }
  };

  const handleUpdateQuantity = (lotId: string, newQty: number) => {
    const lot = availableLots?.find((l) => l.lotId === lotId);
    if (!lot) return;

    const maxQty = Math.min(lot.quantity, quantity);
    const validQty = Math.max(0, Math.min(newQty, maxQty));

    if (validQty === 0) {
      handleRemoveAllocation(lotId);
    } else {
      setAllocations(
        allocations.map((a) =>
          a.lotId === lotId ? { ...a, quantityFromLot: validQty } : a,
        ),
      );
    }
  };

  const handleRemoveAllocation = (lotId: string) => {
    setAllocations(allocations.filter((a) => a.lotId !== lotId));
  };

  const unallocatedLots = availableLots?.filter(
    (lot) => !allocations.find((a) => a.lotId === lot.lotId),
  );

  return (
    <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
      <div className="mb-3">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {t("Allocation des lots")}
          </label>
          <div className="text-sm text-gray-600">
            {totalAllocated} / {quantity} {t("alloué")}
          </div>
        </div>

        {/* Allocated lots */}
        <div className="space-y-2 mb-3">
          {allocations.length === 0 ? (
            <div className="text-sm text-gray-500 italic">
              {t("Aucun lot alloué")}
            </div>
          ) : (
            allocations.map((allocation) => {
              const lot = availableLots?.find(
                (l) => l.lotId === allocation.lotId,
              );
              return (
                <div
                  key={allocation.lotId}
                  className="flex items-center justify-between bg-white p-2 rounded border border-green-200">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {allocation.lotId}
                    </div>
                    <div className="text-xs text-gray-500">
                      {lot?.enteredAt
                        ? new Date(lot.enteredAt).toLocaleDateString()
                        : ""}{" "}
                      - {t("disponible")}: {lot?.quantity || 0}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={lot?.quantity || 0}
                      value={allocation.quantityFromLot}
                      onChange={(e) =>
                        handleUpdateQuantity(
                          allocation.lotId,
                          Number(e.target.value),
                        )
                      }
                      disabled={disabled}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveAllocation(allocation.lotId)}
                      disabled={disabled}
                      className="text-red-500 hover:text-red-700 disabled:opacity-50">
                      <X size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add lot dropdown */}
        {remainingQuantity > 0 &&
          unallocatedLots &&
          unallocatedLots.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled || isLoading}
                className="w-full flex items-center justify-between px-3 py-2 border border-green-300 rounded-md bg-white hover:border-green-400 disabled:opacity-50">
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Plus size={16} />
                  {t("Ajouter un lot")}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-auto">
                  {isLoading ? (
                    <div className="px-3 py-2 text-gray-500 text-center">
                      {t("Chargement...")}
                    </div>
                  ) : unallocatedLots.length === 0 ? (
                    <div className="px-3 py-2 text-gray-500 text-center">
                      {t("Aucun lot disponible")}
                    </div>
                  ) : (
                    unallocatedLots.map((lot) => (
                      <button
                        key={lot.lotId}
                        type="button"
                        onClick={() => {
                          handleAddAllocation(lot.lotId);
                          setIsOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-green-50 border-b border-gray-100 last:border-b-0">
                        <div className="font-medium text-sm text-gray-900">
                          {lot.lotId}
                        </div>
                        <div className="text-xs text-gray-500">
                          {t("Quantité")} : {lot.quantity} | {t("Entrée")} :{" "}
                          {new Date(lot.enteredAt).toLocaleDateString()}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

        {/* Progress bar */}
        <div className="mt-3 bg-white p-2 rounded border border-gray-200">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{
                width: `${Math.min((totalAllocated / quantity) * 100, 100)}%`,
              }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
