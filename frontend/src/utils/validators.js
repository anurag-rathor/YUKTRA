export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function validateUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? "" : "Use a valid http or https URL";
  } catch {
    return "Use a valid URL";
  }
}

export function nameError(value) {
  if (!value.trim()) return "Name is required";
  if (value.trim().length < 2 || value.trim().length > 60) return "Name must be 2–60 characters";
  return "";
}
