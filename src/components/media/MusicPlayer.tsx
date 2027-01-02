import {
    faPause,
    faPlay,
    faVolumeHigh,
    faVolumeLow,
    faVolumeOff,
    faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type CSSProperties, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import useSound from "use-sound";

import "./PlayerControls.css";
import "./MusicPlayer.css";
import urlJoin from "url-join";
import { getPublicBasePath } from "../../http-common";
import AutoMarquee from "./AutoMarquee";
import { useMediaQuery } from "@mui/material";

// @ts-ignore
const jsmediatags = window.jsmediatags;

interface ID3Tag {
    type: string;
    version: string;
    tags: {
        title: string;
        album: string;
        artist: string;
        genre: string;
        picture: {
            format: string;
            data: [];
        };
    };
}

export type MusicPlayerHandle = {
    play: () => void;
    pause: () => void;
    toggle: () => void;
    stop: () => void;
    isPlaying: () => boolean;
};

export const MusicPlayer = forwardRef<
    MusicPlayerHandle,
    {
        src: string;
        metaSrc?: string;
        metaTitle?: string;
        metaAlbum?: string;
        metaArtist?: string;
        coverUrl?: string;
        autoPlay?: boolean;
        onSoundLoaded?: (sound: Howl | null) => void;
        onSoundEnd?: (sound: Howl | null) => void;
    }
>(({ src, metaSrc = src, metaTitle, metaAlbum, metaArtist, coverUrl, autoPlay, onSoundLoaded, onSoundEnd }, ref) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(100);
    const [muted, setMuted] = useState(false);
    const [canAdjustVolume, setCanAdjustVolume] = useState(false);
    const volumeLabel = muted ? faVolumeXmark : volume === 0 ? faVolumeOff : volume < 50 ? faVolumeLow : faVolumeHigh;
    const [play, { pause, stop, duration, sound }] = useSound(src, {
        onplay: () => {
            setIsPlaying(true);
        },
        onpause: () => {
            setIsPlaying(false);
        },
        onplayerror: (_id: any, error: any) => {
            console.error("Music player failed to play:", error);
            setIsPlaying(false);
        },
        // enable HTML5 streaming and avoid web audio API memory leak issues (howler issue #914)
        html5: true,
    });
    const [title, setTitle] = useState(metaTitle ?? "");
    const [album, setAlbum] = useState(metaAlbum ?? "");
    const [artist, setArtist] = useState(metaArtist ?? "");
    const [pictureBlobUrl, setPictureBlobUrl] = useState("");
    const pictureBlobUrlRef = useRef("");

    const userPausedRef = useRef(false);
    const hasAutoPlayedRef = useRef(false);

    const [time, setTime] = useState({
        min: 0,
        sec: 0,
    });
    const [currTime, setCurrTime] = useState({
        min: 0,
        sec: 0,
    });

    const [seconds, setSeconds] = useState("0");
    const durationSeconds = (duration ?? 0) / 1000;
    const progress = durationSeconds > 0 ? Math.min(100, (+seconds / durationSeconds) * 100) : 0;
    const scrubRef = useRef<{ pointerId: number; position?: number; ended?: boolean } | null>(null);

    useEffect(() => {
        const min = Math.floor(+seconds / 60);
        const sec = Math.floor(+seconds % 60);
        setCurrTime({
            min,
            sec,
        });
    }, [seconds]);

    const setDuration = () => {
        if (duration) {
            const sec = duration / 1000;
            const min = Math.floor(sec / 60);
            const secRemain = Math.floor(sec % 60);
            setTime({
                min: min,
                sec: secRemain,
            });
        }
    };

    useEffect(() => {
        setDuration();
    }, [isPlaying]);

    useEffect(() => {
        const audio = new Audio();
        audio.volume = 0.5;
        // Some iOS versions accept the assignment but revert it on the next tick.
        const timer = window.setTimeout(() => setCanAdjustVolume(audio.volume === 0.5), 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        sound?.mute(muted);
    }, [sound, muted]);

    useEffect(() => {
        if (canAdjustVolume && !muted) {
            sound?.volume(volume / 100);
        }
    }, [sound, canAdjustVolume, muted, volume]);

    const finishPlayback = () => {
        setIsPlaying(false);
        setSeconds("0");
        onSoundEnd?.(sound);
    };

    useEffect(() => {
        const handleStop = () => {
            scrubRef.current = null;
            setIsPlaying(false);
            setSeconds("0");
        };
        const handleEnd = () => {
            // Wait for the user's final position before advancing to the next track.
            if (scrubRef.current) {
                scrubRef.current.ended = true;
            } else {
                finishPlayback();
            }
        };
        sound?.on("stop", handleStop);
        sound?.on("end", handleEnd);

        setDuration();
        // if src changes, creating a new sound, this means a presigned URL was refreshed, restore position and play state
        if (+seconds > 0) {
            sound?.seek(+seconds);
        }
        if (sound && !sound.playing()) {
            if (isPlaying) {
                play();
            } else if (autoPlay && !hasAutoPlayedRef.current && !userPausedRef.current) {
                hasAutoPlayedRef.current = true;
                play();
            }
        }
        const interval = setInterval(() => {
            if (!scrubRef.current && sound?.playing()) {
                setSeconds(sound.seek().toString());
            }
        }, 1000);
        onSoundLoaded?.(sound);
        return () => {
            clearInterval(interval);
            // Unloading can emit stop. The old sound must not reset its replacement.
            sound?.off("stop", handleStop);
            sound?.off("end", handleEnd);
            sound?.unload();
        };
    }, [sound]);

    useEffect(() => {
        setTitle(metaTitle ?? "");
        setAlbum(metaAlbum ?? "");
        setArtist(metaArtist ?? "");
        setPictureBlobUrl("");

        try {
            jsmediatags.read(metaSrc, {
                onSuccess: function (tag: ID3Tag) {
                    if (!title) {
                        setTitle(tag.tags.title);
                    }
                    if (!album) {
                        setAlbum(tag.tags.album);
                    }
                    if (!artist) {
                        setArtist(tag.tags.artist);
                    }
                    if (tag.tags.picture) {
                        const pictureFormat = tag.tags.picture.format;

                        const pictureData = tag.tags.picture.data;
                        let pictureByteString = "";
                        for (let i = 0; i < pictureData.length; i++) {
                            pictureByteString += String.fromCharCode(pictureData[i]);
                        }

                        const ab = new ArrayBuffer(pictureByteString.length);
                        const ia = new Uint8Array(ab);
                        for (var i = 0; i < pictureByteString.length; i++) {
                            ia[i] = pictureByteString.charCodeAt(i);
                        }

                        const blob = new Blob([ab], { type: pictureFormat });
                        const blobUrl = URL.createObjectURL(blob);
                        pictureBlobUrlRef.current = blobUrl;
                        setPictureBlobUrl(blobUrl);
                    }
                },
                onError: function (error: any) {
                    console.error("Error reading tag: " + error);
                },
            });
        } catch (e: any) {
            console.error("Error reading tag: " + e);
        }

        return () => {
            if (pictureBlobUrlRef.current) {
                URL.revokeObjectURL(pictureBlobUrlRef.current);
            }
        };
    }, [src, metaSrc]);

    const onPlayPause = () => {
        if (isPlaying) {
            userPausedRef.current = true;
            pause();
        } else {
            userPausedRef.current = false;
            play();
        }
    };

    const finishScrub = (pointerId: number, cancelled = false) => {
        const scrub = scrubRef.current;
        if (scrub?.pointerId !== pointerId) return;
        scrubRef.current = null;

        if (cancelled || scrub.position === undefined) {
            if (scrub.ended) {
                finishPlayback();
            } else {
                setSeconds((sound?.seek() ?? 0).toString());
            }
        } else {
            sound?.seek(scrub.position);
            if (scrub.ended && !userPausedRef.current) {
                play();
            }
        }
    };

    const cover = pictureBlobUrl ? pictureBlobUrl : coverUrl ? coverUrl : urlJoin(getPublicBasePath(), "logo512.png");

    const isSongMetadataColumn = !useMediaQuery("(min-width: 600px)");

    useImperativeHandle(
        ref,
        () => ({
            play() {
                userPausedRef.current = false;
                play();
            },
            pause() {
                userPausedRef.current = true;
                pause();
            },
            toggle() {
                onPlayPause();
            },
            stop() {
                userPausedRef.current = true;
                stop();
            },
            isPlaying() {
                return sound?.playing() ?? isPlaying;
            },
        }),
        [isPlaying, sound, play, pause, stop]
    );

    return (
        <div id="MusicPlayer" className="media-player">
            <div
                id="song-bg-image"
                style={{
                    backgroundImage: `url(${cover})`,
                }}
            />
            <div className="music-player-container">
                <img className="song-cover" src={cover} alt={`Cover art for ${title}`} />
                <div className="song-metadata">
                    <h3 className="song-title">
                        <AutoMarquee>{title}</AutoMarquee>
                    </h3>
                    {/* If album + artist metadata shown as single column, apply AutoMarquee to whole column, else to each column individually */}
                    {isSongMetadataColumn ? (
                        <AutoMarquee>
                            <div className="song-metadata-container">
                                <div>
                                    <span className="song-sub-title">{album}</span>
                                </div>
                                <div>
                                    <span className="song-sub-title">{artist}</span>
                                </div>
                            </div>
                        </AutoMarquee>
                    ) : (
                        <div className="song-metadata-container">
                            <div>
                                <AutoMarquee>
                                    <span className="song-sub-title">{album}</span>
                                </AutoMarquee>
                            </div>
                            <div>
                                <AutoMarquee>
                                    <span className="song-sub-title">{artist}</span>
                                </AutoMarquee>
                            </div>
                        </div>
                    )}
                </div>
                <div className="song-info-container">
                    <input
                        type="range"
                        min="0"
                        max={durationSeconds}
                        value={seconds}
                        className="player-slider song-timeline"
                        aria-label="Track position"
                        style={{ "--progress": `${progress}%` } as CSSProperties}
                        onPointerDown={(e) => {
                            if (!e.isPrimary || e.button !== 0) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            scrubRef.current = { pointerId: e.pointerId };
                        }}
                        onPointerUp={(e) => finishScrub(e.pointerId)}
                        onPointerCancel={(e) => finishScrub(e.pointerId, true)}
                        onLostPointerCapture={(e) => finishScrub(e.pointerId, true)}
                        onChange={(e) => {
                            setSeconds(e.currentTarget.value);
                            if (scrubRef.current) {
                                // Howler restarts HTML5 playback on each seek. Preview until release.
                                scrubRef.current.position = e.currentTarget.valueAsNumber;
                            } else {
                                // Keyboard and assistive input have no pointer release.
                                sound?.seek(e.currentTarget.valueAsNumber);
                            }
                        }}
                    />
                    <div className="song-time">
                        <span className="song-time-stamp">
                            {currTime.min.toLocaleString("en-GB", {
                                minimumIntegerDigits: 2,
                                useGrouping: false,
                            })}
                            :
                            {currTime.sec.toLocaleString("en-GB", {
                                minimumIntegerDigits: 2,
                                useGrouping: false,
                            })}
                        </span>
                        <span className="song-time-stamp">
                            {time.min.toLocaleString("en-GB", {
                                minimumIntegerDigits: 2,
                                useGrouping: false,
                            })}
                            :
                            {time.sec.toLocaleString("en-GB", {
                                minimumIntegerDigits: 2,
                                useGrouping: false,
                            })}
                        </span>
                    </div>
                </div>
                <div className="song-control-container">
                    <div className="flex-grid-item volume-control-container">
                        <button
                            className="song-volume-button"
                            aria-label={muted ? "Unmute" : "Mute"}
                            onClick={() => setMuted(!muted)}
                        >
                            <FontAwesomeIcon className="player-icon" icon={volumeLabel} />
                        </button>
                        {canAdjustVolume && (
                            <input
                                type="range"
                                className="player-slider volume-slider"
                                aria-label="Volume"
                                min="0"
                                max="100"
                                value={volume}
                                style={{ "--progress": `${volume}%` } as CSSProperties}
                                onChange={(e) => {
                                    setVolume(e.currentTarget.valueAsNumber);
                                    setMuted(false);
                                }}
                            />
                        )}
                    </div>
                    <div className="flex-grid-item">
                        <button
                            className="song-play-button"
                            aria-label={isPlaying ? "Pause" : "Play"}
                            disabled={!sound}
                            onClick={onPlayPause}
                        >
                            <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} />
                        </button>
                    </div>
                    <div className="flex-grid-item"></div>
                </div>
            </div>
        </div>
    );
});
