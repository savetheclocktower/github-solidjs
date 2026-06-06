import EnableableOperation from '../models/enableable-operation';
interface CheckoutButtonProps {
    checkoutOperation: EnableableOperation;
    classNamePrefix: string;
    class?: string;
}
export default function CheckoutButton(props: CheckoutButtonProps): import("solid-js").JSX.Element;
export {};
