import { PaymentSuccessPanel } from "@/components/payment/payment-status";
import { Container } from "@/components/shared/container";

export const metadata = { title: "Payment confirmation" };

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const orderId = raw && /^[0-9a-fA-F]{24}$/.test(raw) ? raw : null;

  return (
    <Container className="py-16 sm:py-24">
      <PaymentSuccessPanel orderId={orderId} />
    </Container>
  );
}
