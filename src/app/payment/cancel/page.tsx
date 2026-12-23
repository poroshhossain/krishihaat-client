import { PaymentCancelPanel } from "@/components/payment/payment-status";
import { Container } from "@/components/shared/container";

export const metadata = { title: "Checkout cancelled" };

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const orderId = raw && /^[0-9a-fA-F]{24}$/.test(raw) ? raw : null;

  return (
    <Container className="py-16 sm:py-24">
      <PaymentCancelPanel orderId={orderId} />
    </Container>
  );
}
