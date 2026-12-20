import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";

export default function BatchNotFound() {
  return (
    <section className="py-20">
      <Container>
        <EmptyState
          title="This harvest isn't available"
          description="It may have been sold out, removed, or the link may be incorrect."
        >
          <Button asChild>
            <Link href="/batches">Browse open harvests</Link>
          </Button>
        </EmptyState>
      </Container>
    </section>
  );
}
