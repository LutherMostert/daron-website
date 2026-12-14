import Image from "next/image";
import { Link } from "@/i18n/routing";
import { getRigContent } from "@/lib/rig-content";
import styles from "./RigCampaign.module.css";

// Three names, project duration and concurrent period confirmed by Luther on
// 8 September 2026. See also src/lib/rig-content.ts. No individual start dates.
// Only Mira is identified by the name on the hull. The photo is a rig portrait.
export const rigNames = ["Deepsea Mira", "Deepsea Bollsta", "Deepsea Hercules"];
export const rigPath = "/track-record/rig-supply-namibia";
export const rigImage = "/images/site/operations/deepsea-mira.jpg";

const content = {
  en: {
    eyebrow: "Offshore supply · Namibia",
    title: "Supplying three rigs in Namibia",
    body: "Daron Namibia supplied Deepsea Mira, Deepsea Bollsta and Deepsea Hercules over two years. For more than eight months, we supplied all three at the same time.",
    alt: "Deepsea Mira seen from the water, with the rig’s name visible on its hull",
    link: "Read the three-rig case study",
    labels: ["rigs supplied", "years in total", "months supplying all three"],
  },
  fr: {
    eyebrow: "Approvisionnement offshore · Namibie",
    title: "Ravitailler trois plateformes en Namibie",
    body: "Sur un projet de deux ans, Daron Namibia a ravitaillé Deepsea Mira, Deepsea Bollsta et Deepsea Hercules. Pendant plus de huit mois, nous avons approvisionné les trois en même temps.",
    alt: "Deepsea Mira vue depuis la mer, son nom visible sur la coque",
    link: "Lire l’étude de cas des trois plateformes",
    labels: ["plateformes ravitaillées", "ans au total", "mois d’approvisionnement simultané"],
  },
  pt: {
    eyebrow: "Abastecimento offshore · Namíbia",
    title: "Abastecimento de três plataformas na Namíbia",
    body: "Num projeto de dois anos, a Daron Namibia abasteceu a Deepsea Mira, a Deepsea Bollsta e a Deepsea Hercules. Durante mais de oito meses, abastecemos as três em simultâneo.",
    alt: "Deepsea Mira vista do mar, com o nome visível no casco",
    link: "Ler o estudo de caso das três plataformas",
    labels: ["plataformas abastecidas", "anos no total", "meses de abastecimento simultâneo"],
  },
};

export function getCampaign(locale: string) {
  return content[locale === "fr" || locale === "pt" ? locale : "en"];
}

export function CampaignStats({ locale }: { locale: string }) {
  const { labels } = getCampaign(locale);
  return (
    <dl className={styles.numbers}>
      {["3", "2", "8+"].map((value, i) => (
        <div key={value}><dt>{labels[i]}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function RigCampaign({ locale }: { locale: string }) {
  const t = getCampaign(locale);
  return (
    <section className="field-section field-tint" id="offshore-campaign" aria-labelledby="rig-campaign-title">
      <div className="field-wrap field-split is-centred">
        <figure className={styles.portrait}>
          <Image src={rigImage} alt={t.alt} fill sizes="(max-width: 760px) 88vw, 42vw" />
          <figcaption>Deepsea Mira</figcaption>
        </figure>
        <div>
          <p className="field-kicker">{t.eyebrow}</p>
          <h2 id="rig-campaign-title">{t.title}</h2>
          <p>{t.body}</p>
          <div className="field-links">
            <Link className="field-link" href={rigPath}>{t.link} <span aria-hidden="true">→</span></Link>
            <Link className="field-link" href="/rig-mobilisation">{getRigContent(locale).heroCta} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
