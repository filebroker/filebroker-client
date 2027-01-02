import {
    faFileCode,
    faFileCsv,
    faFileExcel,
    faFileLines,
    faFilePdf,
    faFilePowerpoint,
    faFileWord,
    faFileZipper,
    faSquareBinary,
} from "@fortawesome/free-solid-svg-icons";
import type { S3Object, S3ObjectMetadata } from "../../Model";

const formatsByMimeType = new Map([
    ["text/csv", "CSV"],
    ["application/msword", "DOC"],
    ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "DOCX"],
    ["application/vnd.ms-excel", "XLS"],
    ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "XLSX"],
    ["application/vnd.ms-powerpoint", "PPT"],
    ["application/vnd.openxmlformats-officedocument.presentationml.presentation", "PPTX"],
    ["application/zip", "ZIP"],
    ["application/x-7z-compressed", "7Z"],
    ["application/vnd.rar", "RAR"],
    ["application/x-rar-compressed", "RAR"],
    ["application/x-tar", "TAR"],
    ["application/gzip", "GZIP"],
    ["application/x-bzip2", "BZ2"],
    ["application/x-xz", "XZ"],
    ["application/json", "JSON"],
    ["application/xml", "XML"],
    ["text/html", "HTML"],
    ["text/css", "CSS"],
    ["text/javascript", "JavaScript"],
    ["application/javascript", "JavaScript"],
    ["text/markdown", "Markdown"],
    ["application/rtf", "RTF"],
]);

function fileIcon(format: string, mimeType: string) {
    const type = format.toLowerCase();
    if (type === "pdf") return faFilePdf;
    if (type === "csv") return faFileCsv;
    if (["doc", "docx"].includes(type)) return faFileWord;
    if (["xls", "xlsx"].includes(type)) return faFileExcel;
    if (["ppt", "pptx"].includes(type)) return faFilePowerpoint;
    if (["zip", "7z", "rar", "tar", "gz", "gzip", "bz2", "xz"].includes(type)) return faFileZipper;
    if (["json", "xml", "html", "css", "js", "javascript", "ts", "py", "rs", "java", "yaml", "yml"].includes(type)) {
        return faFileCode;
    }
    if (mimeType.startsWith("text/") || ["txt", "md", "markdown", "rtf"].includes(type)) return faFileLines;
    return faSquareBinary;
}

export function getFileType(file: S3Object, metadata?: S3ObjectMetadata | null) {
    const uploadedType = file.mime_type.split(";")[0].trim().toLowerCase();
    const mimeType = metadata?.mime_type?.split(";")[0].trim().toLowerCase() || uploadedType;
    const detectedType = metadata?.file_type?.trim();
    if (uploadedType === "application/pdf" || mimeType === "application/pdf" || detectedType?.toLowerCase() === "pdf") {
        return { format: "PDF", icon: faFilePdf };
    }

    const extension = metadata?.file_type_extension || file.filename?.match(/^.+\.([^.\s]+)$/)?.[1];
    const fallback = mimeType === "text/plain" ? "Plain text" : mimeType;
    const format =
        detectedType
        || formatsByMimeType.get(mimeType)
        || extension?.toUpperCase()
        || (fallback && fallback !== "application/octet-stream" ? fallback : "Binary file");

    return { format, icon: fileIcon(format, mimeType) };
}
