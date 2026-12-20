import type { Metadata } from "next";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description: "KrishiHaat connects Bangladesh growers with buyers before the harvest is picked.",
};

export default function AboutPage() {
  return (
    <Container className="space-y-8 py-12">
      <PageHeader
        eyebrow="About KrishiHaat"
        title="A fairer route from field to family"
        description="We help verified grower groups publish upcoming harvests so buyers can reserve produce before it is picked — with transparent pricing and direct, dependable pre-orders."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Rooted locally", text: "Built around Bangladesh's 64 districts and their growing seasons." },
          { title: "Verified growers", text: "Operator accounts are reviewed by an admin before they publish batches." },
          { title: "Transparent orders", text: "Prices, quantities and delivery charges are calculated by the server." },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="space-y-2 pt-6">
              <CardTitle className="type-h3">{item.title}</CardTitle>
              <p className="type-body text-muted-foreground">{item.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </Container>
  );
}
