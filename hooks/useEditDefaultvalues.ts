import { useMemo } from "react";

interface UseEditDefaultValuesParams<T> {
  data?: T | null;
  isEditMode?: boolean;
  mapper: (data: T) => Record<string, any>;
}

export function useEditDefaultValues<T>({
  data,
  isEditMode = false,
  mapper,
}: UseEditDefaultValuesParams<T>) {
  return useMemo(() => {
    if (!isEditMode || !data) return {};
    return mapper(data);
  }, [data, isEditMode, mapper]);
}
