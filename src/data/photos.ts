import creditsJson from "./photoCredits.json";

export interface PhotoCredit {
  file: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceFileUrl: string;
  originalUrl: string;
  shareAlike: boolean;
  changes: string;
}

interface PhotoCatalog {
  credits: Record<string, PhotoCredit>;
  fallback: { id: string; title: string; reason: string }[];
}

const catalog = creditsJson as PhotoCatalog;

export function photoCredit(defId: string): PhotoCredit | undefined {
  return catalog.credits[defId];
}

export function photoUrl(defId: string): string | null {
  const credit = photoCredit(defId);
  if (!credit) return null;
  return `${import.meta.env.BASE_URL}${credit.file}`;
}

export function allPhotoCredits(): { id: string; credit: PhotoCredit }[] {
  return Object.entries(catalog.credits).map(([id, credit]) => ({ id, credit }));
}

export function fallbackPlayers(): { id: string; title: string; reason: string }[] {
  return catalog.fallback;
}

export function portraitHtml(defId: string, alt: string): string {
  const url = photoUrl(defId);
  if (!url) {
    return `<div class="portrait silhouette" aria-hidden="true"><span></span></div>`;
  }
  return `<img class="portrait" src="${url}" alt="${alt}" loading="lazy" />`;
}
