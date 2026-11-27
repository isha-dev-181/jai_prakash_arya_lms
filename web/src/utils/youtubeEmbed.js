const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

const EMBED_PARAMS = {
    modestbranding: '1',
    rel: '0',
    iv_load_policy: '3',
    playsinline: '1',
    controls: '1',
    fs: '0',
    color: 'white',
};

const COURSE_PLAYER_PARAMS = {
    modestbranding: '1',
    rel: '0',
    iv_load_policy: '3',
    playsinline: '1',
    controls: '0',
    disablekb: '1',
    enablejsapi: '1',
    fs: '0',
    color: 'white',
};

export function extractYouTubeVideoId(value) {
    if (!value || typeof value !== 'string') return '';

    const trimmed = value.trim();
    if (VIDEO_ID_RE.test(trimmed)) return trimmed;

    try {
        const url = new URL(trimmed, 'https://www.youtube.com');
        let videoId = '';

        if (url.hostname === 'youtu.be') {
            videoId = url.pathname.replace(/^\//, '').split('/')[0] || '';
        } else if (url.hostname.endsWith('youtube.com') || url.hostname.endsWith('youtube-nocookie.com')) {
            if (url.pathname === '/watch') {
                videoId = url.searchParams.get('v') || '';
            } else if (url.pathname.startsWith('/embed/')) {
                videoId = url.pathname.split('/')[2] || '';
            } else if (url.pathname.startsWith('/shorts/')) {
                videoId = url.pathname.split('/')[2] || '';
            }
        }

        return VIDEO_ID_RE.test(videoId) ? videoId : '';
    } catch {
        return '';
    }
}

function mergeParams(searchParams, paramMap) {
    Object.entries(paramMap).forEach(([key, val]) => {
        searchParams.set(key, val);
    });
    if (typeof window !== 'undefined' && window.location?.origin) {
        searchParams.set('origin', window.location.origin);
    }
    return searchParams;
}

export function buildYouTubeEmbedUrl(videoId) {
    if (!VIDEO_ID_RE.test(videoId)) return '';
    const params = mergeParams(new URLSearchParams(), EMBED_PARAMS);
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function buildYouTubeCoursePlayerEmbedUrl(videoId) {
    if (!VIDEO_ID_RE.test(videoId)) return '';
    const params = mergeParams(new URLSearchParams(), COURSE_PLAYER_PARAMS);
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function isYouTubeEmbedUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
        const u = new URL(url, 'https://www.youtube.com');
        return (
            (u.hostname.endsWith('youtube.com') || u.hostname.endsWith('youtube-nocookie.com')) &&
            u.pathname.startsWith('/embed/')
        );
    } catch {
        return false;
    }
}

export function normalizeYouTubeEmbedUrl(url) {
    if (!isYouTubeEmbedUrl(url)) return url;

    try {
        const u = new URL(url, 'https://www.youtube-nocookie.com');
        const id = u.pathname.split('/')[2];
        if (VIDEO_ID_RE.test(id)) {
            return buildYouTubeEmbedUrl(id);
        }
        mergeParams(u.searchParams, EMBED_PARAMS);
        if (u.hostname.endsWith('youtube.com') && !u.hostname.includes('nocookie')) {
            u.hostname = 'www.youtube-nocookie.com';
        }
        return u.toString();
    } catch {
        return url;
    }
}

export function resolveYouTubeEmbedSrc(input) {
    if (!input) return '';
    const id = extractYouTubeVideoId(input);
    if (id) return buildYouTubeEmbedUrl(id);
    if (isYouTubeEmbedUrl(input)) return normalizeYouTubeEmbedUrl(input);
    return '';
}

export function resolveYouTubeCoursePlayerId(input) {
    if (!input) return '';
    return extractYouTubeVideoId(input);
}