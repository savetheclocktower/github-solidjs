import { Config } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
interface PatchPreviewViewProps {
    multiFilePatch: MultiFilePatch;
    fileName: string;
    diffRow: number;
    maxRowCount: number;
    config: Config;
}
export default function PatchPreviewView(props: PatchPreviewViewProps): import("solid-js").JSX.Element;
export {};
