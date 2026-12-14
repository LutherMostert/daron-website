// Lüderitz coverage, Walvis Bay dispatch and in-house clearance are confirmed
// in the vessel provisions FAQ in src/lib/category-pages.ts. No local depot,
// transfer method, cut-off or lead time is implied.
export const luderitzPath = "/services/ship-supply-luderitz";
const copy = {
  en: {
    title: "Ship supply in Lüderitz",
    description: "Daron Namibia supplies vessels calling at Lüderitz from our warehouse in Walvis Bay. We handle the documentation and customs clearance in-house.",
    supply: "Provisions for the next leg",
    provisions: "Order fresh fruit and vegetables, chilled meat, frozen food and dry stores for the voyage. Include pack sizes, crew numbers and any dietary requirements.",
    bonded: "List bonded stores separately. For galley consumables and cabin stores, include quantities and let us know where equivalents are acceptable.",
    location: "Daron fleet · Walvis Bay warehouse",
    alt: "Daron flatbed truck inside the warehouse",
    heading: "What to send for a Lüderitz call",
    timing: "The order leaves Walvis Bay. Give us your latest acceptable handover time in Lüderitz so we can check the delivery window against your sailing.",
    steps: [
      ["Vessel and agent", "Include the vessel name, IMO number, local agent and a contact who can confirm changes to the call."],
      ["Handover in Lüderitz", "Specify the berth or meeting point, arrival and sailing times, and who will receive the order."],
      ["Order priorities", "Mark essential lines, items that need chilling or freezing and any substitutions that need approval."],
    ],
    cta: "Request a Lüderitz delivery",
    note: "Attach your stores list and include the vessel’s ETA, departure time and agent’s details. We’ll check availability and timing for that call.",
  },
  fr: {
    title: "Avitaillement de navires à Lüderitz",
    description: "Daron Namibia ravitaille les navires en escale à Lüderitz depuis son entrepôt de Walvis Bay. Nous gérons en interne les documents et le dédouanement.",
    supply: "Les vivres pour la prochaine traversée",
    provisions: "Commandez fruits et légumes frais, viande réfrigérée, surgelés et denrées sèches. Précisez les conditionnements, l’effectif et les régimes alimentaires.",
    bonded: "Détaillez les marchandises sous douane sur une liste distincte. Pour les consommables de cuisine et les fournitures de cabine, indiquez les quantités et les équivalents acceptés.",
    location: "Flotte Daron · Entrepôt de Walvis Bay",
    alt: "Camion plateau Daron dans l’entrepôt",
    heading: "Préparer une escale à Lüderitz",
    timing: "La commande part de Walvis Bay. Indiquez l’heure limite de réception à Lüderitz pour que nous puissions vérifier le créneau de livraison avant l’appareillage.",
    steps: [
      ["Navire et agent", "Précisez le nom du navire, le numéro OMI, l’agent local et la personne à contacter en cas de modification de l’escale."],
      ["Livraison à Lüderitz", "Indiquez le poste à quai ou le point de rendez-vous, les heures d’arrivée et de départ et le contact à la réception."],
      ["Priorités de la commande", "Identifiez les articles indispensables, les produits réfrigérés ou surgelés et les substitutions à faire approuver."],
    ],
    cta: "Demander une livraison à Lüderitz",
    note: "Joignez votre liste et indiquez l’arrivée prévue, l’heure de départ et les coordonnées de l’agent. Nous vérifierons les disponibilités et le créneau de livraison.",
  },
  pt: {
    title: "Abastecimento de navios em Lüderitz",
    description: "A Daron Namibia abastece navios em escala em Lüderitz a partir do armazém de Walvis Bay. Tratamos internamente da documentação e do desalfandegamento.",
    supply: "Provisões para a próxima viagem",
    provisions: "Encomende fruta e legumes frescos, carne refrigerada, congelados e produtos secos. Indique os formatos das embalagens, o número de tripulantes e as restrições alimentares.",
    bonded: "Liste separadamente os artigos sob controlo aduaneiro. Para os consumíveis de cozinha e de camarote, indique quantidades e artigos que admitem equivalentes.",
    location: "Frota da Daron · Armazém de Walvis Bay",
    alt: "Camião de caixa aberta da Daron dentro do armazém",
    heading: "Como preparar uma escala em Lüderitz",
    timing: "A encomenda parte de Walvis Bay. Indique a hora limite de receção em Lüderitz para podermos verificar a janela de entrega antes da partida.",
    steps: [
      ["Navio e agente", "Indique o nome do navio, número IMO, agente local e o contacto de quem pode confirmar alterações à escala."],
      ["Entrega em Lüderitz", "Indique o posto de atracação ou ponto de encontro, horários de chegada e partida e quem vai receber a encomenda."],
      ["Prioridades da encomenda", "Assinale artigos essenciais, produtos refrigerados ou congelados e substituições que exigem autorização."],
    ],
    cta: "Pedir uma entrega em Lüderitz",
    note: "Anexe a lista de artigos e indique a chegada prevista, a hora de partida e o contacto do agente. Verificaremos a disponibilidade e o horário de entrega.",
  },
};

export function luderitz(locale: string) {
  return copy[locale === "pt" || locale === "fr" ? locale : "en"];
}
