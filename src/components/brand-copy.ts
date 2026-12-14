import type { Brand } from "@/lib/site";
import { localizeKatradisBrand } from "@/lib/katradis-localized";

// Preserve manufacturer product names, document titles and catalogue references.
type Profile = {
  title: string;
  sectors: string[];
  intro: string[];
  ranges: [string, string][];
};
const fr: Record<string, Profile> = {
  hempel: {
    title: "Revêtements marins, anticorrosion et protection incendie",
    sectors: ["Marine", "Pétrole et gaz", "Énergie et infrastructures", "Mines"],
    intro: [
      "Depuis Walvis Bay, Daron Namibia fournit des revêtements Hempel pour les coques, les constructions neuves et les travaux en cale sèche.",
      "Indiquez le support, l’exposition, la surface et le système de peinture existant pour préciser les besoins en primaire, finition et antifouling.",
    ],
    ranges: [
      ["Antifoulings autopolissants", "Les gammes Globic, Sonic, Dynamic et Oceanic+ comprennent des revêtements pour coques de navires."],
      ["Protection contre les salissures", "Hempaguard, Hempasil et Silic One font partie des solutions de contrôle des salissures."],
      ["Protection anticorrosion", "Avantguard, Quattro XO et Galvosil pour structures métalliques, installations offshore et infrastructures."],
      ["Protection passive contre l’incendie", "Revêtements intumescents Hempafire et Hempacore pour structures en acier."],
      ["Citernes et ballasts", "Revêtements intérieurs Hempaline pour cales, ballasts et cuves de procédé."],
    ],
  },
  orlichem: {
    title: "Produits chimiques pour la marine et l’industrie",
    sectors: ["Marine", "Industrie", "Cuisine", "Blanchisserie", "Agroalimentaire", "Hôtellerie"],
    intro: ["Daron Namibia fournit des produits Orlichem pour le nettoyage et le traitement des installations à bord et à terre.", "Précisez le type de surface ou d’installation et les références requises pour votre opération."],
    ranges: [
      ["Entretien à bord", "Nettoyage de la salle des machines et traitement des chaudières, des évaporateurs et des circuits d’eau."],
      ["Dégraissage industriel", "Dégraissants à base d’eau ou de solvants, dont Wipe Out, CSM, Degrasol et Eco-Solve."],
      ["Nettoyage en place et métaux", "Acid CIP et Alkaline CIP LF pour circuits fermés, ainsi que des produits de traitement des métaux."],
      ["Cuisine et blanchisserie", "Nettoyants pour cuisine et vaisselle, lessives Atom Wash, AquaTerge Ultra et Atom Soft."],
      ["Locaux et hygiène des mains", "Produits pour sols, entretien courant et hygiène dans les espaces de vie et les établissements hôteliers."],
    ],
  },
  honeywell: {
    title: "Détection de gaz portable et fixe",
    sectors: ["Pétrole et gaz", "Marine et offshore", "Raffinage", "Mines et industrie"],
    intro: ["À Walvis Bay, Daron Namibia traite les demandes de détecteurs Honeywell pour les navires et les sites industriels.", "Indiquez le modèle, les gaz à mesurer, la configuration des capteurs et les documents nécessaires."],
    ranges: [
      ["BW Solo", "Détecteurs monogaz avec capteurs interchangeables selon le modèle."],
      ["BW Clip", "Détecteurs monogaz pour différentes applications industrielles."],
      ["BW Ultra et BW Flex", "Détecteurs multigaz portables pour la marine et l’industrie."],
      ["BW RigRat", "Surveillance de zone sans fil avec plusieurs configurations de capteurs."],
      ["Détection fixe", "Transmetteurs Sensepoint XCD et XNX et gammes Searchpoint Optima Plus et Searchline Excel."],
      ["Étalonnage et entretien", "Demandes d’entretien, d’essais fonctionnels et de gestion du parc avec IntelliDoX."],
    ],
  },
  "blackline-safety": {
    title: "Détection de gaz connectée et suivi du travail isolé",
    sectors: ["Travail isolé", "Détection connectée", "Pétrole et gaz", "Mines et industrie"],
    intro: ["Daron Namibia propose les équipements Blackline Safety pour la détection de gaz et la surveillance des travailleurs isolés.", "Indiquez le nombre d’utilisateurs, les conditions de connectivité et les besoins de suivi du site."],
    ranges: [
      ["G6", "Détecteur monogaz connecté avec géolocalisation et alerte SOS."],
      ["G7", "Détecteur multigaz individuel avec cartouches interchangeables."],
      ["G7c", "Appareil connecté au réseau mobile avec communication vocale."],
      ["G8", "Détection de gaz, communication et suivi du travail isolé."],
      ["EXO 8", "Moniteur de zone portable avec options de connectivité mobile ou satellite."],
      ["Blackline Live", "Portail de suivi des appareils et des alertes."],
      ["Blackline Analytics", "Analyse des relevés, des essais fonctionnels et des étalonnages."],
    ],
  },
  hammelmann: {
    title: "Pompes haute pression et systèmes à jet d’eau",
    sectors: ["Nettoyage industriel", "Pétrochimie", "Préparation de surface"],
    intro: ["Daron Namibia fournit des pompes et des systèmes Hammelmann pour le nettoyage industriel et la préparation de surface.", "Précisez l’équipement concerné, le type de surface et la période prévue pour les travaux."],
    ranges: [
      ["Nettoyage industriel", "Systèmes destinés aux faisceaux tubulaires, échangeurs, réservoirs et équipements de procédé."],
      ["Pétrole et gaz", "Pompes à pistons plongeurs pour les opérations de maintenance et les arrêts techniques."],
      ["Navires et quais", "Systèmes Dockboy pour les quais et Spiderjet pour les coques."],
      ["Préparation et découpe", "Équipements à jet d’eau pour préparer les surfaces avant revêtement et pour la découpe."],
    ],
  },
  "industrial-scientific": {
    title: "Détecteurs de gaz portables et stations d’accueil",
    sectors: ["Pétrole et gaz", "Pétrochimie", "Mines et métallurgie", "Espaces confinés"],
    intro: ["Daron Namibia traite les demandes de détecteurs Industrial Scientific et de stations DSX.", "Précisez le modèle, les gaz concernés, le nombre d’appareils et les besoins en documentation."],
    ranges: [
      ["Ventis Pro5", "Moniteur portable pour cinq gaz avec partage des alertes."],
      ["Ventis MX4", "Détecteur compact pour quatre gaz."],
      ["MX6 iBrid", "Moniteur pour six gaz avec options de prélèvement à distance."],
      ["Tango TX2", "Détecteur pour deux gaz avec capteurs DualSense®."],
      ["DSX", "Stations d’accueil pour les essais fonctionnels, l’étalonnage et le suivi des appareils."],
    ],
  },
};

const pt: Record<string, Profile> = {
  hempel: {
    title: "Revestimentos marítimos, anticorrosivos e de proteção contra incêndios",
    sectors: ["Marinha", "Petróleo e gás", "Energia e infraestruturas", "Mineração"],
    intro: ["A partir de Walvis Bay, a Daron Namibia fornece revestimentos Hempel para cascos, novas construções e trabalhos em doca seca.", "Indique o substrato, a exposição, a área e o sistema existente para definir as necessidades de primário, acabamento e antivegetativo."],
    ranges: [
      ["Antivegetativos autopolimentantes", "As gamas Globic, Sonic, Dynamic e Oceanic+ incluem revestimentos para cascos de navios."],
      ["Controlo de incrustações", "Hempaguard, Hempasil e Silic One integram as soluções de controlo de incrustações."],
      ["Proteção anticorrosiva", "Avantguard, Quattro XO e Galvosil para estruturas de aço, instalações offshore e infraestruturas."],
      ["Proteção passiva contra incêndios", "Revestimentos intumescentes Hempafire e Hempacore para estruturas de aço."],
      ["Tanques e lastro", "Revestimentos interiores Hempaline para porões, tanques de lastro e reservatórios industriais."],
    ],
  },
  orlichem: {
    title: "Produtos químicos para o setor marítimo e industrial",
    sectors: ["Marinha mercante", "Indústria", "Cozinha", "Lavandaria", "Indústria alimentar", "Hotelaria"],
    intro: ["A Daron Namibia fornece produtos Orlichem para limpeza e tratamento a bordo e em instalações terrestres.", "Indique o tipo de superfície ou instalação e as referências necessárias para o trabalho."],
    ranges: [
      ["Manutenção a bordo", "Limpeza da casa das máquinas e tratamento de caldeiras, evaporadores e circuitos de água."],
      ["Desengordurantes industriais", "Produtos à base de água ou solventes, incluindo Wipe Out, CSM, Degrasol e Eco-Solve."],
      ["Limpeza em circuito fechado e metais", "Acid CIP e Alkaline CIP LF para limpeza em circulação e produtos para tratamento de metais."],
      ["Cozinha e lavandaria", "Produtos para cozinha e loiça, bem como Atom Wash, AquaTerge Ultra e Atom Soft para lavandaria."],
      ["Limpeza e higiene das mãos", "Produtos para pavimentos, limpeza geral e higiene em alojamentos e hotéis."],
    ],
  },
  honeywell: {
    title: "Deteção de gases portátil e fixa",
    sectors: ["Petróleo e gás", "Marítimo e offshore", "Refinação", "Mineração e indústria"],
    intro: ["Em Walvis Bay, a Daron Namibia recebe pedidos de detetores Honeywell para navios e instalações industriais.", "Indique o modelo, os gases a medir, a configuração dos sensores e a documentação necessária."],
    ranges: [
      ["BW Solo", "Detetores de um gás com sensores substituíveis consoante o modelo."],
      ["BW Clip", "Detetores de um gás para diferentes aplicações industriais."],
      ["BW Ultra e BW Flex", "Detetores multigás portáteis para uso marítimo e industrial."],
      ["BW RigRat", "Monitorização de áreas sem fios com várias configurações de sensores."],
      ["Deteção fixa", "Transmissores Sensepoint XCD e XNX e as gamas Searchpoint Optima Plus e Searchline Excel."],
      ["Calibração e assistência", "Pedidos de assistência, testes funcionais e gestão de equipamentos com IntelliDoX."],
    ],
  },
  "blackline-safety": {
    title: "Deteção de gases e monitorização de trabalhadores isolados",
    sectors: ["Trabalho isolado", "Deteção de gases", "Petróleo e gás", "Mineração e indústria"],
    intro: ["A Daron Namibia apresenta equipamentos Blackline Safety para deteção de gases e monitorização de trabalhadores isolados.", "Indique o número de utilizadores, as condições de conectividade e as necessidades de monitorização no local."],
    ranges: [
      ["G6", "Detetor de um gás com ligação à rede, localização e alerta SOS."],
      ["G7", "Detetor multigás individual com cartuchos substituíveis."],
      ["G7c", "Dispositivo com ligação à rede móvel e comunicação por voz."],
      ["G8", "Deteção de gases, comunicação e monitorização de trabalhadores isolados."],
      ["EXO 8", "Monitor de área portátil com opções de ligação móvel ou por satélite."],
      ["Blackline Live", "Portal de monitorização dos equipamentos e alertas."],
      ["Blackline Analytics", "Análise das leituras, testes funcionais e calibrações."],
    ],
  },
  hammelmann: {
    title: "Bombas de alta pressão e sistemas de jato de água",
    sectors: ["Limpeza industrial", "Petroquímica", "Preparação de superfícies"],
    intro: ["A Daron Namibia fornece bombas e sistemas Hammelmann para limpeza industrial e preparação de superfícies.", "Indique o equipamento, o tipo de superfície e o calendário previsto para os trabalhos."],
    ranges: [
      ["Limpeza industrial", "Sistemas para feixes tubulares, permutadores de calor, tanques e equipamento de processo."],
      ["Petróleo e gás", "Bombas de êmbolo para manutenção e paragens técnicas."],
      ["Navios e docas", "Sistemas Dockboy para docas e Spiderjet para cascos."],
      ["Preparação e corte", "Equipamento de jato de água para preparar superfícies antes do revestimento e para corte."],
    ],
  },
  "industrial-scientific": {
    title: "Detetores de gases portáteis e estações de acoplamento",
    sectors: ["Petróleo e gás", "Petroquímica", "Mineração e metalurgia", "Espaços confinados"],
    intro: ["A Daron Namibia recebe pedidos de detetores Industrial Scientific e estações DSX.", "Indique o modelo, os gases, a quantidade de equipamentos e as necessidades de documentação."],
    ranges: [
      ["Ventis Pro5", "Monitor portátil de cinco gases com partilha de alertas."],
      ["Ventis MX4", "Detetor compacto de quatro gases."],
      ["MX6 iBrid", "Monitor de seis gases com opções de amostragem à distância."],
      ["Tango TX2", "Detetor de dois gases com sensores DualSense®."],
      ["DSX", "Estações para testes funcionais, calibração e gestão dos equipamentos."],
    ],
  },
};

// Keep the scope and territory of each appointment consistent with its English brand profile.
const appointments: Record<string, [string, string]> = {
  hempel: ["Distributeur agréé Hempel en Namibie","Distribuidor autorizado Hempel na Namíbia"],
  orlichem: ["Distributeur exclusif Orlichem en Namibie","Distribuidor exclusivo Orlichem na Namíbia"],
  hammelmann: ["Distributeur exclusif Hammelmann en Namibie","Distribuidor exclusivo Hammelmann na Namíbia"],
  honeywell: ["Distributeur Honeywell pour la détection de gaz en Namibie","Distribuidor de deteção de gases Honeywell na Namíbia"],
  "blackline-safety": ["Distributeur Blackline Safety en Namibie","Distribuidor Blackline Safety na Namíbia"],
  "industrial-scientific": ["Distributeur Industrial Scientific en Namibie","Distribuidor Industrial Scientific na Namíbia"],
};

export function localizeBrand(brand: Brand, locale: string): Brand {
  if (brand.slug === "katradis") return localizeKatradisBrand(brand, locale);
  const profile = locale === "pt" ? pt[brand.slug] : locale === "fr" ? fr[brand.slug] : undefined;
  if (!profile) return brand;
  return {
    ...brand,
    tagline: profile.title,
    distributorTier: appointments[brand.slug]?.[locale === "fr" ? 0 : 1] ?? brand.distributorTier,
    intro: profile.intro,
    sectors: profile.sectors,
    ranges: profile.ranges.map(([title, body]) => ({ title, body })),
  };
}
