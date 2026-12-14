import type { Locale } from "@/i18n/routing";

const projects = [
  {
    slug: "seven-borealis",
    image: "/images/field/192.webp", film: "/films/03-offshore.mp4",
    poster: "/images/field/191.webp", service: "/industries/oil-and-gas",
    duration: "00:12", portrait: true, serviceKey: "offshore",
  },
  {
    slug: "warehouse-to-quay",
    image: "/images/field/108.webp", film: "/films/05-fleet.mp4",
    poster: "/images/field/108.webp", service: "/services/warehousing-logistics",
    duration: "00:10", portrait: false, serviceKey: "logistics",
  },
  {
    slug: "alongside-walvis-bay",
    image: "/images/field/176.webp", film: "/films/04-chandlery.mp4",
    poster: "/images/field/045.webp", service: "/services/ship-chandlery",
    duration: "00:12", portrait: false, serviceKey: "marine",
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
  observation: string;
  handover: string;
};

const copy: Record<Locale, Record<(typeof projects)[number]["slug"], Story>> = {
  en: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Quayside container lift",
      body: "A Daron container lifts clear of the quay alongside Seven Borealis in Walvis Bay.",
      alt: "Seven Borealis alongside the quay in Walvis Bay",
      cta: "For the next supply run",
      request: "Share the vessel name, delivery window, cargo list and your agent’s contact details. Flag anything that needs chilled storage or separate handling.",
      description: "The wider shot shows the suspended load against the ship’s side.",
      observation: "At six seconds, the view widens to show the Daron-marked container, the crane hook and Seven Borealis in the same frame. The sequence ends with the load still suspended.",
      handover: "For a quayside lift, specify who will receive the container and when it must be ready at the ship’s side.",
    },
    "warehouse-to-quay": {
      title: "Warehouse to quay", category: "Fleet and logistics",
      body: "Daron’s flatbed FL008 in the warehouse and at the waterfront in Walvis Bay.",
      alt: "Daron flatbed inside the warehouse", cta: "Planning a collection",
      request: "Send the collection address, packing list, cargo weight and dimensions, storage requirements and the latest time for handover.",
      description: "Warehouse and quayside photographs from Walvis Bay.",
      observation: "The opening shows FL008 with an empty bed. A forklift handles a wrapped pallet in a separate shot. The final photograph shows the loaded truck by the water.",
      handover: "Tell us whether the load can go straight to the quay or needs storage until the vessel is ready.",
    },
    "alongside-walvis-bay": {
      title: "Alongside in Walvis Bay", category: "Marine chandlery",
      body: "A Daron truck alongside Normand Energy in Walvis Bay, with separate scenes of deck and galley work.",
      alt: "A Daron truck beneath the bow of Normand Energy", cta: "Preparing a port call",
      request: "Send separate lists for provisions and technical stores, together with your ETA. Include part references and let us know which items are essential before sailing.",
      description: "Deck, galley and quayside scenes in a short montage.",
      observation: "The film moves from deck stores and a working galley to crew handling a line. Normand Energy appears in the closing photograph, with a Daron truck at the bow.",
      handover: "For a mixed order, identify who will receive the provisions and who will check the technical stores before departure.",
    },
  },
  fr: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Levage à quai",
      body: "À Walvis Bay, un conteneur Daron quitte le quai le long du Seven Borealis.",
      alt: "Le Seven Borealis à quai à Walvis Bay", cta: "Préparer le prochain avitaillement",
      request: "Indiquez le nom du navire, le créneau de livraison, la liste des marchandises et les coordonnées de votre agent. Précisez les besoins de réfrigération ou de manutention particulière.",
      description: "Le plan large montre la charge suspendue le long de la coque.",
      observation: "À la sixième seconde, on distingue dans le même plan le conteneur marqué Daron, le crochet et le Seven Borealis. La charge est encore suspendue à la fin de la séquence.",
      handover: "Pour un levage à quai, précisez qui réceptionnera le conteneur et à quelle heure il doit être prêt le long du navire.",
    },
    "warehouse-to-quay": {
      title: "De l’entrepôt au quai", category: "Flotte et logistique",
      body: "Le camion plateau FL008 de Daron dans l’entrepôt et à quai à Walvis Bay.",
      alt: "Camion plateau Daron dans l’entrepôt", cta: "Organiser un enlèvement",
      request: "Précisez l’adresse de collecte, le colisage, le poids et les dimensions du fret, les conditions de stockage et l’heure limite de remise.",
      description: "Photographies de l’entrepôt et du quai à Walvis Bay.",
      observation: "Au premier plan, le camion FL008 est vide. Une autre image montre un chariot élévateur déplaçant une palette filmée. Sur la dernière photo, le camion chargé est au bord de l’eau.",
      handover: "Précisez si les marchandises peuvent aller directement à quai ou doivent rester en entrepôt en attendant le navire.",
    },
    "alongside-walvis-bay": {
      title: "À quai à Walvis Bay", category: "Avitaillement maritime",
      body: "Un camion Daron le long du Normand Energy à Walvis Bay et, sur d’autres images, le travail sur le pont et en cuisine.",
      alt: "Camion Daron sous la proue du Normand Energy", cta: "Préparer une escale",
      request: "Envoyez deux listes distinctes pour les vivres et le matériel technique, ainsi que votre heure d’arrivée prévue. Indiquez les références et les articles indispensables avant le départ.",
      description: "Montage de scènes sur le pont, en cuisine et à quai.",
      observation: "Après le matériel de pont et la cuisine en activité, l’équipage manœuvre une amarre. Le Normand Energy apparaît sur la dernière photo, avec un camion Daron à la proue.",
      handover: "Pour une commande mixte, indiquez qui réceptionnera les vivres et qui vérifiera le matériel technique avant le départ.",
    },
  },
  pt: {
    "seven-borealis": {
      title: "Seven Borealis", category: "Elevação de carga no cais",
      body: "Em Walvis Bay, um contentor da Daron é içado do cais junto ao Seven Borealis.",
      alt: "Seven Borealis atracado no cais de Walvis Bay", cta: "Preparar o próximo abastecimento",
      request: "Indique o nome do navio, a janela de entrega, a lista de carga e os contactos do agente. Assinale artigos que exijam refrigeração ou manuseamento separado.",
      description: "O plano geral mostra a carga suspensa junto ao casco.",
      observation: "Aos seis segundos, veem-se no mesmo plano o contentor com a marca Daron, o gancho da grua e o Seven Borealis. A sequência termina com a carga ainda suspensa.",
      handover: "Para uma elevação no cais, indique quem vai receber o contentor e a que horas deve estar pronto junto ao navio.",
    },
    "warehouse-to-quay": {
      title: "Do armazém ao cais", category: "Frota e logística",
      body: "O camião de caixa aberta FL008 da Daron no armazém e no cais de Walvis Bay.",
      alt: "Camião de caixa aberta da Daron no armazém", cta: "Planear uma recolha",
      request: "Envie a morada de recolha, a lista de volumes, o peso e as dimensões da carga, as condições de armazenagem e a hora limite de entrega.",
      description: "Fotografias do armazém e do cais de Walvis Bay.",
      observation: "A primeira imagem mostra o FL008 vazio. Noutro plano, um empilhador movimenta uma palete envolvida em película. A última fotografia mostra o camião carregado junto à água.",
      handover: "Indique se a carga pode seguir diretamente para o cais ou se precisa de ficar armazenada até o navio estar pronto.",
    },
    "alongside-walvis-bay": {
      title: "No cais de Walvis Bay", category: "Abastecimento naval",
      body: "Um camião da Daron junto ao Normand Energy em Walvis Bay e, em imagens separadas, o trabalho no convés e na cozinha.",
      alt: "Camião da Daron junto à proa do Normand Energy", cta: "Preparar uma escala",
      request: "Envie listas separadas de provisões e material técnico, com a hora prevista de chegada. Indique as referências das peças e os artigos indispensáveis antes da partida.",
      description: "Montagem de cenas do convés, da cozinha e do cais.",
      observation: "Depois do material de convés e da cozinha em atividade, vê-se a tripulação a manobrar um cabo. O Normand Energy surge na última fotografia, com um camião da Daron junto à proa.",
      handover: "Para uma encomenda mista, indique quem vai receber as provisões e quem vai conferir o material técnico antes da partida.",
    },
  },
};

export function getProjects(locale: string) {
  const localized = copy[locale === "fr" || locale === "pt" ? locale : "en"];
  return projects.map((project) => ({ ...project, ...localized[project.slug] }));
}
