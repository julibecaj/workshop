"use client";

import Link from "next/link";
import { categories } from "@/features/discovery/workshops";
import { useSaved } from "@/features/discovery/saved-preview";
import { Avatar } from "./avatar";
import { MemberHeading } from "./member-heading";
import { useMember } from "./member-preview";
import { SavedCards } from "./saved";

export function Profile() {
  const { profile } = useMember();
  const { slugs } = useSaved();
  const { name, location, interests } = profile;
  return (
    <>
      <MemberHeading title={`Hello, ${name.split(/\s+/)[0]}.`}
        intro="Your next chapter starts with a little curiosity." mobileIntro="A little space for your next idea." />
      <div className="member-overview">
        <section className="member-identity">
          <Avatar profile={profile} />
          <h2>{name}</h2>
          <p>{location ? location + ", Albania" : "No location set"}</p>
          <p>Private profile · Sample member</p>
          <div className="member-counts">
            <Link href="/saved"><span>{String(slugs.length).padStart(2, "0")}</span>Saved workshops</Link>
            <Link href="/settings#interests"><span>{String(interests.length).padStart(2, "0")}</span>Interests</Link>
          </div>
          <Link href="/settings" className="member-edit">Edit profile</Link>
        </section>
        <div className="member-recent">
          <h2 className="public-display">Your interests</h2>
          <div className="member-tags">
            {interests.map(id => <span key={id} className={categories[id].color}>{categories[id].label}</span>)}
            {!interests.length && <Link href="/settings#interests" className="public-text-link">Choose interests</Link>}
          </div>
          <h2 className="public-display">Ready when you are.</h2>
          {slugs.length ? (
            <>
              <SavedCards slugs={slugs.slice(0, 2)} />
              <Link href="/saved" className="public-text-link mt-6 text-lg md:hidden">See all saved workshops</Link>
            </>
          ) : <Link href="/workshops" className="public-text-link">Find your first workshop</Link>}
        </div>
      </div>
      <section className="member-discover">
        <div>
          <h2 className="public-display">Keep discovering.</h2>
          <p>New interests start with a first step.</p>
        </div>
        <Link href="/workshops" className="public-action">Explore workshops</Link>
      </section>
    </>
  );
}
