import { CropsInSeason } from "@/components/marketing/crops-in-season";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { OpenHarvests } from "@/components/marketing/open-harvests";
import {
  FinalCta,
  Freshness,
  Testimonials,
  TrustedFarmers,
  WhyChoose,
} from "@/components/marketing/value-sections";
import { Container } from "@/components/shared/container";
import { RetryError } from "@/components/shared/retry-error";
import { getActiveCrops, getOpenBatches } from "@/services/batches";
import type { Batch, Crop } from "@/types/api";


export default async function HomePage() {
  let batches: Batch[] = [];
  let crops: Crop[] = [];
  let failed = false;

  try {
    const [batchPage, cropList] = await Promise.all([
      getOpenBatches({ limit: 6, sort: "latest", inStock: true }),
      getActiveCrops(),
    ]);
    batches = batchPage.batches;
    crops = cropList;
  } catch {
    failed = true;
  }

  return (
    <>
      <Hero />
      {failed ? (
        <Container className="py-12">
          <RetryError />
        </Container>
      ) : (
        <OpenHarvests batches={batches} />
      )}
      <HowItWorks />
      {failed ? null : <CropsInSeason crops={crops} />}
      <WhyChoose />
      <TrustedFarmers />
      <Freshness />
      <Testimonials />
      <FinalCta />
    </>
  );
}
