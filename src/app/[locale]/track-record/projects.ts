import type { Locale } from "@/i18n/routing";

const projects = [
  {
    slug: "seven-borealis",
    image: "/images/field/192.webp", film: "/films/03-offshore.mp4",
    poster: "/images/field/191.webp", service: "/industries/oil-and-gas",
    portrait: true, serviceKey: "offshore",
  },
  {
    slug: "warehouse-to-quay",
    image: "/images/field/108.webp", film: "/films/05-fleet.mp4",
    poster: "/images/field/108.webp", service: "/services/warehousing-logistics",
    portrait: false, serviceKey: "logistics",
  },
  {
    slug: "alongside-walvis-bay",
    image: "/images/field/176.webp", film: "/films/04-chandlery.mp4",
    poster: "/images/field/045.webp", service: "/services/ship-chandlery",
    portrait: false, serviceKey: "marine",
  },
] as const;

type Story = {
  title: string;
  category: string;
  body: string;
  alt: string;
  cta: string;
  request: string;
  description: string;
};

const copy: Record<Locale, Record<(typeof projects)[number]["slug"], Story>> = {
  en: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Offshore vessel supply",
      body: "A Daron container lifts clear of the quay alongside Seven Borealis in Walvis Bay.",
      alt: "Seven Borealis alongside the quay in Walvis Bay",
      cta: "For the next supply run",
      request: "Share the vessel name, delivery window, cargo list and your agent’s contact details. Flag anything that needs chilled storage or separate handling.",
      description: "The crane raises a Daron container past the ship’s side. The wider view shows the distance from the quay to the deck.",
    },
    "warehouse-to-quay": {
      title: "Warehouse to quay", category: "Fleet and logistics",
      body: "From the warehouse aisle to the waterfront, see how the team prepares and loads a Daron flatbed for local deliveries.",
      alt: "Daron flatbed inside the warehouse", cta: "Planning a collection",
      request: "Send the collection address, packing list, cargo weight and dimensions, storage requirements and the latest time for handover.",
      description: "The warehouse team loads a wrapped pallet by forklift. The final view shows the loaded truck at the quay.",
    },
    "alongside-walvis-bay": {
      title: "Alongside in Walvis Bay", category: "Marine chandlery",
      body: "A look at ship supply from the working deck to the galley, with a Daron vehicle alongside Normand Energy.",
      alt: "A Daron truck beneath the bow of Normand Energy", cta: "Preparing a port call",
      request: "Send separate lists for provisions and technical stores, together with your ETA. Include part references and let us know which items are essential before sailing.",
      description: "Scenes from the deck, galley and quay show different parts of a port call. A view of the Daron truck alongside Normand Energy closes the film.",
    },
  },
  fr: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Avitaillement offshore",
      body: "À Walvis Bay, un conteneur Daron quitte le quai le long du Seven Borealis.",
      alt: "Le Seven Borealis à quai à Walvis Bay", cta: "Préparer le prochain avitaillement",
      request: "Indiquez le nom du navire, le créneau de livraison, la liste des marchandises et les coordonnées de votre agent. Précisez les besoins de réfrigération ou de manutention particulière.",
      description: "La grue hisse un conteneur Daron le long de la coque. Le plan large montre la distance entre le quai et le pont.",
    },
    "warehouse-to-quay": {
      title: "De l’entrepôt au quai", category: "Flotte et logistique",
      body: "De l’allée de stockage au front de mer, suivez la préparation et le chargement d’un camion plateau Daron pour les livraisons locales.",
      alt: "Camion plateau Daron dans l’entrepôt", cta: "Organiser un enlèvement",
      request: "Précisez l’adresse de collecte, le colisage, le poids et les dimensions du fret, les conditions de stockage et l’heure limite de remise.",
      description: "L’équipe charge une palette filmée à l’aide d’un chariot élévateur. Le dernier plan montre le camion chargé sur le quai.",
    },
    "alongside-walvis-bay": {
      title: "À quai à Walvis Bay", category: "Avitaillement maritime",
      body: "Du pont à la cuisine du bord, découvrez l’avitaillement maritime et un véhicule Daron le long du Normand Energy.",
      alt: "Camion Daron sous la proue du Normand Energy", cta: "Préparer une escale",
      request: "Envoyez deux listes distinctes pour les vivres et le matériel technique, ainsi que votre heure d’arrivée prévue. Indiquez les références et les articles indispensables avant le départ.",
      description: "Des scènes sur le pont, en cuisine et sur le quai illustrent les différentes facettes d’une escale. Le film se termine sur un camion Daron près du Normand Energy.",
    },
  },
  pt: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Abastecimento offshore",
      body: "Em Walvis Bay, um contentor da Daron é içado do cais junto ao Seven Borealis.",
      alt: "Seven Borealis atracado no cais de Walvis Bay", cta: "Preparar o próximo abastecimento",
      request: "Indique o nome do navio, a janela de entrega, a lista de carga e os contactos do agente. Assinale artigos que exijam refrigeração ou manuseamento separado.",
      description: "A grua eleva um contentor da Daron ao longo do casco. O plano geral mostra a distância entre o cais e o convés.",
    },
    "warehouse-to-quay": {
      title: "Do armazém ao cais", category: "Frota e logística",
      body: "Do corredor do armazém à frente marítima, acompanhe a preparação e o carregamento de um camião da Daron para entregas locais.",
      alt: "Camião de caixa aberta da Daron no armazém", cta: "Planear uma recolha",
      request: "Envie a morada de recolha, a lista de volumes, o peso e as dimensões da carga, as condições de armazenagem e a hora limite de entrega.",
      description: "A equipa carrega uma palete envolvida em película com um empilhador. O último plano mostra o camião carregado no cais.",
    },
    "alongside-walvis-bay": {
      title: "No cais de Walvis Bay", category: "Abastecimento naval",
      body: "Do convés à cozinha de bordo, conheça o abastecimento naval e veja uma viatura da Daron junto ao Normand Energy.",
      alt: "Camião da Daron junto à proa do Normand Energy", cta: "Preparar uma escala",
      request: "Envie listas separadas de provisões e material técnico, com a hora prevista de chegada. Indique as referências das peças e os artigos indispensáveis antes da partida.",
      description: "As imagens do convés, da cozinha e do cais mostram diferentes aspetos de uma escala. O filme termina com o camião da Daron junto ao Normand Energy.",
    },
  },
};

export function getProjects(locale: string) {
  const localized = copy[locale === "fr" || locale === "pt" ? locale : "en"];
  return projects.map((project) => ({ ...project, ...localized[project.slug] }));
}
