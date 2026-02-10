import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import { Loader } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  loading?: boolean;
  loadingText?: string;
  maxWidth?: string;
  headerIcon?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  loading = false,
  loadingText = "Chargement des données...",
  maxWidth = "max-w-6xl",
  headerIcon,
}) => {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!portalRoot || !isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white rounded-lg ${maxWidth} w-full max-h-[95vh] overflow-y-auto`}>
        {/* Header */}
        <div className="sticky top-0 bg-[#f2f7f2] p-6 border-b flex justify-between items-center">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-[#013E01] flex items-center gap-2">
              {headerIcon && <span>{headerIcon}</span>}
              {title}
            </h2>
            {subtitle && (
              <div className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                {subtitle}
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 font-bold text-2xl ml-4 flex-shrink-0"
            aria-label="Close modal">
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-6 h-6 animate-spin text-blue-600 mr-2" />
              <span className="text-gray-600">{loadingText}</span>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>,
    portalRoot,
  );
};
