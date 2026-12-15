import Link from "next/link";
import { Container } from "@/components/layout/container";

export default function WorkshopNotFound() {
  return (
    <Container className="py-20">
      <p className="public-eyebrow text-link">[ 404 / WORKSHOP ]</p>
      <h1 className="public-display my-6 text-display-lg">Workshop not found</h1>
      <p className="mb-8 text-body-lg text-muted-foreground">
        This link may be incorrect or the listing may no longer be available.
      </p>
      <Link className="public-action" href="/workshops">Explore workshops</Link>
    </Container>
  );
}
