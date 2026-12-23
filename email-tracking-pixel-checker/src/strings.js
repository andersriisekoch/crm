/* Interface text, in English and French. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PixelStrings = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    en: {
      title: 'Email tracking pixel checker for marketers',
      lead: 'For marketers who want to review their own email tracking. Paste one of your emails to find its tracking pixels and see whether they probably need consent in France and Italy, based on the CNIL recommendation of 12 March 2026 and the Garante guidelines of 17 April 2026.',
      privacy: 'Everything runs in this page. Your email is not sent anywhere, and its images and links are never loaded, so your statistics are not affected.',
      countryLabel: 'Where are your recipients?',
      countries: { fr: 'France', it: 'Italy', both: 'Both' },
      paste: 'Source of your email',
      pasteHint: 'Use a campaign you have really sent and received yourself, because many tools add the pixel only when they send. In Gmail: open the email, then the three dots, then "Show original", and paste everything here.',
      open: 'Open a file (.eml or .html)',
      sample: 'Try an invented example',
      clear: 'Clear',
      typeLabel: 'What kind of email are you sending?',
      types: {
        unknown: 'I am not sure',
        authentication: 'Sign-in code or password reset',
        transactional: 'Service message: order, delivery, invoice, appointment, legal or security notice (no promotion)',
        marketing_consent: 'Newsletter or offer your recipients agreed to receive',
        marketing_similar: 'Offer to your customers without prior consent (similar products rule)',
        cart: 'Abandoned cart reminder'
      },
      purposeLabel: 'What do you use the opens for?',
      purposeHint: 'The code cannot show this, so the answer depends on you. Tick everything your team does with the opens, including automatic rules in your sending tool.',
      purposes: {
        campaign: 'Measuring open rates to improve your campaigns',
        stats: 'Following overall open rates for deliverability, with nothing kept per person',
        profiling: 'Building profiles or targeting people elsewhere',
        fraud: 'Detecting suspicious opens',
        deliverability: 'Stopping or slowing emails to inactive people',
        authentication: 'Securing a sign-in',
        legal: 'Showing that a legally required message was opened'
      },
      minLabel: 'Do you keep only the day of the last open?',
      minHint: 'This matters for France. No time of day, no IP address, no device details, no history of earlier opens.',
      yes: 'Yes', no: 'No', unsure: 'I am not sure',
      check: 'Check my email',
      found: { none: 'No tracking pixel found in your email', one: '1 tracking pixel found in your email', many: '{n} tracking pixels found in your email' },
      noneNote: 'This looks for known patterns, so an unusual pixel can be missed. Some tools also add the pixel only when the email is sent: check a campaign you received, not your template.',
      errors: { no_html: 'No HTML found here. Paste the source of your email rather than the visible text.' },
      verdict: { consent: 'Probably needs consent', exempt: 'Can probably do without consent', depends: 'More information needed', unstated: 'Needs a purpose first' },
      unstated: 'Tick what you use the opens for to get an answer. Without a defined purpose, a pixel has no basis for an exemption.',
      rules: {
        fr: {
          reasons: {
            campaign: 'Measuring open rates to improve campaigns needs consent, whatever the kind of email. Exception: data already collected under consent or an exemption can be reused for campaign totals once it is truly anonymous.',
            profiling: 'Profiling and targeting need consent, whatever the kind of email.',
            fraud: 'Detecting suspicious opens is not among the exemptions, so it needs consent.',
            auth_ok: 'A pixel used only to secure a sign-in is exempt, if you keep no more than the day of the last open.',
            auth_type: 'This is exempt only in an email that is part of signing in. Choose the kind of email.',
            auth_no: 'The security exemption covers sign-in emails only, not this kind.',
            deliv_ok: 'This is exempt if you can show that you really use it to stop or slow emails to inactive people.',
            deliv_check: 'This is exempt only for an email the person asked for, and only if you keep nothing but the day of the last open. Answer both questions above.',
            deliv_data: 'The exemption allows only the day of the last open. Keeping more than that needs consent.',
            deliv_similar: 'An offer sent without prior consent is not an email the person asked for, so the exemption does not apply.',
            deliv_cart: 'The CNIL does not treat abandoned cart reminders as an email the person asked for, so the exemption does not apply.',
            stats: 'Overall open rates are not among the exemptions, so counting them needs consent. Data already collected under consent or an exemption can be reused for totals once it is truly anonymous.',
            legal_ok: 'A pixel that helps show you delivered legally required information can be exempt, if you keep no more than the day of the last open. The email must do nothing but inform.',
            legal_check: 'This can be exempt, but only if you keep nothing but the day of the last open. Answer the question above.',
            legal_data: 'The exemption allows only the day of the last open. Keeping more than that needs consent.',
            legal_type: 'This applies only to an email you are legally required to send. Choose the kind of email.',
            legal_no: 'An offer or a reminder to buy is not a legally required message, so the exemption does not apply.'
          },
          refs: { campaign: 'recommendation, section 3.1; FAQ, question 6', profiling: 'recommendation, section 3.1', fraud: 'recommendation, section 3.1; FAQ, question 13', auth_ok: 'recommendation, section 3.2; FAQ, question 12', auth_type: 'recommendation, section 3.2', auth_no: 'recommendation, section 3.2', deliv_ok: 'recommendation, section 3.2; FAQ, question 5', deliv_check: 'recommendation, section 3.2; FAQ, question 5', deliv_data: 'recommendation, section 3.2; FAQ, question 7', deliv_similar: 'FAQ, question 15', deliv_cart: 'FAQ, question 16', stats: 'recommendation, section 3.1; FAQ, question 6', legal_ok: 'recommendation, section 3.2; FAQ, question 16', legal_check: 'recommendation, section 3.2; FAQ, question 16', legal_data: 'recommendation, section 3.2; FAQ, question 7', legal_type: 'recommendation, section 3.2', legal_no: 'recommendation, section 3.2' }
        },
        it: {
          reasons: {
            campaign: 'Measuring opens person by person to judge or improve campaigns needs consent. The consent to receive marketing can cover it, if the request is neutral and puts no pressure on the person.',
            stats_ok: 'Overall open rates can do without consent when they serve deliverability or the fight against spam and nobody can be singled out: the same pixel for everyone, with IP and device data made anonymous. Judging campaign performance is not named as a reason.',
            stats_personal: 'Overall open rates can do without consent only if nobody can be singled out. The address of this pixel seems to contain a personal ID, so check with your sending tool. The regulator suggests the same pixel for everyone.',
            profiling: 'Working out tastes or building commercial profiles needs consent.',
            fraud: 'The guidelines do not name this use. Everything outside the listed exemptions needs consent.',
            deliverability: 'Stopping or slowing emails because someone does not open them needs consent, whatever the kind of email. This is stricter than in France.',
            auth_ok: 'A pixel used only to secure a sign-in, an account activation or a password change is exempt.',
            auth_type: 'This is exempt only in an email that is part of signing in. Choose the kind of email.',
            auth_no: 'The security exemption covers sign-in emails only, not this kind.',
            legal_ok: 'A message you are legally required to send is exempt when it matters that the person really saw it, such as a security incident, a contract change or a payment deadline. Ordinary order confirmations are not named, so check those.',
            legal_type: 'This applies only to a message you are legally required to send. Choose the kind of email.',
            legal_no: 'An offer or a reminder to buy is not a legally required message, so the exemption does not apply.'
          },
          refs: { campaign: 'guidelines, section 6', stats_ok: 'guidelines, section 5', stats_personal: 'guidelines, section 5', profiling: 'guidelines, section 6', fraud: 'guidelines, sections 5 and 6', deliverability: 'guidelines, section 6', auth_ok: 'guidelines, section 5', auth_type: 'guidelines, section 5', auth_no: 'guidelines, sections 5 and 6', legal_ok: 'guidelines, section 5', legal_type: 'guidelines, section 5', legal_no: 'guidelines, sections 5 and 6' }
        }
      },
      source: 'Source: {ref}',
      groups: { pixel: 'Tracking pixels', possible: 'Tiny images to check', personalised: 'Visible images with a personal address' },
      groupNotes: {
        possible: 'These may only be used for spacing. Ask your sending tool.',
        personalised: 'The address of these images seems to change for each person, so loading them could also reveal an open.'
      },
      why: { tiny: 'tiny', hidden: 'hidden', email: 'contains an email address', identifier: 'contains what looks like a personal ID', file: 'has a random-looking address', tool: 'looks like {tool}', outlookOnly: 'Outlook only', count: 'appears {n} times' },
      also: 'Also checked',
      links: '{p} of {t} links in your email seem to be personal to the recipient. This check is about pixels, not links, but the rules on trackers and personal data still apply to them.',
      noLinks: 'No link seems to be personal to the recipient.',
      choiceYes: 'Your email seems to have a link to refuse open tracking.',
      choiceNo: 'No link to refuse open tracking was found in your email. An unsubscribe link is a different choice.',
      choiceBy: { fr: 'France: the CNIL recommends one in the footer of every email when a pixel needs consent.', it: 'Italy: people must be able to refuse only the tracking and still get the emails. The guidelines suggest a footer link to a preference page.' },
      inform: 'Italy: you must tell people about the pixel in advance, even when no consent is needed (guidelines, section 4). The deadline to comply was 29 October 2026.',
      limits: 'This is a first check, not legal advice, and it does not certify that your tracking is compliant. It does not check how you collect or record consent. Confirm the result with your data protection officer or a lawyer. The verdict applies to all pixels found and depends on your answers above. If several uses are ticked, one that needs consent is enough for the pixel to need it.',
      hiddenIds: 'Personal parts of the addresses are replaced by *** so you can share this result with your team.',
      read: { fr: 'Read the CNIL recommendation (in French)', it: 'Read the Garante guidelines (in Italian)' }
    },
    fr: {
      title: 'Vérificateur de pixels de suivi pour les équipes marketing',
      lead: "Pour les équipes marketing qui veulent contrôler le suivi de leurs propres e-mails. Collez l'un de vos e-mails pour repérer ses pixels de suivi et savoir s'ils nécessitent probablement un consentement en France et en Italie, d'après la recommandation de la CNIL du 12 mars 2026 et les lignes directrices du Garante du 17 avril 2026.",
      privacy: "Tout se passe dans cette page. Votre e-mail n'est envoyé nulle part, et ses images et ses liens ne sont jamais chargés : vos statistiques ne sont pas modifiées.",
      countryLabel: 'Où se trouvent vos destinataires ?',
      countries: { fr: 'France', it: 'Italie', both: 'Les deux' },
      paste: 'Code source de votre e-mail',
      pasteHint: "Utilisez une campagne réellement envoyée et que vous avez reçue, car beaucoup d'outils n'ajoutent le pixel qu'à l'envoi. Dans Gmail : ouvrez l'e-mail, puis les trois points, puis « Afficher l'original », et collez tout ici.",
      open: 'Ouvrir un fichier (.eml ou .html)',
      sample: 'Essayer un exemple inventé',
      clear: 'Effacer',
      typeLabel: "Quel type d'e-mail envoyez-vous ?",
      types: {
        unknown: 'Je ne sais pas',
        authentication: 'Code de connexion ou réinitialisation de mot de passe',
        transactional: 'Message de service : commande, livraison, facture, rendez-vous, information légale ou de sécurité (sans promotion)',
        marketing_consent: 'Newsletter ou offre que vos destinataires ont accepté de recevoir',
        marketing_similar: 'Offre à vos clients sans consentement préalable (produits analogues)',
        cart: 'Relance de panier abandonné'
      },
      purposeLabel: 'À quoi vous servent les ouvertures mesurées ?',
      purposeHint: "Le code ne permet pas de le savoir : la réponse dépend de vous. Cochez tout ce que votre équipe fait des ouvertures, y compris les règles automatiques de votre outil d'envoi.",
      purposes: {
        campaign: "Mesurer les taux d'ouverture pour améliorer vos campagnes",
        stats: "Suivre les taux d'ouverture globaux pour la délivrabilité, sans rien conserver par personne",
        profiling: 'Établir des profils ou cibler les personnes ailleurs',
        fraud: 'Détecter des ouvertures suspectes',
        deliverability: 'Arrêter ou espacer les envois aux personnes inactives',
        authentication: 'Sécuriser une connexion',
        legal: "Montrer qu'un message légalement obligatoire a été ouvert"
      },
      minLabel: 'Conservez-vous uniquement le jour de la dernière ouverture ?',
      minHint: "Cette question concerne la France. Sans l'heure, l'adresse IP, les informations sur l'appareil ni l'historique des ouvertures précédentes.",
      yes: 'Oui', no: 'Non', unsure: 'Je ne sais pas',
      check: 'Vérifier mon e-mail',
      found: { none: 'Aucun pixel de suivi trouvé dans votre e-mail', one: '1 pixel de suivi trouvé dans votre e-mail', many: '{n} pixels de suivi trouvés dans votre e-mail' },
      noneNote: "L'outil cherche des formes connues et peut donc manquer un pixel inhabituel. Certains outils n'ajoutent le pixel qu'à l'envoi : vérifiez une campagne reçue, pas votre modèle.",
      errors: { no_html: "Aucun HTML trouvé. Collez le code source de votre e-mail plutôt que le texte visible." },
      verdict: { consent: 'Consentement probablement nécessaire', exempt: 'Consentement probablement non nécessaire', depends: 'Informations à compléter', unstated: "Finalité à préciser d'abord" },
      unstated: "Cochez l'usage que vous faites des ouvertures pour obtenir une réponse. Sans finalité définie, rien ne permet d'appliquer une exemption.",
      rules: {
        fr: {
          reasons: {
            campaign: "Mesurer les taux d'ouverture pour améliorer les campagnes nécessite un consentement, quel que soit le type d'e-mail. Exception : des données déjà collectées avec un consentement ou une exemption peuvent être réutilisées pour des statistiques globales une fois réellement anonymisées.",
            profiling: "Le profilage et le ciblage nécessitent un consentement, quel que soit le type d'e-mail.",
            fraud: "La détection d'ouvertures suspectes ne fait pas partie des exemptions : elle nécessite un consentement.",
            auth_ok: 'Un pixel utilisé uniquement pour sécuriser une connexion est exempté, si vous ne conservez que le jour de la dernière ouverture.',
            auth_type: "L'exemption ne vaut que pour un e-mail lié à une connexion. Choisissez le type d'e-mail.",
            auth_no: "L'exemption de sécurité ne concerne que les e-mails de connexion, pas ce type d'e-mail.",
            deliv_ok: "Cet usage est exempté si vous pouvez montrer qu'il sert réellement à arrêter ou à espacer les envois aux personnes inactives.",
            deliv_check: "Cet usage n'est exempté que pour un e-mail demandé par la personne, et si vous ne conservez que le jour de la dernière ouverture. Répondez aux deux questions ci-dessus.",
            deliv_data: "L'exemption ne permet de conserver que le jour de la dernière ouverture. Au-delà, un consentement est nécessaire.",
            deliv_similar: "Une offre envoyée sans consentement préalable n'est pas un e-mail demandé par la personne : l'exemption ne s'applique pas.",
            deliv_cart: "La CNIL ne considère pas une relance de panier abandonné comme un e-mail demandé par la personne : l'exemption ne s'applique pas.",
            stats: "Les taux d'ouverture globaux ne font pas partie des exemptions : leur mesure nécessite un consentement. Des données déjà collectées avec un consentement ou une exemption peuvent servir à des totaux une fois réellement anonymisées.",
            legal_ok: "Un pixel qui aide à montrer que vous avez transmis une information légalement requise peut être exempté, si vous ne conservez que le jour de la dernière ouverture. L'e-mail doit avoir pour seul objet d'informer.",
            legal_check: "Cet usage peut être exempté, mais seulement si vous ne conservez que le jour de la dernière ouverture. Répondez à la question ci-dessus.",
            legal_data: "L'exemption ne permet de conserver que le jour de la dernière ouverture. Au-delà, un consentement est nécessaire.",
            legal_type: "Ceci ne vaut que pour un e-mail que la loi vous oblige à envoyer. Choisissez le type d'e-mail.",
            legal_no: "Une offre ou une relance d'achat n'est pas un message légalement obligatoire : l'exemption ne s'applique pas."
          },
          refs: { campaign: 'recommandation, section 3.1 ; FAQ, question 6', profiling: 'recommandation, section 3.1', fraud: 'recommandation, section 3.1 ; FAQ, question 13', auth_ok: 'recommandation, section 3.2 ; FAQ, question 12', auth_type: 'recommandation, section 3.2', auth_no: 'recommandation, section 3.2', deliv_ok: 'recommandation, section 3.2 ; FAQ, question 5', deliv_check: 'recommandation, section 3.2 ; FAQ, question 5', deliv_data: 'recommandation, section 3.2 ; FAQ, question 7', deliv_similar: 'FAQ, question 15', deliv_cart: 'FAQ, question 16', stats: 'recommandation, section 3.1 ; FAQ, question 6', legal_ok: 'recommandation, section 3.2 ; FAQ, question 16', legal_check: 'recommandation, section 3.2 ; FAQ, question 16', legal_data: 'recommandation, section 3.2 ; FAQ, question 7', legal_type: 'recommandation, section 3.2', legal_no: 'recommandation, section 3.2' }
        },
        it: {
          reasons: {
            campaign: "Mesurer les ouvertures personne par personne pour évaluer ou améliorer les campagnes nécessite un consentement. Le consentement à recevoir des offres peut le couvrir, si la demande est neutre et n'exerce aucune pression.",
            stats_ok: "Les taux d'ouverture globaux peuvent se passer de consentement s'ils servent à la délivrabilité ou à la lutte contre le spam et si personne ne peut être identifié : le même pixel pour tous, avec une adresse IP et des données d'appareil anonymisées. L'évaluation des campagnes n'est pas citée comme motif.",
            stats_personal: "Les taux d'ouverture globaux ne se passent de consentement que si personne ne peut être identifié. L'adresse de ce pixel semble contenir un identifiant personnel : vérifiez auprès de votre outil d'envoi. L'autorité suggère le même pixel pour tous.",
            profiling: 'Déduire des goûts ou établir des profils commerciaux nécessite un consentement.',
            fraud: 'Les lignes directrices ne citent pas cet usage. Tout ce qui sort des exemptions listées nécessite un consentement.',
            deliverability: "Arrêter ou espacer les envois parce qu'une personne n'ouvre pas les e-mails nécessite un consentement, quel que soit le type d'e-mail. C'est plus strict qu'en France.",
            auth_ok: "Un pixel utilisé uniquement pour sécuriser une connexion, l'activation d'un compte ou un changement de mot de passe est exempté.",
            auth_type: "L'exemption ne vaut que pour un e-mail lié à une connexion. Choisissez le type d'e-mail.",
            auth_no: "L'exemption de sécurité ne concerne que les e-mails de connexion, pas ce type d'e-mail.",
            legal_ok: "Un message que la loi vous oblige à envoyer est exempté lorsqu'il importe que la personne l'ait réellement vu : incident de sécurité, modification de contrat ou échéance de paiement, par exemple. Les simples confirmations de commande ne sont pas citées : vérifiez ce cas.",
            legal_type: "Ceci ne vaut que pour un message que la loi vous oblige à envoyer. Choisissez le type d'e-mail.",
            legal_no: "Une offre ou une relance d'achat n'est pas un message légalement obligatoire : l'exemption ne s'applique pas."
          },
          refs: { campaign: 'lignes directrices, section 6', stats_ok: 'lignes directrices, section 5', stats_personal: 'lignes directrices, section 5', profiling: 'lignes directrices, section 6', fraud: 'lignes directrices, sections 5 et 6', deliverability: 'lignes directrices, section 6', auth_ok: 'lignes directrices, section 5', auth_type: 'lignes directrices, section 5', auth_no: 'lignes directrices, sections 5 et 6', legal_ok: 'lignes directrices, section 5', legal_type: 'lignes directrices, section 5', legal_no: 'lignes directrices, sections 5 et 6' }
        }
      },
      source: 'Source : {ref}',
      groups: { pixel: 'Pixels de suivi', possible: 'Images minuscules à vérifier', personalised: 'Images visibles à adresse personnelle' },
      groupNotes: {
        possible: "Elles servent peut-être seulement à la mise en page. Posez la question à votre outil d'envoi.",
        personalised: "L'adresse de ces images semble changer pour chaque personne : leur chargement pourrait aussi révéler une ouverture."
      },
      why: { tiny: 'minuscule', hidden: 'masquée', email: 'contient une adresse e-mail', identifier: 'contient ce qui ressemble à un identifiant personnel', file: "a une adresse d'apparence aléatoire", tool: 'ressemble à {tool}', outlookOnly: 'Outlook uniquement', count: 'présente {n} fois' },
      also: 'Autres points vérifiés',
      links: 'Dans votre e-mail, {p} liens sur {t} semblent propres au destinataire. Cette vérification porte sur les pixels, pas sur les liens, mais les règles sur les traceurs et les données personnelles leur restent applicables.',
      noLinks: 'Aucun lien ne semble propre au destinataire.',
      choiceYes: 'Votre e-mail semble contenir un lien pour refuser le suivi des ouvertures.',
      choiceNo: "Aucun lien pour refuser le suivi des ouvertures n'a été trouvé dans votre e-mail. Le lien de désabonnement est un choix différent.",
      choiceBy: { fr: "France : la CNIL en recommande un en bas de chaque e-mail lorsqu'un pixel nécessite un consentement.", it: "Italie : chacun doit pouvoir refuser uniquement le suivi et continuer à recevoir les e-mails. Les lignes directrices suggèrent un lien en bas de l'e-mail vers une page de préférences." },
      inform: "Italie : vous devez informer les personnes du pixel à l'avance, même sans consentement nécessaire (lignes directrices, section 4). La date limite de mise en conformité était le 29 octobre 2026.",
      limits: "Il s'agit d'une première vérification, pas d'un avis juridique, et elle ne certifie pas la conformité de votre suivi. Elle ne contrôle pas la façon dont vous recueillez ou enregistrez le consentement. Faites confirmer le résultat par votre délégué à la protection des données ou un avocat. Le résultat vaut pour tous les pixels trouvés et dépend de vos réponses. Si plusieurs usages sont cochés, un seul usage soumis au consentement suffit pour que le pixel le soit.",
      hiddenIds: 'Les parties personnelles des adresses sont remplacées par *** pour que vous puissiez partager ce résultat avec votre équipe.',
      read: { fr: 'Lire la recommandation de la CNIL', it: 'Lire les lignes directrices du Garante (en italien)' }
    }
  };
});
