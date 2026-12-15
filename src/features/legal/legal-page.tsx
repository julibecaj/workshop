import Link from "next/link";
import { Container } from "@/components/layout/container";
import "./legal.css";

type LegalSection = {
  id: string;
  title: string;
  shortTitle?: string;
  text: string;
};

type LegalPageProps = {
  category: "Privacy" | "Terms";
  title: string;
  sections: LegalSection[];
};

export function LegalPage({ category, title, sections }: LegalPageProps) {
  return (
    <Container className="legal-page">
      <p className="text-[0.8125rem] font-bold text-muted-foreground uppercase">Legal / {category}</p>
      <h1>{title}</h1>
      <p className="text-body-lg text-muted-foreground">Temporary draft · Wording requires review before publication.</p>

      <div className="legal-content">
        <nav aria-label="On this page">
          <p className="mb-4 text-body-lg font-bold">On this page</p>
          <ul>
            {sections.map(({ id, title, shortTitle }) => (
              <li key={id}><a href={`#${id}`}>{shortTitle ?? title}</a></li>
            ))}
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
        <div>
          {sections.map(({ id, title, text }) => (
            <section key={id}>
              <h2 id={id} tabIndex={-1}>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <section>
            <h2 id="contact" tabIndex={-1}>Contact</h2>
            <p>
              The <Link href="/contact" className="text-link underline underline-offset-4">WORKSHOP contact form</Link>{" "}
              is a preview. It cannot deliver messages or requests. Please use sample details only.
            </p>
          </section>
        </div>
      </div>
    </Container>
  );
}
