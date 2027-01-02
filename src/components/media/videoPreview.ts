import videojs from "video.js";
import type Player from "video.js/dist/types/player";

type PreviewCue = {
    start: number;
    end: number;
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
};

function seconds(timestamp: string) {
    const [hours, minutes, seconds] = timestamp.split(":").map(Number);
    return hours * 3600 + minutes * 60 + seconds;
}

async function loadIndex(url: string, signal: AbortSignal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error("Could not load video preview index");

    // Filebroker emits one sprite URL and a pixel rectangle per WebVTT cue.
    const text = await response.text();
    const pattern = /^([\d:.]+) --> ([\d:.]+)\r?\n([^\s#]+)#xywh=(\d+),(\d+),(\d+),(\d+)$/gm;
    const cues: PreviewCue[] = [];
    for (const [, start, end, path, x, y, width, height] of text.matchAll(pattern)) {
        cues.push({
            start: seconds(start),
            end: seconds(end),
            url: new URL(path, response.url).href,
            x: Number(x),
            y: Number(y),
            width: Number(width),
            height: Number(height),
        });
    }
    if (!cues.length) throw new Error("Empty video preview index");
    return cues;
}

function cueAt(cues: PreviewCue[], time: number) {
    let low = 0;
    let high = cues.length;
    while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (cues[mid].start <= time) low = mid + 1;
        else high = mid;
    }
    const cue = cues[low - 1];
    // HLS and the original file can have slightly different end times.
    return cue && (time < cue.end || low === cues.length) ? cue : undefined;
}

export function setupVideoPreview(player: Player, previewUrl: string, presignedUrl?: string) {
    const control = player.getDescendant("controlBar", "progressControl");
    const progress = control?.el() as HTMLElement | undefined;
    const track = control?.getChild("seekBar")?.el();
    if (!progress || !track) return;

    const controller = new AbortController();
    const { signal } = controller;
    const preview = document.createElement("div");
    preview.className = "video-seek-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.hidden = true;
    const image = new Image();
    const label = document.createElement("span");
    preview.append(image, label);
    progress.append(preview);

    let indexUrl = presignedUrl || previewUrl;
    let cues: PreviewCue[] | undefined;
    let time = 0;
    let current: PreviewCue | undefined;

    function fallback() {
        if (signal.aborted) return;
        preview.classList.remove("has-frame");
        if (indexUrl !== previewUrl) {
            // A signed index or its sprite URLs may have expired.
            indexUrl = previewUrl;
            cues = undefined;
            current = undefined;
            void requestIndex();
        }
    }

    function showFrame() {
        if (!current || !image.naturalWidth) return;
        const { x, y, width, height } = current;
        image.style.width = `${(image.naturalWidth / width) * 100}%`;
        image.style.left = `${(-x / width) * 100}%`;
        image.style.top = `${(-y / height) * 100}%`;
        image.style.visibility = "visible";
        preview.classList.add("has-frame");
    }

    async function requestIndex() {
        try {
            cues = await loadIndex(indexUrl, signal);
        } catch {
            fallback();
            return;
        }
        render();
    }

    function render() {
        if (signal.aborted || preview.hidden || !cues) return;
        const cue = cueAt(cues, time);
        if (cue === current) return;
        current = cue;
        if (!cue) {
            preview.classList.remove("has-frame");
        } else if (image.src !== cue.url) {
            // Keep the card and timestamp in place while switching sheets.
            image.style.visibility = "hidden";
            image.src = cue.url;
        } else if (image.complete) {
            showFrame();
        }
    }

    image.onload = showFrame;
    image.onerror = fallback;
    void requestIndex();

    const show = (clientX: number) => {
        const duration = player.duration();
        if (!duration || !Number.isFinite(duration)) return;
        const { left, width } = track.getBoundingClientRect();
        if (!width) return;
        const x = Math.max(0, Math.min(clientX - left, width));
        time = (x / width) * duration;
        preview.style.setProperty("--position", `${left + x - progress.getBoundingClientRect().left}px`);
        const timestamp = videojs.time.formatTime(time, duration);
        if (label.textContent !== timestamp) label.textContent = timestamp;
        preview.hidden = false;
        render();
    };

    function hide() {
        preview.hidden = true;
    }

    // Observe gestures without changing Video.js's drag handling or seeking the media.
    const listen = { signal, capture: true, passive: true };
    const mouse = (event: MouseEvent) => show(event.clientX);
    const touch = (event: TouchEvent) => show(event.touches[0].clientX);
    let dragging = false;
    function startDrag(event: MouseEvent) {
        if (event.button !== 0) return;
        dragging = true;
        mouse(event);
        document.addEventListener("mousemove", mouse, listen);
        document.addEventListener("mouseup", endDrag, listen);
    }
    const endDrag = () => {
        dragging = false;
        document.removeEventListener("mousemove", mouse, true);
        document.removeEventListener("mouseup", endDrag, true);
        if (!progress.matches(":hover")) hide();
    };
    const hover = (event: MouseEvent) => {
        if (!dragging) mouse(event);
    };
    const leave = () => {
        if (!dragging) hide();
    };
    progress.addEventListener("mouseenter", hover, { signal });
    progress.addEventListener("mousemove", hover, listen);
    progress.addEventListener("mouseleave", leave, { signal });
    progress.addEventListener("mousedown", startDrag, listen);
    progress.addEventListener("touchstart", touch, listen);
    progress.addEventListener("touchmove", touch, listen);
    progress.addEventListener("touchend", hide, listen);
    progress.addEventListener("touchcancel", hide, listen);

    return () => {
        controller.abort();
        image.onload = image.onerror = null;
        image.removeAttribute("src");
        preview.remove();
    };
}
