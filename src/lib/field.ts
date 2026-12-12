import type { Locale } from "@/i18n/routing";

export const serviceLinks = [
  ["marine", "/services/ship-chandlery", "045", "chandlery"],
  ["offshore", "/industries/oil-and-gas", "008", "offshore"],
  ["provisions", "/services/vessel-provisions", "017", "provisions"],
  ["coatings", "/services/coatings", "062", "coatings"],
  ["logistics", "/services/warehousing-logistics", "108", "logistics"],
] as const;

export const fieldCopy = {
  en: {
    title: ["Global sourcing.", "Local execution."], intro: ["Marine, offshore and industrial supply", "from Walvis Bay, Namibia."],
    services: "What we supply", projects: "Projects", featured: "Featured operations", details: "View project",
    watch: "Watch film", play: "Play", pause: "Pause", back: "Previous", next: "Next", close:"Close", menu:"Menu",
    mobileLift:"Hook rising",
    shots:["Daron fleet alongside Normand Energy", "At the quay", "Line handling", "Crane operations", "Daron container lift"],
    products:"Products", find:"Find the right product", search:"Search products", filter:"Search by product, application or brand",
    add:"Add", remove:"Remove", empty:"No matches. Add your requirements directly to the quotation request.",
    select:"Review quotation list", quote:"Request a quotation", quoteShort:"Request a quote", help:"Contact operations",
    about:"About Daron Namibia", roots:"Our roots are in Walvis Bay.",
    body:"We started in 2012 as Walvis Bay Ship Chandlers. Today, as part of the Daron Group, our team sources provisions, marine stores and industrial supplies for delivery in Walvis Bay and Lüderitz.",
    action:"Talk to us about your vessel’s next call, a drilling campaign or a maintenance shutdown.",
    contact:"Get in touch", send:"Send us your requirements.", operations:"Operations", technical:"Technical enquiries",
    office:"Walvis Bay office", learn:"Service details", enquire:"Enquire about this service", all:"All product ranges",
    brandLabels:["Marine coatings","Cleaning chemicals","Mooring ropes","Pumps & water jetting"],
    categories:["Deck & engine stores","Cabin & bonded stores","Vessel provisions","Marine coatings","Cleaning chemicals","Mooring ropes","High-pressure pumps","Offshore supply","Warehousing & logistics","Gas detection","Connected safety","Industrial gas monitors"]
  },
  fr: {
    title:["Achats mondiaux.","Exécution locale."],intro:["Fournitures maritimes, offshore et industrielles","depuis Walvis Bay, Namibie."],
    services:"Nos fournitures",projects:"Projets",featured:"Opérations à la une",details:"Voir le projet",
    watch:"Voir le film",play:"Lecture",pause:"Pause",back:"Précédent",next:"Suivant",close:"Fermer",menu:"Menu",
    mobileLift:"Montée du crochet",
    shots:["Flotte Daron aux côtés du Normand Energy","Sur le quai","Manutention","Opérations de levage","Levage du conteneur Daron"],
    products:"Produits",find:"Trouvez le bon produit",search:"Rechercher un produit",filter:"Rechercher par produit, usage ou marque",
    add:"Ajouter",remove:"Retirer",empty:"Aucun résultat. Précisez vos besoins directement dans la demande de devis.",
    select:"Vérifier la liste",quote:"Demander un devis",quoteShort:"Devis",help:"Contacter les opérations",
    about:"À propos de Daron Namibia",roots:"Nos racines sont à Walvis Bay.",
    body:"Nous avons débuté en 2012 sous le nom de Walvis Bay Ship Chandlers. Aujourd’hui, au sein du groupe Daron, notre équipe assure l’approvisionnement en vivres et fournitures maritimes et industrielles à Walvis Bay et Lüderitz.",
    action:"Parlons de votre prochaine escale, de votre campagne de forage ou de votre arrêt de maintenance.",
    contact:"Contact",send:"Faites-nous part de vos besoins.",operations:"Opérations",technical:"Demandes techniques",
    office:"Bureau de Walvis Bay",learn:"Détails du service",enquire:"Demander un devis",all:"Toutes les gammes",
    brandLabels:["Peintures marines","Produits de nettoyage","Cordages d’amarrage","Pompes et jets d’eau"],
    categories:["Fournitures de pont et machine","Cabines et produits sous douane","Vivres à bord","Peintures marines","Produits de nettoyage","Cordages d’amarrage","Pompes haute pression","Approvisionnement offshore","Stockage et logistique","Détection de gaz","Sécurité connectée","Détecteurs de gaz industriels"]
  },
  pt: {
    title:["Compras globais.","Execução local."],intro:["Fornecimentos marítimos, offshore e industriais","a partir de Walvis Bay, Namíbia."],
    services:"O que fornecemos",projects:"Projetos",featured:"Operações em destaque",details:"Ver projeto",
    watch:"Ver filme",play:"Reproduzir",pause:"Pausa",back:"Anterior",next:"Seguinte",close:"Fechar",menu:"Menu",
    mobileLift:"Elevação do gancho",
    shots:["Frota Daron junto ao Normand Energy","No cais","Manuseamento de cabos","Operação da grua","Elevação do contentor Daron"],
    products:"Produtos",find:"Encontre o produto certo",search:"Pesquisar produtos",filter:"Pesquisar por produto, aplicação ou marca",
    add:"Adicionar",remove:"Retirar",empty:"Sem resultados. Descreva o que precisa no pedido de cotação.",
    select:"Rever a lista",quote:"Pedir cotação",quoteShort:"Cotação",help:"Contactar as operações",
    about:"Sobre a Daron Namibia",roots:"As nossas raízes estão em Walvis Bay.",
    body:"Começámos em 2012 como Walvis Bay Ship Chandlers. Hoje, como parte do Grupo Daron, a nossa equipa fornece provisões e material marítimo e industrial em Walvis Bay e Lüderitz.",
    action:"Fale connosco sobre a próxima escala do seu navio, uma campanha de perfuração ou uma paragem de manutenção.",
    contact:"Contactos",send:"Envie-nos o seu pedido.",operations:"Operações",technical:"Pedidos técnicos",
    office:"Escritório de Walvis Bay",learn:"Detalhes do serviço",enquire:"Pedir cotação",all:"Todas as gamas",
    brandLabels:["Revestimentos marítimos","Produtos de limpeza","Cabos de amarração","Bombas e jato de água"],
    categories:["Convés e máquinas","Cabines e artigos sob controlo aduaneiro","Provisões para navios","Revestimentos marítimos","Produtos de limpeza","Cabos de amarração","Bombas de alta pressão","Fornecimento offshore","Armazenagem e logística","Deteção de gases","Segurança conectada","Detetores de gás industriais"]
  }
} as const;
export function field(locale: string) { return fieldCopy[locale as Locale] ?? fieldCopy.en; }
export const products = [
  ["deck-engine-stores", "", "/services/ship-chandlery","tools parts spares engine outils pièces ferramentas peças"],
  ["cabin-bonded-stores", "", "/services/ship-chandlery", "cabin bonded cabine"],
  ["vessel-provisions", "", "/services/vessel-provisions", "galley food frozen fresh catering frais alimentation congelados alimentos"],
  ["hempel","Hempel","/brands/hempel","paint coating hull primer marine peinture coque tinta casco"],
  ["orlichem","Orlichem","/brands/orlichem","degreaser cleaning chemical detergent dégraissant nettoyage detergente limpeza"],
  ["katradis","Katradis","/brands/katradis","ropes lines mooring cordage cabos"],
  ["hammelmann","Hammelmann","/brands/hammelmann","pumps water jetting pressure pompe pression jato bombas"],
  ["offshore-supply","","/industries/oil-and-gas","rig mobilisation supply drilling forage perfuração"],
  ["warehousing-logistics","","/services/warehousing-logistics","fleet storage transport logistics cold stockage frio transporte"],
  ["honeywell","Honeywell","/brands/honeywell","industrial gas safety gaz segurança"],
  ["blackline-safety","Blackline Safety","/brands/blackline-safety","lone worker gas detection gaz sécurité segurança"],
  ["industrial-scientific","Industrial Scientific","/brands/industrial-scientific","detectors gas safety gaz segurança"]
] as const;
