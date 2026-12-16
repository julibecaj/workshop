type HeadingProps = { title: string; intro?: string; mobileIntro?: string };

export function MemberHeading({ title, intro, mobileIntro }: HeadingProps) {
  return (
    <header className="member-heading">
      <h1 className="public-display">{title}</h1>
      {intro && <p>
        <span className="md:hidden">{mobileIntro ?? intro}</span>
        <span className="hidden md:inline">{intro}</span>
      </p>}
    </header>
  );
}
