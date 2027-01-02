import { useEffect, useRef, useState, type ReactElement } from "react";
import { IconButton } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faAngleDown,
    faAngleUp,
    faMinus,
    faPlus,
    faUpRightAndDownLeftFromCenter,
} from "@fortawesome/free-solid-svg-icons";
import type { PDFViewer } from "pdfjs-dist/web/pdf_viewer.mjs";
import "./PdfViewer.css";

interface PdfViewerProps {
    src: string;
    name: string;
    children: ReactElement;
}

export function PdfViewer({ src, name, children }: PdfViewerProps) {
    const container = useRef<HTMLDivElement>(null);
    const [viewer, setViewer] = useState<PDFViewer | null>(null);
    const [failed, setFailed] = useState(false);
    const [page, setPage] = useState(1);
    const [zoom, setZoom] = useState(100);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const element = container.current!;
        function showFallback() {
            if (signal.aborted) return;
            controller.abort();
            setFailed(true);
        }

        async function load() {
            const { openPdf } = await import("./pdfDocument");
            if (signal.aborted) return;
            const pdf = await openPdf(src, element, signal, showFallback);
            if (signal.aborted) return;
            const updateZoom = () => setZoom(Math.round(pdf.currentScale * 100));
            updateZoom();
            pdf.eventBus.on("pagechanging", () => setPage(pdf.currentPageNumber), { signal });
            pdf.eventBus.on("scalechanging", updateZoom, { signal });
            setViewer(pdf);
        }

        load().catch(showFallback);
        return () => controller.abort();
    }, [src]);

    if (failed) return children;

    return (
        <section className="pdf-post" aria-label={name}>
            <div className="pdf-toolbar">
                {viewer ? (
                    <>
                        <IconButton
                            size="small"
                            aria-label="Previous page"
                            disabled={page <= 1}
                            onClick={() => viewer.previousPage()}
                        >
                            <FontAwesomeIcon icon={faAngleUp} />
                        </IconButton>
                        <span>
                            {page} / {viewer.pagesCount}
                        </span>
                        <IconButton
                            size="small"
                            aria-label="Next page"
                            disabled={page >= viewer.pagesCount}
                            onClick={() => viewer.nextPage()}
                        >
                            <FontAwesomeIcon icon={faAngleDown} />
                        </IconButton>
                        <IconButton size="small" aria-label="Zoom out" onClick={() => viewer.decreaseScale()}>
                            <FontAwesomeIcon icon={faMinus} />
                        </IconButton>
                        <span>{zoom}%</span>
                        <IconButton size="small" aria-label="Zoom in" onClick={() => viewer.increaseScale()}>
                            <FontAwesomeIcon icon={faPlus} />
                        </IconButton>
                        <IconButton
                            size="small"
                            aria-label="Fit page"
                            title="Fit page"
                            onClick={() => {
                                viewer.currentScaleValue = "page-fit";
                            }}
                        >
                            <FontAwesomeIcon icon={faUpRightAndDownLeftFromCenter} />
                        </IconButton>
                        <input
                            type="search"
                            placeholder="Find in PDF"
                            aria-label="Find in PDF"
                            onChange={(e) =>
                                viewer.eventBus.dispatch("find", {
                                    query: e.target.value,
                                    type: "",
                                    highlightAll: true,
                                })
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Enter")
                                    viewer.eventBus.dispatch("find", {
                                        query: e.currentTarget.value,
                                        type: "again",
                                        highlightAll: true,
                                        findPrevious: e.shiftKey,
                                    });
                            }}
                        />
                    </>
                ) : (
                    <span role="status">Loading PDF…</span>
                )}
            </div>
            <div className="pdf-body">
                <div className="pdf-viewport" ref={container} tabIndex={0}>
                    <div className="pdfViewer" />
                </div>
            </div>
        </section>
    );
}
