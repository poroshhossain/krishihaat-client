"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, Clock3 } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT, formatDate } from "@/lib/format";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import { dashboardApi } from "@/services/dashboard";
import type { CheckoutSession, PaymentVerification } from "@/types/api";

function StatusCard({
  icon,
  title,
  description,
  tone = "default",
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  tone?: "default" | "success" | "warning";
  children?: ReactNode;
}) {
  const tones = {
    default: "bg-primary/10 text-primary",
    success: "bg-success/12 text-success",
    warning: "bg-warning/12 text-warning",
  };
  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardContent className="space-y-5 pt-8 text-center">
        <span className={`mx-auto flex size-14 items-center justify-center rounded-full ${tones[tone]}`}>
          {icon}
        </span>
        <div className="space-y-2">
          <h1 className="type-h2">{title}</h1>
          <p className="type-body text-muted-foreground">{description}</p>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function PaymentSuccessPanel({ orderId }: { orderId: string | null }) {
  const { data, loading, error, refresh } = useDashboardData(
    async () => {
      if (!orderId) throw new Error("Missing order reference");
      return dashboardApi.verifyPayment(orderId);
    },
    [orderId],
  );
  const [retrying, setRetrying] = useState(false);

  const retry = async () => {
    if (!orderId || retrying) return;
    setRetrying(true);
    try {
      const token = await getBackendToken();
      const session = await apiRequest<CheckoutSession>("/payments/checkout-session", {
        method: "POST",
        token: token ?? undefined,
        body: { orderId },
      });
      window.location.assign(session.checkoutUrl);
    } catch (cause) {
      toast.error(cause instanceof ApiRequestError ? cause.message : "Could not restart checkout");
      setRetrying(false);
    }
  };

  if (!orderId) {
    return (
      <StatusCard
        icon={<AlertTriangle className="size-6" aria-hidden="true" />}
        title="No order reference"
        description="Return to your orders and choose an unpaid order to continue."
      >
        <Button asChild><Link href="/dashboard/user/orders">My Orders</Link></Button>
      </StatusCard>
    );
  }

  if (loading) {
    return (
      <StatusCard
        icon={<Clock3 className="size-6" aria-hidden="true" />}
        title="Confirming your payment"
        description="We are checking the payment status with the server. Please wait a moment."
      >
        <Button variant="outline" onClick={refresh}>Refresh status</Button>
      </StatusCard>
    );
  }

  if (error || !data) {
    return (
      <StatusCard
        icon={<AlertTriangle className="size-6" aria-hidden="true" />}
        title="Could not confirm payment"
        description={error ?? "Please try again shortly."}
      >
        <Button variant="outline" onClick={refresh}>Try again</Button>
      </StatusCard>
    );
  }

  if (data.paymentStatus !== "paid") {
    return (
      <StatusCard
        icon={<Clock3 className="size-6" aria-hidden="true" />}
        title="Payment still processing"
        description="Stripe has not confirmed this payment yet. You can safely refresh in a moment."
      >
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={refresh}>Refresh status</Button>
          <Button onClick={() => void retry()} loading={retrying}>Retry checkout</Button>
        </div>
      </StatusCard>
    );
  }

  return (
    <StatusCard
      icon={<CheckCircle2 className="size-7" aria-hidden="true" />}
      title="Payment confirmed"
      tone="success"
      description="Your harvest is reserved. Thank you for ordering with KrishiHaat."
    >
      <PaymentFacts payment={data} />
      <Button asChild>
        <Link href="/dashboard/user/orders">
          View My Orders
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </StatusCard>
  );
}

export function PaymentCancelPanel({ orderId }: { orderId: string | null }) {
  const [retrying, setRetrying] = useState(false);
  const { data, loading } = useDashboardData(
    async () => (orderId ? dashboardApi.verifyPayment(orderId) : null),
    [orderId],
  );

  const retry = async () => {
    if (!orderId || retrying) return;
    setRetrying(true);
    try {
      const token = await getBackendToken();
      const session = await apiRequest<CheckoutSession>("/payments/checkout-session", {
        method: "POST",
        token: token ?? undefined,
        body: { orderId },
      });
      window.location.assign(session.checkoutUrl);
    } catch (cause) {
      toast.error(cause instanceof ApiRequestError ? cause.message : "Could not restart checkout");
      setRetrying(false);
    }
  };

  return (
    <StatusCard
      icon={<Clock3 className="size-6" aria-hidden="true" />}
      title="Checkout cancelled"
      tone="warning"
      description="Leaving the Stripe page does not mean a payment failed. Your order has not been charged and no stock was deducted."
    >
      {orderId && !loading && data ? <PaymentFacts payment={data} compact /> : null}
      <div className="flex flex-wrap justify-center gap-2">
        {orderId && data?.paymentStatus !== "paid" ? (
          <Button onClick={() => void retry()} loading={retrying}>Try payment again</Button>
        ) : null}
        <Button asChild variant="outline">
          <Link href={data?.batchId ? `/batches/${data.batchId}` : "/batches"}>Return to harvest</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard/user/orders">My Orders</Link>
        </Button>
      </div>
    </StatusCard>
  );
}

function PaymentFacts({ payment, compact = false }: { payment: PaymentVerification; compact?: boolean }) {
  return (
    <div className="mx-auto grid w-full max-w-lg gap-2 text-left text-sm sm:grid-cols-2">
      <Fact label="Harvest" value={payment.batchTitle} />
      <Fact label="Crop" value={payment.cropName} />
      <Fact label="Quantity" value={`${payment.quantityKg} kg`} />
      <Fact label="Total" value={`${formatBDT(payment.totalAmount)} ${payment.currency.toUpperCase()}`} />
      {compact ? null : <Fact label="Transaction" value={payment.tranId} />}
      {payment.paidAt ? <Fact label="Paid at" value={formatDate(payment.paidAt)} /> : null}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="type-caption text-muted-foreground">{label}</p>
      <p className="truncate font-medium">{value}</p>
    </div>
  );
}
