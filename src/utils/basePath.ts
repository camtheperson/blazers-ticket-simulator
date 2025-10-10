/**
 * Utility function to get the correct asset path for both development and production
 * In development, returns the path as-is
 * In production (GitHub Pages), prepends the basePath
 */
export function getAssetPath(path: string): string {
  const basePath = process.env.NODE_ENV === 'production' ? '/blazers-ticket-simulator' : '';
  return `${basePath}${path}`;
}