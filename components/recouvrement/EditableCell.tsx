import React, { useState, useRef, useEffect } from "react";
import { Pencil } from "lucide-react";

interface EditableCellProps {
  value: string;
  hasError: boolean;
  errors?: string[];
  onSave: (newValue: string) => void;
  placeholder?: string;
}

export const EditableCell = React.memo<EditableCellProps>(
  ({ value, hasError, errors = [], onSave, placeholder = "" }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const [showTooltip, setShowTooltip] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Update editValue when value prop changes
    useEffect(() => {
      setEditValue(value);
    }, [value]);

    const handleSave = () => {
      if (editValue !== value) {
        onSave(editValue);
      }
      setIsEditing(false);
    };

    const handleCancel = () => {
      setEditValue(value);
      setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSave();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleCancel();
      }
    };

    if (isEditing) {
      return (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full px-2 py-1 border-2 border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none rounded"
        />
      );
    }

    return (
      <div
        onClick={() => setIsEditing(true)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`relative group cursor-pointer px-2 py-1 min-h-[32px] rounded transition-colors ${
          hasError
            ? "bg-red-50 border-2 border-red-500 hover:bg-red-100"
            : "bg-white border border-gray-200 hover:bg-gray-50"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className={value ? "text-gray-900" : "text-gray-400"}>
            {value || placeholder || "Empty"}
          </span>
          <Pencil className="h-3 w-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-1" />
        </div>

        {/* Error Tooltip */}
        {hasError && showTooltip && errors.length > 0 && (
          <div className="absolute left-0 top-full mt-1 z-50 bg-red-900 text-white text-xs p-2 rounded shadow-lg max-w-xs">
            <div className="absolute -top-1 left-4 w-2 h-2 bg-red-900 transform rotate-45"></div>
            <ul className="space-y-1">
              {errors.map((error, idx) => (
                <li key={idx}>{error}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  },
);

EditableCell.displayName = "EditableCell";
export default EditableCell;
