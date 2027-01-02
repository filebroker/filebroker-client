import React from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-contrib-quality-menu";
import "videojs-contrib-quality-menu/dist/videojs-contrib-quality-menu.css";
import Hls from "hls.js";
import type ProgressControl from "video.js/dist/types/control-bar/progress-control/progress-control";
import "./PlayerControls.css";
import "./VideoJS.css";

import type SeekBar from "video.js/dist/types/control-bar/progress-control/seek-bar";
import type Player from "video.js/dist/types/player";

type PlayerWithQualityMenu = Player & {
    qualityMenu(options?: {
        defaultResolution?: string;
        sdBitrateLimit?: number;
        useResolutionLabels?: boolean;
        resolutionLabelBitrates?: boolean;
    }): void;

    qualityLevels(): any;
};

const HLS_MIME_TYPE = "application/vnd.apple.mpegurl";
const HLS_MIME_TYPE_LEGACY = "application/x-mpegurl";

const isHlsSource = (source: any) => source.type === HLS_MIME_TYPE || source.type === HLS_MIME_TYPE_LEGACY;

export const shouldUseNativeHls = () => {
    if (typeof window === "undefined" || typeof document === "undefined") {
        return false;
    }

    const video = document.createElement("video");
    const nativeHlsSupported = !!video.canPlayType(HLS_MIME_TYPE);

    return nativeHlsSupported && ("ManagedMediaSource" in window || !Hls.isSupported());
};

const shouldUseHlsJs = (sources: any[]) => Hls.isSupported() && !shouldUseNativeHls() && sources.some(isHlsSource);

export const VideoJS = (props: any) => {
    const videoRef = React.useRef<HTMLVideoElement | null>(null);
    const playerRef = React.useRef<Player | null>(null);
    const hlsRef = React.useRef<Hls | null>(null);
    const { options, onReady, onEnded } = props;

    const clearQualityLevels = (player: Player) => {
        const qualityLevels = (player as PlayerWithQualityMenu).qualityLevels();

        while (qualityLevels.length) {
            qualityLevels.removeQualityLevel(qualityLevels[0]);
        }
    };

    const destroyHls = (player: Player) => {
        hlsRef.current?.destroy();
        hlsRef.current = null;

        clearQualityLevels(player);

        (player.tech("trust me bro") as any).clearTracks(["audio", "text"]);
    };

    const loadSources = (player: Player, sources: any[]) => {
        const hlsSource = sources.find(isHlsSource);

        if (hlsSource && shouldUseHlsJs(sources)) {
            destroyHls(player);

            const video = (player.tech("trust me bro") as any).el() as HTMLVideoElement;

            const hls = new Hls({
                renderTextTracksNatively: false,
            });
            hlsRef.current = hls;

            hls.on(Hls.Events.ERROR, (_event, data) => {
                if (data.fatal) {
                    console.error("fatal HLS.js error", data);
                } else {
                    console.error("HLS.js error", data);
                }
            });

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                setupHlsQualityLevels(player, hls);
            });

            setupHlsAudioTracks(player, hls);
            setupHlsTextTracks(player, hls);

            hls.attachMedia(video);
            hls.loadSource(hlsSource.src);

            return;
        }

        // MP4, MOV, WebM, etc., plus native-HLS fallback where hls.js itself isn't supported.
        destroyHls(player);
        player.src(sources);
    };

    const useHlsJs = shouldUseHlsJs(options.sources);

    const playerOptions = {
        ...options,
        // Video.js 8 applies this flag on all platforms. Keep the thumb moving even when paused.
        disableSeekWhileScrubbingOnSTV: true,
        enableSmoothSeeking: true,
        html5: {
            ...options.html5,
            ...(useHlsJs && {
                nativeAudioTracks: false,
                nativeTextTracks: false,
            }),
        },
        sources: [],
    };

    React.useEffect(() => {
        // Make sure Video.js player is only initialized once
        if (!playerRef.current) {
            const videoElement = videoRef.current;

            if (!videoElement) return;

            const player = (playerRef.current = videojs(videoElement, playerOptions, () => {
                videojs.log("player is ready");
                onReady && onReady(player);
            }));

            (player as PlayerWithQualityMenu).qualityMenu({
                useResolutionLabels: true,
                resolutionLabelBitrates: false,
            });

            loadSources(player, options.sources);
            setupDoubleTapSeeking(player, options.controlBar.skipButtons);
            setupSeekBar(player);

            // Video.js polls activity every 250 ms. Resuming while idle can briefly disable the hovered controls.
            player.getChild("controlBar")?.on(["mouseenter", "focusin"], () => player.userActive(true));

            player.on("ended", () => {
                onEnded?.(player);
            });

            // You could update an existing player in the `else` block here
            // on prop change, for example:
        } else {
            const player = playerRef.current;

            const currentTime = player.currentTime();
            const paused = player.paused();
            loadSources(player, options.sources);
            player.one("canplay", () => {
                player.currentTime(currentTime);
                if (paused) {
                    player.pause();
                }
            });
        }
    }, [options, videoRef]);

    React.useEffect(() => {
        return () => {
            if (playerRef.current) {
                destroyHls(playerRef.current);
                playerRef.current.dispose();
            }
        };
    }, []);

    return (
        <div data-vjs-player>
            <video ref={videoRef} className="video-js media-player" playsInline />
        </div>
    );
};

const setupSeekBar = (player: Player) => {
    const progress = player.getDescendant("controlBar", "progressControl") as ProgressControl | undefined;
    const seekBar = progress?.getChild("seekBar") as SeekBar | undefined;
    if (!progress || !seekBar) return;

    // Video.js records whether playback was active before slideractive and restores it after seeking.
    seekBar.on("slideractive", () => player.pause());
    // Video.js handles touchend but leaves a cancelled drag active.
    progress.on("touchcancel", (event: Event) => {
        if (seekBar.hasClass("vjs-sliding")) {
            seekBar.pendingSeekTime(null);
            progress.handleMouseUp(event);
        }
    });

    // Deferred scrubbing also makes arrow keys pause and wait for Enter. Keep keyboard steps immediate.
    const { stepSeconds } = seekBar.options(undefined);
    seekBar.stepBack = () => player.currentTime((player.currentTime() ?? 0) - stepSeconds);
    seekBar.stepForward = () => player.currentTime((player.currentTime() ?? 0) + stepSeconds);
};

const setupDoubleTapSeeking = (player: Player, skipSeconds: { backward: number; forward: number }) => {
    const tech = player.tech(true);
    const controls = player.getChild("controlBar");
    const feedback = document.createElement("span");
    feedback.className = "video-skip-feedback";
    feedback.setAttribute("aria-hidden", "true");
    player.el().appendChild(feedback);
    let tapPosition = 0.5;
    let direction: "forward" | "backward" | undefined;
    let total = 0;
    let timeout: number | undefined;

    const reset = () => {
        if (timeout !== undefined) player.clearTimeout(timeout);
        timeout = undefined;
        direction = undefined;
        total = 0;
        feedback.classList.remove("visible");
    };
    player.on("loadstart", reset);

    // The first tap can reveal a skip button directly under the next tap.
    const showJump = (side: "forward" | "backward") => {
        if (direction !== side) reset();
        if (timeout !== undefined) player.clearTimeout(timeout);
        direction = side;
        total += skipSeconds[side];
        feedback.textContent = side === "forward" ? `+${total}` : `−${total}`;
        feedback.style.left = side === "forward" ? "87%" : "13%";
        feedback.classList.add("visible");
        timeout = player.setTimeout(reset, 800);
        player.userActive(true);
    };
    controls?.getChild("skipForward")?.on("tap", () => showJump("forward"));
    controls?.getChild("skipBackward")?.on("tap", () => showJump("backward"));

    // Video.js filters out drags, long presses and multi-touch, but its tap event omits coordinates.
    tech.on("touchstart", (event: TouchEvent) => {
        const { left, width } = tech.el().getBoundingClientRect();
        tapPosition = (event.touches[0].clientX - left) / width;
    });

    tech.on("tap", () => {
        const side = tapPosition < 1 / 3 ? "backward" : tapPosition > 2 / 3 ? "forward" : undefined;
        if (!side || !player.hasClass("vjs-has-started")) {
            reset();
        } else if (direction === side) {
            // Use the same skip duration and seek limits as the on-screen button.
            controls?.getChild(side === "forward" ? "skipForward" : "skipBackward")?.trigger("tap");
        } else {
            reset();
            direction = side;
            timeout = player.setTimeout(reset, 300);
        }
    });
};

const setupHlsQualityLevels = (player: Player, hls: Hls) => {
    const qualityLevels = (player as PlayerWithQualityMenu).qualityLevels();
    const enabled = hls.levels.map(() => true);

    let updateQueued = false;

    const applyEnabledLevels = () => {
        if (updateQueued) {
            return;
        }

        updateQueued = true;

        queueMicrotask(() => {
            updateQueued = false;

            const enabledIndices = enabled.map((value, index) => (value ? index : -1)).filter((index) => index !== -1);

            if (enabledIndices.length === hls.levels.length) {
                // "Auto"
                hls.currentLevel = -1;
            } else if (enabledIndices.length) {
                // qualityMenu normally enables the selected resolution
                // and disables the others.
                hls.currentLevel = enabledIndices.reduce((best, index) =>
                    hls.levels[index].bitrate > hls.levels[best].bitrate ? index : best
                );
            }
        });
    };

    hls.levels.forEach((level, index) => {
        qualityLevels.addQualityLevel({
            id: String(index),
            width: level.width,
            height: level.height,
            bitrate: level.bitrate,
            frameRate: level.frameRate,

            enabled(value?: boolean) {
                if (value !== undefined) {
                    enabled[index] = value;
                    applyEnabledLevels();
                }

                return enabled[index];
            },
        });
    });

    hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        qualityLevels.selectedIndex_ = data.level;

        qualityLevels.trigger({
            type: "change",
            selectedIndex: data.level,
        });
    });
};

const setupHlsAudioTracks = (player: Player, hls: Hls) => {
    const audioTracks = player.audioTracks();
    let videoJsTracks: InstanceType<typeof videojs.AudioTrack>[] = [];

    const onChange = () => {
        const selectedIndex = videoJsTracks.findIndex((track) => track.enabled);

        if (selectedIndex !== -1 && hls.audioTrack !== selectedIndex) {
            hls.audioTrack = selectedIndex;
        }
    };

    audioTracks.on("change", onChange);

    hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, (_event, data) => {
        for (const track of videoJsTracks) {
            audioTracks.removeTrack(track);
        }

        videoJsTracks = data.audioTracks.map(
            (track, index) =>
                new videojs.AudioTrack({
                    id: String(index),
                    kind: track.default ? "main" : "alternative",
                    label: track.name || track.lang || `Audio ${index + 1}`,
                    language: track.lang || "",
                    enabled: index === hls.audioTrack || (hls.audioTrack === -1 && track.default),
                })
        );

        for (const track of videoJsTracks) {
            audioTracks.addTrack(track);
        }
    });

    hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_event, data) => {
        const track = videoJsTracks[data.id];

        if (track && !track.enabled) {
            track.enabled = true;
        }
    });

    hls.once(Hls.Events.DESTROYING, () => {
        audioTracks.off("change", onChange);
    });
};

const setupHlsTextTracks = (player: Player, hls: Hls) => {
    const textTracks = player.textTracks();

    let videoJsTracks: ReturnType<typeof player.addTextTrack>[] = [];
    let currentSubtitleTracks = hls.subtitleTracks;

    const onChange = () => {
        const selectedIndex = videoJsTracks.findIndex((track) => track?.mode === "showing");

        if (hls.subtitleTrack !== selectedIndex) {
            hls.subtitleTrack = selectedIndex;
        }
    };

    textTracks.on("change", onChange);

    hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (_event, data) => {
        for (const track of videoJsTracks) {
            if (track) {
                textTracks.removeTrack(track);
            }
        }

        currentSubtitleTracks = data.subtitleTracks;

        videoJsTracks = data.subtitleTracks.map((track, index) => {
            const videoJsTrack = player.addTextTrack(
                "subtitles",
                track.name || track.lang || `Subtitle ${index + 1}`,
                track.lang || ""
            );

            if (videoJsTrack) {
                videoJsTrack.mode = index === hls.subtitleTrack ? "showing" : "disabled";
            }

            return videoJsTrack;
        });
    });

    hls.on(Hls.Events.SUBTITLE_TRACK_SWITCH, (_event, data) => {
        videoJsTracks.forEach((track, index) => {
            if (track) {
                track.mode = index === data.id ? "showing" : "disabled";
            }
        });
    });

    hls.on(Hls.Events.CUES_PARSED, (_event, data) => {
        if (data.type !== "subtitles") {
            return;
        }

        const index =
            data.track === "default"
                ? currentSubtitleTracks.findIndex((track) => track.default)
                : Number(/^subtitles(\d+)$/.exec(data.track)?.[1] ?? -1);

        const videoJsTrack = videoJsTracks[index];

        if (!videoJsTrack) {
            return;
        }

        for (const cue of data.cues) {
            videoJsTrack.addCue(cue);
            if (!videoJsTrack.cues?.getCueById(cue.id)) {
                videoJsTrack.addCue(cue);
            }
        }
    });

    hls.once(Hls.Events.DESTROYING, () => {
        textTracks.off("change", onChange);
    });
};

export default VideoJS;
