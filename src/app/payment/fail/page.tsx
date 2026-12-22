import { redirect } from "next/navigation";

/** Stripe has no separate fail callback; failed/cancelled Checkout returns here. */
export default function PaymentFailPage() {
  redirect("/payment/cancel");
}
