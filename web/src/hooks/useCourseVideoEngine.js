import { useMemo } from 'react';
import { useYouTubeIframePlayer } from './useYouTubeIframePlayer';
import { useVdoCipherPlayer } from './useVdoCipherPlayer';

const noopEngine = {
    ready: false,
    playing: false,
    currentTime: 0,
    duration: 0,
    volume: 100,
    muted: false,
    playbackRate: 1,
    capabilities: { play: false, seek: false, volume: false, speed: false },
    togglePlay: () => {},
    play: () => {},
    pause: () => {},
    seekBy: () => {},
    seekTo: () => {},
    seekToFraction: () => {},
    setVolume: () => {},
    toggleMute: () => {},
    setPlaybackRate: () => {},
    cyclePlaybackRate: () => {},
};

export function useCourseVideoEngine({
    platform,
    youtubeVideoId,
    ytMountRef,
    vdoIframeRef,
    src,
    durationFallback = 0,
}) {
    const youtube = useYouTubeIframePlayer(platform === 'youtube' ? youtubeVideoId : null, ytMountRef);
    const vdocipher = useVdoCipherPlayer(
        vdoIframeRef,
        platform === 'vdocipher' ? src : null,
        durationFallback
    );

    return useMemo(() => {
        if (platform === 'youtube') return youtube;
        if (platform === 'vdocipher') return vdocipher;
        return noopEngine;
    }, [platform, youtube, vdocipher]);
}