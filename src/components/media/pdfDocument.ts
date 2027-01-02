import { AnnotationEditorType, getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?worker&url";
import { EventBus, LinkTarget, PDFFindController, PDFLinkService, PDFViewer } from "pdfjs-dist/web/pdf_viewer.mjs";
import "pdfjs-dist/web/pdf_viewer.css";

GlobalWorkerOptions.workerSrc = workerUrl;

export async function openPdf(src: string, container: HTMLDivElement, signal: AbortSignal, onFailure: () => void) {
    const assets = new URL("pdfjs/", document.baseURI).href;
    const task = getDocument({
        url: src,
        cMapUrl: assets + "cmaps/",
        standardFontDataUrl: assets + "standard_fonts/",
        wasmUrl: assets + "wasm/",
        iccUrl: assets + "iccs/",
    });
    signal.addEventListener("abort", () => void task.destroy(), { once: true });
    const pdf = await task.promise;
    signal.throwIfAborted();

    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
    // PDF.js defaults to scrollIntoView, which also scrolls the surrounding Post page.
    class EmbeddedFindController extends PDFFindController {
        override scrollMatchIntoView({ element }: { element: HTMLElement }) {
            if (!this._scrollMatches || !element) return;
            this._scrollMatches = false;
            const match = element.getBoundingClientRect();
            const bounds = container.getBoundingClientRect();
            container.scrollBy({
                top: match.top - bounds.top - (container.clientHeight - match.height) / 2,
                left: match.left - bounds.left - (container.clientWidth - match.width) / 2,
            });
        }
    }

    const options = {
        container,
        eventBus,
        linkService,
        findController: new EmbeddedFindController({ eventBus, linkService }),
        imageResourcesPath: assets + "web/images/",
        annotationEditorMode: AnnotationEditorType.DISABLE,
        abortSignal: signal,
    };
    const viewer = new PDFViewer(options);
    linkService.setViewer(viewer);
    linkService.setDocument(pdf);
    signal.addEventListener("abort", () => viewer.setDocument(null), { once: true });
    eventBus.on(
        "pagerendered",
        ({ error }: { error?: unknown }) => {
            if (error) onFailure();
        },
        { signal }
    );

    // Initialization errors reject pagesPromise and can leave firstPagePromise pending.
    // Start the toolbar on pagesinit without waiting for every page to load.
    const initialized = new Promise<void>((resolve) => {
        eventBus.on(
            "pagesinit",
            () => {
                viewer.currentScaleValue = "auto";
                resolve();
            },
            { once: true, signal }
        );
    });
    viewer.setDocument(pdf);
    await Promise.race([initialized, viewer.pagesPromise]);
    signal.throwIfAborted();

    const resize = new ResizeObserver(() => {
        const scale = viewer.currentScaleValue;
        if (scale === "auto" || scale === "page-fit") viewer.currentScaleValue = scale;
        viewer.update();
    });
    resize.observe(container);
    signal.addEventListener("abort", () => resize.disconnect(), { once: true });
    return viewer;
}
