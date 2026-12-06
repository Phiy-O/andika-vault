import { publicIdFromUrl } from "./cloudinary";

export function collectSettingReferences(
  settings: Array<{ value: string }>
): { urls: string[]; bodies: string[] } {
  const urls: string[] = [];
  const bodies: string[] = [];

  for (const { value } of settings) {
    if (publicIdFromUrl(value)) urls.push(value);
    bodies.push(value);
  }

  return { urls, bodies };
}
