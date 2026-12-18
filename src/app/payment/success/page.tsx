import { PaymentResult } from "@/components/shared/payment-result";

export default function PaymentSuccessPage() {
  return (
    <PaymentResult
      title="Payment returned"
      description="We are confirming your transaction with the payment gateway. Your order status will update here shortly."
      tone="success"
    />
  );
}
