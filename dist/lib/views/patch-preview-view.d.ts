import MultiFilePatch from '../models/patch/multi-file-patch';
interface PatchPreviewViewProps {
    multiFilePatch: MultiFilePatch;
    fileName: string;
    diffRow: number;
    maxRowCount: number;
}
export default function PatchPreviewView(props: PatchPreviewViewProps): import("solid-js").JSX.Element;
export {};
