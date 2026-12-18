import { PaymentResult } from "@/components/shared/payment-result";

export default function PaymentFailPage() {
  return (
    <PaymentResult
      title="Payment failed"
      description="The gateway could not complete this payment. No stock was deducted; you can try again from your order."
      tone="danger"
    />
  );
}
