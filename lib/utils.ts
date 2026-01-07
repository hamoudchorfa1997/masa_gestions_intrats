type ClassValue =
  | string
  | undefined
  | null
  | false
  | { [key: string]: boolean };

export function cn(...inputs: ClassValue[]) {
  return inputs
    .filter(Boolean)
    .map((input) => {
      if (typeof input === "string") return input;
      if (typeof input === "object" && input !== null) {
        return Object.keys(input)
          .filter((key) => input[key])
          .join(" ");
      }
      return "";
    })
    .join(" ")
    .trim();
}

export const formatDateShort = (dateString: string | undefined) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};
