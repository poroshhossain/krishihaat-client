import { PaymentResult } from "@/components/shared/payment-result";

export default function PaymentCancelPage() {
  return (
    <PaymentResult
      title="Payment cancelled"
      description="You cancelled the checkout. Your order is still pending and no stock was deducted."
      tone="warning"
    />
  );
}
