const configuredBase = import.meta.env.VITE_BASE_URL || 'https://api.divyamfin.com';

// The deployed API currently serves application routes at the host root.
// Accept an accidentally configured `/api` suffix so production builds do not
// generate URLs that the server cannot resolve.
export const API_BASE = configuredBase.replace(/\/api\/?$/, '');
