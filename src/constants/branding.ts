/**
 * Academic Hub AI — Official Brand Assets Configuration
 *
 * Configurable icon source placeholder as specified in Requirement 30:
 * ICON_URL_OR_PATH = ""
 *
 * The official CDN link provided:
 * https://cdn.phototourl.com/free/2026-09-15-733a9f00-34f2-43bc-b5e6-7dec2e8f9954.png
 */
export const ICON_URL_OR_PATH = 'https://cdn.phototourl.com/free/2026-09-15-733a9f00-34f2-43bc-b5e6-7dec2e8f9954.png';

/**
 * Local high-resolution and optimized asset paths in /public
 */
export const LOCAL_APP_ICON = '/icons/academic-hub-ai.png';
export const LOCAL_APP_ICON_SVG = '/icons/academic-hub-ai.svg';
export const LOCAL_APP_ICON_192 = '/icons/academic-hub-ai-192.png';
export const LOCAL_APP_ICON_512 = '/icons/academic-hub-ai-512.png';
export const LOCAL_APP_ICON_MASKABLE = '/icons/academic-hub-ai-maskable-512.png';

/**
 * Primary resolved application icon.
 * Prefers the local verified asset for instant zero-latency loading and offline PWA resilience,
 * with fallback to the configured ICON_URL_OR_PATH.
 */
export const APP_ICON_PATH = LOCAL_APP_ICON || ICON_URL_OR_PATH;
