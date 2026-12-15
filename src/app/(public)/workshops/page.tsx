import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { DiscoveryControls } from "@/features/discovery/discovery-controls";
import { discoveryHref, pageSize, readDiscoverySearch, searchWorkshops } from "@/features/discovery/discovery-search";
import { WorkshopCard } from "@/features/discovery/workshop-card";
import { workshops } from "@/features/discovery/workshops";

export const metadata: Metadata = { title: "Explore workshops" };

export default async function WorkshopsPage({ searchParams }: PageProps<"/workshops">) {
  const search = readDiscoverySearch(await searchParams);
  const results = searchWorkshops(workshops, search);
  const visible = results.slice(0, search.limit);

  return (
    <>
      <section className="explore-intro">
        <Container className="explore-intro-inner">
          <div>
            <p className="public-eyebrow">[ Your next chapter ]</p>
            <h1 className="public-display text-display-xl">Find your <span>thing.</span></h1>
            <p className="hidden lg:block">A new skill. A different perspective. A room full of possibilities.</p>
          </div>
          <Image className="explore-intro-mark" src="/brand/explore-mark.svg" alt="" width={240} height={144} />
        </Container>
      </section>
      <Container className="explore-content">
        <DiscoveryControls search={search} count={results.length} />
        <section aria-labelledby="workshop-results">
          <h2 id="workshop-results" className="sr-only">Workshop results</h2>
          {visible.length ? (
            <div className="workshop-grid">
              {visible.map((workshop) => <WorkshopCard key={workshop.slug} workshop={workshop} />)}
            </div>
          ) : (
            <div className="explore-empty">
              <h3 className="text-heading-2 font-bold">No workshops found</h3>
              <p className="text-muted-foreground">Try a different search or clear your filters.</p>
              <Link href="/workshops" className="public-action">Clear filters</Link>
            </div>
          )}
          <div className="explore-results-footer">
            <p className="text-caption text-muted-foreground">Illustrative listings. Saves are preview-only.</p>
            {visible.length < results.length && (
              <Link href={discoveryHref({ ...search, limit: search.limit + pageSize })} scroll={false} className="public-field text-link">
                Load more
              </Link>
            )}
          </div>
        </section>
      </Container>
    </>
  );
}
