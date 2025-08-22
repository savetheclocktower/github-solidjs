import { CheckConclusion, CheckStatusName } from '../models/build-status';
export type CheckRun = {
    name: string;
    summary: string;
    status: CheckStatusName;
    conclusion?: CheckConclusion;
    title?: string;
    detailsUrl?: string;
    permalink?: string;
};
interface BareCheckRunViewProps {
    checkRun: CheckRun;
    switchToIssueish(): unknown;
}
declare function BareCheckRunView(props: BareCheckRunViewProps): import("solid-js").JSX.Element;
export default BareCheckRunView;
