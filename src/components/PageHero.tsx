import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/i18n/routing";
import "./inner-pages.css";

type Props = {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: { src: string; alt?: string; position?: string };
  back?: { href: string; label: string };
  children?: ReactNode;
};

export function PageHero({ eyebrow, title, intro, image, back, children }: Props) {
  return (
    <section className="field-hero">
      {image && (
        <Image
          src={image.src}
          alt={image.alt ?? ""}
          fill
          preload
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: image.position ?? "50% 47%" }}
        />
      )}
      <div className="field-wrap">
        {back && <Link className="field-back" href={back.href}><span aria-hidden="true">←</span> {back.label}</Link>}
        <p className="field-kicker">{eyebrow}</p>
        <h1>{title}</h1>
        {intro && <p className="field-lead">{intro}</p>}
        {children && <div className="field-actions">{children}</div>}
      </div>
    </section>
  );
}
