import { JSX } from 'solid-js/jsx-runtime';
interface GithubLoginViewProps {
    children?: JSX.Element;
    onLogin?(token: string): unknown;
    tokenStatus?: symbol;
}
export default function GithubLoginView(rawProps: GithubLoginViewProps): JSX.Element;
export {};
