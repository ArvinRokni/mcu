// Helpers shared by the cast links and the person pages. Nothing here imports
// the filmography file, so this module is safe for client components.

export function getPersonSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getPersonHref(name: string): string {
  return `/people/${getPersonSlug(name)}`;
}

export function googleTitleUrl(title: string, year: number): string {
  const query = `${title} ${year} film`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function imdbTitleUrl(title: string, year: number): string {
  const query = `${title} ${year}`;
  return `https://www.imdb.com/find/?q=${encodeURIComponent(query)}&s=tt`;
}

export function googleNameUrl(name: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(name)}`;
}

export function imdbNameUrl(name: string): string {
  return `https://www.imdb.com/find/?q=${encodeURIComponent(name)}&s=nm`;
}
