// Only the review flow needs these additional strings. Standard labels live in Intake.
const reviewCopy = {
  en: {
    review: "Review request", edit: "Edit request", copy: "Copy request", copied: "Copied",
    ready: "Check the details below before sending. Your files will be uploaded when you send.",
    items: "Selected products", remove: "Remove", add: "Add products or brands",
    file: "Check the file type and contents, or export a new copy and try again.",
    size: "Up to 5 files, 4 MB combined. Email larger files to operations.",
    fields: "Check your name, company, email, phone and requirement. Include a country code for calls or WhatsApp.",
    rate: "Too many attempts. Please call or email operations.",
    unavailable: "We could not confirm that the request was saved. Contact operations by email or phone.",
    saved: "Your request is saved. We could not confirm the operations alert. Contact the team with this reference instead of resubmitting.",
    included: "Files included", notes: "Include any quantities, units and specifications.",
  },
  fr: {
    review: "Vérifier la demande", edit: "Modifier la demande", copy: "Copier la demande", copied: "Copié",
    ready: "Vérifiez les informations avant l’envoi. Les fichiers seront transmis lors de l’envoi.",
    items: "Produits sélectionnés", remove: "Retirer", add: "Ajouter des produits ou des marques",
    file: "Vérifiez le format et le contenu du fichier ou exportez une nouvelle copie.",
    size: "5 fichiers maximum, 4 Mo au total. Envoyez les fichiers plus lourds par e-mail.",
    fields: "Vérifiez vos coordonnées et votre demande. Indiquez le préfixe international pour les appels ou WhatsApp.",
    rate: "Trop de tentatives. Contactez les opérations par téléphone ou par e-mail.",
    unavailable: "Enregistrement non confirmé. Contactez les opérations par e-mail ou téléphone.",
    saved: "Votre demande est enregistrée. L’alerte aux opérations reste à confirmer. Contactez l’équipe avec cette référence sans renvoyer la demande.",
    included: "Fichiers inclus", notes: "Précisez les quantités, les unités et les spécifications.",
  },
  pt: {
    review: "Rever pedido", edit: "Editar pedido", copy: "Copiar pedido", copied: "Copiado",
    ready: "Confirme os dados antes de enviar. Os ficheiros serão carregados no momento do envio.",
    items: "Produtos selecionados", remove: "Retirar", add: "Adicionar produtos ou marcas",
    file: "Verifique o tipo e o conteúdo do ficheiro ou exporte uma nova cópia.",
    size: "Até 5 ficheiros, 4 MB no total. Envie os maiores por e-mail.",
    fields: "Verifique os dados de contacto e o pedido. Inclua o indicativo internacional para chamadas ou WhatsApp.",
    rate: "Demasiadas tentativas. Contacte as operações por telefone ou e-mail.",
    unavailable: "Não foi possível confirmar o registo. Contacte as operações por e-mail ou telefone.",
    saved: "O pedido foi guardado. Não foi possível confirmar a notificação às operações. Contacte a equipa com esta referência sem reenviar o pedido.",
    included: "Ficheiros incluídos", notes: "Indique as quantidades, unidades e especificações.",
  },
};
export function getReviewCopy(locale: string) {
  return reviewCopy[locale === "fr" || locale === "pt" ? locale : "en"];
}
