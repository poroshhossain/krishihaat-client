import type { Metadata } from "next";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/dashboard-access";

export const metadata: Metadata = {
  title: "AI Assistant",
  description: "Ask KrishiHaat's harvest assistant about crops and pre-orders.",
};

export default async function AiAssistantPage() {
  await requireRole(["user", "operator", "admin"]);

  return (
    <Container className="space-y-6 py-12">
      <PageHeader
        eyebrow="Harvest intelligence"
        title="AI Assistant"
        description="The assistant is powered by the Express API endpoint POST /api/ai/harvest-assistant."
      />
      <EmptyState
        title="The assistant chat is coming next"
        description="Once connected, you can ask about harvest timing, crop suitability and order guidance here."
      />
    </Container>
  );
}
