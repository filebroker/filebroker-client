import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { filesize } from "filesize";
import type { S3Object, S3ObjectMetadata } from "../../Model";
import { getFileType } from "./fileType";
import "./FilePreviewFallback.css";

export function FilePreviewFallback({ file, metadata }: { file: S3Object; metadata: S3ObjectMetadata }) {
    const name = file.filename?.trim() || metadata.title?.trim();
    const { format, icon } = getFileType(file, metadata);

    return (
        <div className="file-preview-fallback">
            <FontAwesomeIcon icon={icon} className="file-preview-icon" />
            <strong dir="auto">{name || format}</strong>
            <div>
                {name && <>{format} · </>}
                {filesize(file.size_bytes, { base: 2 })}
            </div>
            <small>No preview available</small>
        </div>
    );
}
