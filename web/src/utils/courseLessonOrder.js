export function flattenLessons(modules) {
    return (modules || []).flatMap((m) => m.lessons || []);
}

export function isPlayerInlineLesson(lesson) {
    if (!lesson) return false;
    const type = lesson.type;
    if (type === 'assignment' || type === 'quiz' || type === 'text') return false;
    return type === 'video' || type === 'video-lesson' || (lesson.videoLessons?.length > 0);
}

export function getAdjacentPlayerLessons(modules, selectedLesson) {
    const flat = flattenLessons(modules).filter(isPlayerInlineLesson);
    const selId = selectedLesson?._id || selectedLesson?.id;
    const idx = flat.findIndex((l) => (l._id || l.id) === selId);
    return {
        prev: idx > 0 ? flat[idx - 1] : null,
        next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
    };
}

export function getVideoPlatform(lesson, videoSrc) {
    if (!videoSrc) return 'none';
    if (videoSrc.includes('player.vdocipher.com') || lesson?.videoLessons?.[0]?.sourcePlatform === 'videocypher') {
        return 'vdocipher';
    }
    if (
        videoSrc.includes('youtube-nocookie.com') ||
        videoSrc.includes('youtube.com/embed') ||
        lesson?.videoLessons?.[0]?.sourcePlatform === 'youtube'
    ) {
        return 'youtube';
    }
    return 'iframe';
}