const raw=[
['follow up on','Phrasal verbs','Check the progress of something.','I need to follow up on the outstanding invoices.'],
['figure out','Phrasal verbs','Understand or find an answer.','We need to figure out why the totals differ.'],
['look into','Phrasal verbs','Investigate a situation.','I will look into the issue tomorrow.'],
['bring up','Phrasal verbs','Introduce a topic in a conversation.','She brought up a concern during the meeting.'],
['carry out','Phrasal verbs','Perform or complete a task.','We carried out a cash count.'],
['put off','Phrasal verbs','Delay something until later.','We had to put off the meeting.'],
['get along with','Phrasal verbs','Have a good relationship with someone.','I get along with my colleagues.'],
['run out of','Phrasal verbs','Have none of something left.','We have run out of printer paper.'],
['hand over','Phrasal verbs','Transfer responsibility or possession.','Please hand over the documents before leaving.'],
['on the same page','Idioms','Share the same understanding.','Let us make sure we are on the same page.'],
['call it a day','Idioms','Stop working for the day.','We finished the report and called it a day.'],
['a piece of cake','Idioms','Something very easy.','The last exercise was a piece of cake.'],
['get the ball rolling','Idioms','Start an activity or process.','Let us get the ball rolling on this project.'],
['under the weather','Idioms','Feeling slightly ill.','She was feeling under the weather.'],
['meet a deadline','Business English','Finish something by the required date.','The team worked together to meet the deadline.'],
['keep me posted','Business English','Continue to give me updates.','Please keep me posted on the delivery.'],
['raise a concern','Business English','Express a worry about something.','I would like to raise a concern about the budget.'],
['reach out','Business English','Contact someone to communicate.','Feel free to reach out if you have questions.'],
['take into account','Business English','Consider a fact when deciding.','We must take transport costs into account.'],
['cash reconciliation','Finance','Comparing cash records with actual cash.','The cash reconciliation revealed no discrepancy.'],
['supporting documents','Finance','Records that provide evidence of a transaction.','Every payment requires supporting documents.'],
['outstanding balance','Finance','An amount that still needs to be paid or resolved.','Please check the outstanding balance.'],
['budget variance','Finance','The difference between planned and actual expenditure.','We explained the budget variance in the report.'],
['purchase order','Logistics','A formal document requesting goods or services.','The supplier received the purchase order.'],
['stocktake','Logistics','A count of items held in stock.','We completed the monthly stocktake.'],
['lead time','Logistics','Time between placing an order and receiving it.','The lead time is two weeks.'],
['make up your mind','Everyday English','Decide what you want to do.','Have you made up your mind yet?'],
['take your time','Everyday English','Do something without rushing.','Take your time to read the instructions.'],
['it depends','Everyday English','The answer changes according to the situation.','It depends on the weather.'],
['as long as','Connectors','Provided that a condition is met.','You can join as long as you register first.'],
['even though','Connectors','Despite the fact that.','Even though it was raining, we arrived on time.'],
['in addition to','Connectors','As well as something else.','In addition to English, she speaks French.'],
['whereas','Connectors','Used to contrast two facts.','Cash is available immediately, whereas transfers take time.'],
['keep track of','Phrasal verbs','Monitor or record changes.','I keep track of advances in a spreadsheet.'],
['get back to','Phrasal verbs','Reply to someone later.','I will get back to you after the meeting.'],
['make a difference','Idioms','Have a meaningful effect.','Small improvements can make a difference.']
];
const french=[
  [
    "Vérifier l’avancement de quelque chose, en assurer le suivi.",
    "Je dois faire le suivi des factures en attente."
  ],
  [
    "Comprendre quelque chose ou trouver une réponse.",
    "Nous devons comprendre pourquoi les totaux sont différents."
  ],
  [
    "Examiner une situation pour en savoir davantage.",
    "Je vais examiner le problème demain."
  ],
  [
    "Aborder un sujet au cours d’une conversation.",
    "Elle a soulevé une préoccupation pendant la réunion."
  ],
  [
    "Exécuter ou accomplir une tâche.",
    "Nous avons effectué un contrôle de caisse."
  ],
  [
    "Reporter quelque chose à plus tard.",
    "Nous avons dû reporter la réunion."
  ],
  [
    "Bien s’entendre avec quelqu’un.",
    "Je m’entends bien avec mes collègues."
  ],
  [
    "Ne plus avoir quelque chose en réserve.",
    "Nous n’avons plus de papier pour l’imprimante."
  ],
  [
    "Transférer une responsabilité ou remettre quelque chose à quelqu’un.",
    "Merci de remettre les documents avant de partir."
  ],
  [
    "Avoir la même compréhension d’une situation, être d’accord.",
    "Assurons-nous que nous sommes sur la même longueur d’onde."
  ],
  [
    "Arrêter de travailler pour la journée.",
    "Nous avons terminé le rapport et arrêté de travailler pour la journée."
  ],
  [
    "Quelque chose de très facile.",
    "Le dernier exercice était un jeu d’enfant."
  ],
  [
    "Lancer une activité ou un processus.",
    "Commençons à travailler sur ce projet."
  ],
  [
    "Se sentir un peu malade.",
    "Elle ne se sentait pas très bien."
  ],
  [
    "Terminer quelque chose dans le délai fixé.",
    "L’équipe a travaillé ensemble pour respecter le délai."
  ],
  [
    "Continuer à tenir quelqu’un informé.",
    "Merci de me tenir au courant de la livraison."
  ],
  [
    "Exprimer une préoccupation à propos de quelque chose.",
    "J’aimerais soulever une préoccupation concernant le budget."
  ],
  [
    "Prendre contact avec quelqu’un.",
    "N’hésitez pas à me contacter si vous avez des questions."
  ],
  [
    "Tenir compte d’un élément avant de prendre une décision.",
    "Nous devons tenir compte des coûts de transport."
  ],
  [
    "Comparer le solde comptable de la caisse avec les espèces réellement disponibles.",
    "Le rapprochement de caisse n’a révélé aucun écart."
  ],
  [
    "Documents servant à justifier une opération.",
    "Chaque paiement nécessite des pièces justificatives."
  ],
  [
    "Montant qui reste à payer ou à régulariser.",
    "Merci de vérifier le solde restant dû."
  ],
  [
    "Écart entre les dépenses prévues et les dépenses réelles.",
    "Nous avons expliqué l’écart budgétaire dans le rapport."
  ],
  [
    "Document officiel servant à commander des biens ou des services.",
    "Le fournisseur a reçu le bon de commande."
  ],
  [
    "Comptage des articles disponibles en stock.",
    "Nous avons terminé l’inventaire mensuel."
  ],
  [
    "Délai entre le passage d’une commande et sa réception.",
    "Le délai de livraison est de deux semaines."
  ],
  [
    "Prendre une décision sur ce que l’on veut faire.",
    "As-tu déjà pris ta décision ?"
  ],
  [
    "Faire quelque chose sans se presser.",
    "Prends ton temps pour lire les instructions."
  ],
  [
    "La réponse varie selon la situation.",
    "Cela dépend de la météo."
  ],
  [
    "À condition qu’une condition soit remplie.",
    "Tu peux participer à condition de t’inscrire d’abord."
  ],
  [
    "Bien que ; malgré le fait que.",
    "Même s’il pleuvait, nous sommes arrivés à l’heure."
  ],
  [
    "En plus de quelque chose d’autre.",
    "En plus de l’anglais, elle parle français."
  ],
  [
    "Sert à opposer deux faits ou situations : tandis que, alors que.",
    "Les espèces sont disponibles immédiatement, tandis que les virements prennent du temps."
  ],
  [
    "Suivre ou consigner l’évolution de quelque chose.",
    "Je suis les avances dans un tableur."
  ],
  [
    "Répondre à quelqu’un ultérieurement.",
    "Je te répondrai après la réunion."
  ],
  [
    "Avoir un effet significatif, changer les choses.",
    "De petites améliorations peuvent faire la différence."
  ]
];
const words=raw.map((r,i)=>({id:'ep'+i,term:r[0],cat:r[1],definition:r[2],example:r[3],definitionFr:french[i][0],exampleFr:french[i][1]}));

// Additional B1–B2 curriculum; stable IDs, original recordings remain unchanged.
const additional=[
  [
    "ask for",
    "Everyday English",
    "Request something.",
    "Can I ask for some help?",
    "Demander quelque chose.",
    "Puis-je demander un peu d’aide ?"
  ],
  [
    "check in with",
    "Phrasal verbs",
    "Contact someone to see how they are doing.",
    "I will check in with you next week.",
    "Prendre des nouvelles de quelqu’un.",
    "Je prendrai de tes nouvelles la semaine prochaine."
  ],
  [
    "show up",
    "Phrasal verbs",
    "Arrive or appear somewhere.",
    "Everyone showed up on time.",
    "Arriver ou se présenter quelque part.",
    "Tout le monde est arrivé à l’heure."
  ],
  [
    "pick up",
    "Phrasal verbs",
    "Collect someone or something.",
    "I will pick up the documents this afternoon.",
    "Récupérer quelqu’un ou quelque chose.",
    "Je récupérerai les documents cet après-midi."
  ],
  [
    "drop off",
    "Phrasal verbs",
    "Deliver someone or something to a place.",
    "Can you drop off the package at the office?",
    "Déposer quelqu’un ou quelque chose à un endroit.",
    "Peux-tu déposer le colis au bureau ?"
  ],
  [
    "fill in",
    "Phrasal verbs",
    "Complete a form or a blank space.",
    "Please fill in the registration form.",
    "Remplir un formulaire ou un espace vide.",
    "Merci de remplir le formulaire d’inscription."
  ],
  [
    "find out",
    "Phrasal verbs",
    "Discover information or learn a fact.",
    "I want to find out what happened.",
    "Découvrir une information ou un fait.",
    "Je veux découvrir ce qui s’est passé."
  ],
  [
    "turn down",
    "Phrasal verbs",
    "Refuse an offer or request.",
    "She turned down the offer politely.",
    "Refuser une offre ou une demande.",
    "Elle a refusé poliment l’offre."
  ],
  [
    "set up",
    "Phrasal verbs",
    "Arrange or prepare something for use.",
    "We need to set up the meeting room.",
    "Mettre en place ou préparer quelque chose.",
    "Nous devons préparer la salle de réunion."
  ],
  [
    "come across",
    "Phrasal verbs",
    "Find something by chance.",
    "I came across an interesting article.",
    "Trouver quelque chose par hasard.",
    "Je suis tombé sur un article intéressant."
  ],
  [
    "go over",
    "Phrasal verbs",
    "Review or examine something carefully.",
    "Let us go over the figures together.",
    "Revoir ou examiner quelque chose attentivement.",
    "Revoyons les chiffres ensemble."
  ],
  [
    "deal with",
    "Phrasal verbs",
    "Handle a problem or situation.",
    "He knows how to deal with complaints.",
    "Gérer un problème ou une situation.",
    "Il sait comment traiter les réclamations."
  ],
  [
    "work out",
    "Phrasal verbs",
    "Find a solution or reach a result.",
    "We worked out a solution to the problem.",
    "Trouver une solution ou parvenir à un résultat.",
    "Nous avons trouvé une solution au problème."
  ],
  [
    "sort out",
    "Phrasal verbs",
    "Organize or resolve a problem.",
    "I need to sort out these files.",
    "Mettre de l’ordre ou résoudre un problème.",
    "Je dois mettre de l’ordre dans ces dossiers."
  ],
  [
    "look forward to",
    "Phrasal verbs",
    "Feel pleased about a future event.",
    "I look forward to meeting you.",
    "Attendre avec plaisir un événement futur.",
    "J’ai hâte de vous rencontrer."
  ],
  [
    "take over",
    "Phrasal verbs",
    "Assume control or responsibility from someone.",
    "She will take over the task on Monday.",
    "Reprendre le contrôle ou la responsabilité d’une tâche.",
    "Elle reprendra la tâche lundi."
  ],
  [
    "point out",
    "Phrasal verbs",
    "Draw attention to a fact or detail.",
    "He pointed out a mistake in the report.",
    "Attirer l’attention sur un fait ou un détail.",
    "Il a signalé une erreur dans le rapport."
  ],
  [
    "come up with",
    "Phrasal verbs",
    "Think of an idea or solution.",
    "We came up with a better plan.",
    "Trouver une idée ou une solution.",
    "Nous avons trouvé un meilleur plan."
  ],
  [
    "get used to",
    "Everyday English",
    "Become familiar with something new.",
    "I am getting used to my new schedule.",
    "S’habituer à quelque chose de nouveau.",
    "Je m’habitue à mon nouvel emploi du temps."
  ],
  [
    "be supposed to",
    "Everyday English",
    "Be expected or required to do something.",
    "We are supposed to arrive before nine.",
    "Être censé faire quelque chose.",
    "Nous sommes censés arriver avant neuf heures."
  ],
  [
    "would rather",
    "Everyday English",
    "Prefer one option to another.",
    "I would rather stay at home tonight.",
    "Préférer une option à une autre.",
    "Je préférerais rester à la maison ce soir."
  ],
  [
    "take care of",
    "Everyday English",
    "Look after someone or handle a task.",
    "I will take care of the arrangements.",
    "S’occuper de quelqu’un ou d’une tâche.",
    "Je m’occuperai des préparatifs."
  ],
  [
    "make sure",
    "Everyday English",
    "Check that something is true or done.",
    "Make sure the door is locked.",
    "S’assurer que quelque chose est vrai ou fait.",
    "Assure-toi que la porte est verrouillée."
  ],
  [
    "by the way",
    "Everyday English",
    "Introduce a different or additional topic.",
    "By the way, have you read the email?",
    "Au fait ; introduire un autre sujet.",
    "Au fait, as-tu lu le courriel ?"
  ],
  [
    "in the meantime",
    "Connectors",
    "During the time before another event.",
    "In the meantime, we can prepare the documents.",
    "En attendant ; pendant ce temps.",
    "En attendant, nous pouvons préparer les documents."
  ],
  [
    "so far",
    "Connectors",
    "Up to the present moment.",
    "So far, everything has gone well.",
    "Jusqu’à présent.",
    "Jusqu’à présent, tout s’est bien passé."
  ],
  [
    "at least",
    "Connectors",
    "Not less than a stated amount or minimum.",
    "The meeting will take at least an hour.",
    "Au moins.",
    "La réunion durera au moins une heure."
  ],
  [
    "unless",
    "Connectors",
    "Except if something happens.",
    "We will leave unless it starts raining.",
    "À moins que ; sauf si.",
    "Nous partirons à moins qu’il ne commence à pleuvoir."
  ],
  [
    "therefore",
    "Connectors",
    "For that reason; as a result.",
    "The road was closed; therefore, we took another route.",
    "Par conséquent.",
    "La route était fermée ; par conséquent, nous avons pris un autre itinéraire."
  ],
  [
    "however",
    "Connectors",
    "Introduce a contrasting fact or idea.",
    "The task is difficult. However, we can finish it.",
    "Cependant ; toutefois.",
    "La tâche est difficile. Cependant, nous pouvons la terminer."
  ],
  [
    "in order to",
    "Connectors",
    "With the purpose of doing something.",
    "We left early in order to avoid traffic.",
    "Afin de faire quelque chose.",
    "Nous sommes partis tôt afin d’éviter les embouteillages."
  ],
  [
    "despite",
    "Connectors",
    "Without being prevented by something.",
    "Despite the delay, the meeting went well.",
    "Malgré quelque chose.",
    "Malgré le retard, la réunion s’est bien passée."
  ],
  [
    "instead of",
    "Connectors",
    "In place of something else.",
    "Let us walk instead of taking a taxi.",
    "Au lieu de quelque chose.",
    "Marchons au lieu de prendre un taxi."
  ],
  [
    "as a result",
    "Connectors",
    "Because of a previous event or action.",
    "It rained heavily. As a result, the road was flooded.",
    "En conséquence.",
    "Il a beaucoup plu. En conséquence, la route a été inondée."
  ],
  [
    "for instance",
    "Connectors",
    "Introduce a specific example.",
    "Some costs vary, for instance, transport.",
    "Par exemple.",
    "Certains coûts varient, par exemple le transport."
  ],
  [
    "on behalf of",
    "Business English",
    "Represent someone or an organization.",
    "I am writing on behalf of the team.",
    "Au nom de quelqu’un ou d’une organisation.",
    "J’écris au nom de l’équipe."
  ],
  [
    "get in touch",
    "Business English",
    "Communicate with someone.",
    "Please get in touch if you need assistance.",
    "Prendre contact avec quelqu’un.",
    "Contactez-nous si vous avez besoin d’aide."
  ],
  [
    "schedule a meeting",
    "Business English",
    "Arrange a time for a meeting.",
    "Can we schedule a meeting for Tuesday?",
    "Planifier une réunion.",
    "Pouvons-nous planifier une réunion pour mardi ?"
  ],
  [
    "send a reminder",
    "Business English",
    "Send a message to help someone remember.",
    "I sent a reminder about the deadline.",
    "Envoyer un rappel.",
    "J’ai envoyé un rappel concernant l’échéance."
  ],
  [
    "provide an update",
    "Business English",
    "Give recent information about progress.",
    "Could you provide an update on the project?",
    "Donner des nouvelles sur l’avancement.",
    "Pourriez-vous donner des nouvelles du projet ?"
  ],
  [
    "make a decision",
    "Business English",
    "Choose a course of action.",
    "We need to make a decision today.",
    "Prendre une décision.",
    "Nous devons prendre une décision aujourd’hui."
  ],
  [
    "take responsibility",
    "Business English",
    "Accept a duty or accountability for something.",
    "She took responsibility for the mistake.",
    "Assumer la responsabilité de quelque chose.",
    "Elle a assumé la responsabilité de l’erreur."
  ],
  [
    "request approval",
    "Business English",
    "Ask for official permission.",
    "We must request approval before starting.",
    "Demander une autorisation officielle.",
    "Nous devons demander une autorisation avant de commencer."
  ],
  [
    "confirm receipt",
    "Business English",
    "State that something has been received.",
    "Please confirm receipt of the attachment.",
    "Confirmer la réception de quelque chose.",
    "Merci de confirmer la réception de la pièce jointe."
  ],
  [
    "attach a file",
    "Business English",
    "Add a document to a message.",
    "I have attached the report to this email.",
    "Joindre un fichier.",
    "J’ai joint le rapport à ce courriel."
  ],
  [
    "submit a report",
    "Business English",
    "Send a report for review or official use.",
    "We must submit the report by Friday.",
    "Soumettre un rapport.",
    "Nous devons soumettre le rapport d’ici vendredi."
  ],
  [
    "address an issue",
    "Business English",
    "Take action to resolve a problem.",
    "The team addressed the issue immediately.",
    "Traiter un problème.",
    "L’équipe a immédiatement traité le problème."
  ],
  [
    "meet expectations",
    "Business English",
    "Achieve the standard someone expects.",
    "The service met our expectations.",
    "Répondre aux attentes.",
    "Le service a répondu à nos attentes."
  ],
  [
    "make arrangements",
    "Business English",
    "Organize practical details in advance.",
    "We made arrangements for the workshop.",
    "Organiser les aspects pratiques à l’avance.",
    "Nous avons pris les dispositions nécessaires pour l’atelier."
  ],
  [
    "keep a record",
    "Business English",
    "Store information for later reference.",
    "Keep a record of all requests.",
    "Conserver une trace des informations.",
    "Conserve une trace de toutes les demandes."
  ],
  [
    "invoice",
    "Finance",
    "A document stating the amount owed for goods or services.",
    "The supplier sent an invoice yesterday.",
    "Facture indiquant le montant dû pour des biens ou services.",
    "Le fournisseur a envoyé une facture hier."
  ],
  [
    "receipt",
    "Finance",
    "A document confirming that money has been received.",
    "Please keep the receipt for your records.",
    "Reçu confirmant qu’un paiement a été effectué.",
    "Garde le reçu dans tes dossiers."
  ],
  [
    "reimburse",
    "Finance",
    "Pay someone back for an expense.",
    "The organization reimbursed the travel costs.",
    "Rembourser une dépense à quelqu’un.",
    "L’organisation a remboursé les frais de déplacement."
  ],
  [
    "advance payment",
    "Finance",
    "Money paid before an expense or service is completed.",
    "The driver received an advance payment.",
    "Avance versée avant la réalisation d’une dépense ou d’un service.",
    "Le chauffeur a reçu une avance."
  ],
  [
    "settle an advance",
    "Finance",
    "Account for expenses and return any unused balance.",
    "She settled her advance after the trip.",
    "Justifier les dépenses d’une avance et restituer le solde inutilisé.",
    "Elle a apuré son avance après le déplacement."
  ],
  [
    "cash flow",
    "Finance",
    "The movement of money into and out of an organization.",
    "We monitor cash flow every week.",
    "Flux de trésorerie : entrées et sorties d’argent d’une organisation.",
    "Nous suivons les flux de trésorerie chaque semaine."
  ],
  [
    "bank statement",
    "Finance",
    "A bank's record of account transactions.",
    "The accountant checked the bank statement.",
    "Relevé bancaire des opérations d’un compte.",
    "Le comptable a vérifié le relevé bancaire."
  ],
  [
    "bank reconciliation",
    "Finance",
    "Comparing accounting records with bank statements.",
    "We perform bank reconciliation every month.",
    "Rapprochement des écritures comptables et des relevés bancaires.",
    "Nous effectuons le rapprochement bancaire chaque mois."
  ],
  [
    "exchange rate",
    "Finance",
    "The value of one currency in terms of another.",
    "The exchange rate changed this morning.",
    "Taux de change entre deux monnaies.",
    "Le taux de change a changé ce matin."
  ],
  [
    "expenditure",
    "Finance",
    "Money spent by a person or organization.",
    "All expenditure must be documented.",
    "Dépenses effectuées par une personne ou une organisation.",
    "Toute dépense doit être justifiée."
  ],
  [
    "eligible expense",
    "Finance",
    "A cost that meets the applicable funding rules.",
    "Check whether this is an eligible expense.",
    "Dépense conforme aux règles de financement applicables.",
    "Vérifie si cette dépense est éligible."
  ],
  [
    "financial discrepancy",
    "Finance",
    "A difference between amounts that should match.",
    "We identified a financial discrepancy.",
    "Écart entre des montants qui devraient correspondre.",
    "Nous avons identifié un écart financier."
  ],
  [
    "audit trail",
    "Finance",
    "A record that allows a transaction to be traced.",
    "Keep a clear audit trail for every payment.",
    "Piste d’audit permettant de retracer une opération.",
    "Conserve une piste d’audit claire pour chaque paiement."
  ],
  [
    "internal control",
    "Finance",
    "A procedure designed to reduce errors or risks.",
    "Internal controls help protect funds.",
    "Procédure interne destinée à réduire les erreurs ou les risques.",
    "Les contrôles internes contribuent à protéger les fonds."
  ],
  [
    "budget allocation",
    "Finance",
    "Money assigned to a specific activity or purpose.",
    "The budget allocation covers training costs.",
    "Montant budgétaire affecté à une activité ou à un objectif.",
    "L’allocation budgétaire couvre les frais de formation."
  ],
  [
    "cost estimate",
    "Finance",
    "An approximate calculation of expected costs.",
    "We prepared a cost estimate for the activity.",
    "Estimation approximative des coûts prévus.",
    "Nous avons préparé une estimation des coûts de l’activité."
  ],
  [
    "supplier quotation",
    "Logistics",
    "A supplier's proposed price for goods or services.",
    "We requested three supplier quotations.",
    "Offre de prix d’un fournisseur pour des biens ou services.",
    "Nous avons demandé trois offres de prix."
  ],
  [
    "procurement process",
    "Logistics",
    "The steps involved in obtaining goods or services.",
    "The procurement process must be transparent.",
    "Ensemble des étapes d’acquisition de biens ou services.",
    "Le processus d’achat doit être transparent."
  ],
  [
    "delivery note",
    "Logistics",
    "A document listing goods delivered.",
    "Please sign the delivery note after checking the items.",
    "Bon de livraison énumérant les marchandises livrées.",
    "Merci de signer le bon de livraison après avoir vérifié les articles."
  ],
  [
    "stock level",
    "Logistics",
    "The quantity of an item currently held in stock.",
    "We check the stock level every week.",
    "Quantité d’un article actuellement disponible en stock.",
    "Nous vérifions le niveau de stock chaque semaine."
  ],
  [
    "reorder point",
    "Logistics",
    "The stock level at which a new order should be placed.",
    "We have reached the reorder point for paper.",
    "Seuil de stock auquel il faut passer une nouvelle commande.",
    "Nous avons atteint le seuil de réapprovisionnement du papier."
  ],
  [
    "inventory record",
    "Logistics",
    "A document showing items and quantities in stock.",
    "Update the inventory record after each delivery.",
    "Document indiquant les articles et quantités en stock.",
    "Mets à jour la fiche de stock après chaque livraison."
  ],
  [
    "goods received",
    "Logistics",
    "Items that have been delivered and accepted.",
    "Record the goods received in the system.",
    "Biens livrés et réceptionnés.",
    "Enregistre les biens réceptionnés dans le système."
  ],
  [
    "vehicle logbook",
    "Logistics",
    "A record of vehicle trips and use.",
    "The driver updated the vehicle logbook.",
    "Carnet de bord retraçant les déplacements d’un véhicule.",
    "Le chauffeur a mis à jour le carnet de bord."
  ],
  [
    "fuel consumption",
    "Logistics",
    "The amount of fuel used over a period or distance.",
    "We monitor fuel consumption each month.",
    "Quantité de carburant utilisée sur une période ou une distance.",
    "Nous suivons la consommation de carburant chaque mois."
  ],
  [
    "maintenance schedule",
    "Logistics",
    "A plan for regular equipment servicing.",
    "Follow the maintenance schedule for the vehicle.",
    "Plan d’entretien régulier d’un équipement.",
    "Respecte le calendrier d’entretien du véhicule."
  ],
  [
    "terms of reference",
    "Project English",
    "A document defining the purpose, scope and tasks of an assignment.",
    "The consultant reviewed the terms of reference.",
    "Document précisant l’objectif, le périmètre et les tâches d’une mission.",
    "Le consultant a examiné les termes de référence."
  ],
  [
    "work plan",
    "Project English",
    "A plan listing activities, timing and responsibilities.",
    "We updated the work plan for next month.",
    "Plan présentant les activités, le calendrier et les responsabilités.",
    "Nous avons actualisé le plan de travail du mois prochain."
  ],
  [
    "milestone",
    "Project English",
    "An important point or achievement in a project.",
    "The team reached its first milestone.",
    "Étape importante ou réalisation clé d’un projet.",
    "L’équipe a atteint sa première étape clé."
  ],
  [
    "deliverable",
    "Project English",
    "A specific output that must be completed and provided.",
    "The final report is a project deliverable.",
    "Résultat concret à produire et à remettre.",
    "Le rapport final est un livrable du projet."
  ],
  [
    "stakeholder",
    "Project English",
    "A person or group affected by or interested in a project.",
    "We consulted the main stakeholders.",
    "Personne ou groupe concerné par un projet.",
    "Nous avons consulté les principales parties prenantes."
  ],
  [
    "monitor progress",
    "Project English",
    "Regularly check how an activity is advancing.",
    "We monitor progress against the work plan.",
    "Suivre régulièrement l’avancement d’une activité.",
    "Nous suivons l’avancement par rapport au plan de travail."
  ],
  [
    "identify a risk",
    "Project English",
    "Recognize a possible problem before it occurs.",
    "The team identified a risk of delays.",
    "Repérer un risque avant qu’il ne se concrétise.",
    "L’équipe a identifié un risque de retard."
  ],
  [
    "mitigate a risk",
    "Project English",
    "Take action to reduce a risk or its impact.",
    "We planned extra time to mitigate the risk.",
    "Prendre des mesures pour réduire un risque ou ses conséquences.",
    "Nous avons prévu du temps supplémentaire pour atténuer le risque."
  ],
  [
    "achieve an objective",
    "Project English",
    "Succeed in reaching a planned goal.",
    "The activity helped us achieve our objective.",
    "Atteindre un objectif prévu.",
    "L’activité nous a aidés à atteindre notre objectif."
  ],
  [
    "lessons learned",
    "Project English",
    "Useful knowledge gained from experience.",
    "We discussed the lessons learned after the workshop.",
    "Enseignements tirés d’une expérience.",
    "Nous avons discuté des enseignements tirés après l’atelier."
  ],
  [
    "outcome",
    "Project English",
    "A change or result produced by an activity.",
    "The outcome was improved access to services.",
    "Changement ou résultat produit par une activité.",
    "Le résultat a été un meilleur accès aux services."
  ],
  [
    "allocate resources",
    "Project English",
    "Assign available money, time or people to tasks.",
    "We allocated resources to the most urgent activities.",
    "Affecter les ressources disponibles aux tâches.",
    "Nous avons affecté les ressources aux activités les plus urgentes."
  ],
  [
    "carry forward",
    "Business English",
    "Transfer something to a later period.",
    "We will carry forward the remaining balance.",
    "Reporter quelque chose à une période ultérieure.",
    "Nous reporterons le solde restant."
  ],
  [
    "in line with",
    "Business English",
    "In agreement with a rule, plan or requirement.",
    "The purchase is in line with the policy.",
    "Conforme à une règle, un plan ou une exigence.",
    "L’achat est conforme à la politique."
  ],
  [
    "ensure compliance",
    "Business English",
    "Make sure requirements or rules are followed.",
    "We check documents to ensure compliance.",
    "Veiller au respect des règles ou exigences.",
    "Nous vérifions les documents pour garantir la conformité."
  ],
  [
    "raise awareness",
    "Business English",
    "Help people understand an issue better.",
    "The campaign aims to raise awareness.",
    "Aider le public à mieux comprendre un sujet ; sensibiliser.",
    "La campagne vise à sensibiliser le public."
  ],
  [
    "draw up",
    "Business English",
    "Prepare a formal written document.",
    "We drew up a list of requirements.",
    "Élaborer un document écrit.",
    "Nous avons établi une liste des exigences."
  ],
  [
    "take minutes",
    "Business English",
    "Write a record of what is discussed in a meeting.",
    "Could you take minutes during the meeting?",
    "Rédiger le compte rendu d’une réunion.",
    "Pourrais-tu rédiger le compte rendu pendant la réunion ?"
  ],
  [
    "delegate a task",
    "Business English",
    "Assign a task to another person.",
    "The manager delegated the task to a colleague.",
    "Confier une tâche à une autre personne.",
    "Le responsable a confié la tâche à un collègue."
  ],
  [
    "prioritize tasks",
    "Business English",
    "Decide which tasks should be done first.",
    "We prioritize tasks according to urgency.",
    "Classer les tâches selon leur priorité.",
    "Nous classons les tâches selon leur urgence."
  ],
  [
    "resolve a conflict",
    "Business English",
    "Find a solution to a disagreement.",
    "They worked together to resolve the conflict.",
    "Trouver une solution à un désaccord.",
    "Ils ont travaillé ensemble pour résoudre le conflit."
  ],
  [
    "provide feedback",
    "Business English",
    "Give comments to help someone improve.",
    "The supervisor provided constructive feedback.",
    "Donner des commentaires permettant de s’améliorer.",
    "Le superviseur a donné des commentaires constructifs."
  ],
  [
    "keep an eye on",
    "Idioms",
    "Watch something carefully.",
    "Please keep an eye on the remaining stock.",
    "Surveiller quelque chose attentivement.",
    "Garde un œil sur le stock restant."
  ],
  [
    "get the hang of",
    "Idioms",
    "Learn how to do something through practice.",
    "I am getting the hang of the new software.",
    "Apprendre petit à petit à maîtriser quelque chose.",
    "Je commence à maîtriser le nouveau logiciel."
  ],
  [
    "go the extra mile",
    "Idioms",
    "Make more effort than expected.",
    "She went the extra mile to help the team.",
    "Faire plus d’efforts que prévu.",
    "Elle a fait un effort supplémentaire pour aider l’équipe."
  ],
  [
    "cut corners",
    "Idioms",
    "Do something in a quick or cheap way that reduces quality.",
    "Do not cut corners when checking documents.",
    "Bâcler une tâche en négligeant la qualité.",
    "Ne bâcle pas la vérification des documents."
  ],
  [
    "learn the ropes",
    "Idioms",
    "Learn how a job or activity is done.",
    "It took him a week to learn the ropes.",
    "Apprendre les bases d’un travail ou d’une activité.",
    "Il lui a fallu une semaine pour apprendre les ficelles du métier."
  ],
  [
    "think outside the box",
    "Idioms",
    "Find creative or unusual solutions.",
    "We need to think outside the box.",
    "Trouver des solutions créatives ou inhabituelles.",
    "Nous devons sortir des sentiers battus."
  ],
  [
    "break the ice",
    "Idioms",
    "Make people more comfortable when they first meet.",
    "A simple question helped break the ice.",
    "Mettre les personnes à l’aise lors d’une première rencontre.",
    "Une question simple a permis de briser la glace."
  ],
  [
    "be in the loop",
    "Idioms",
    "Have the latest information about a situation.",
    "Keep me in the loop about any changes.",
    "Être tenu informé d’une situation.",
    "Tiens-moi au courant de tout changement."
  ],
  [
    "under pressure",
    "Idioms",
    "Experiencing stress due to demands or limited time.",
    "She remains calm under pressure.",
    "Être soumis à une pression ou à des contraintes.",
    "Elle reste calme sous pression."
  ],
  [
    "on track",
    "Idioms",
    "Progressing as planned.",
    "The project is still on track.",
    "Avancer conformément au plan.",
    "Le projet avance toujours comme prévu."
  ],
  [
    "in light of",
    "Connectors",
    "Taking a fact or situation into consideration.",
    "In light of recent changes, we revised the plan.",
    "Compte tenu d’un fait ou d’une situation.",
    "Compte tenu des changements récents, nous avons révisé le plan."
  ],
  [
    "provided that",
    "Connectors",
    "On the condition that something happens.",
    "You may proceed provided that approval is granted.",
    "À condition que quelque chose se produise.",
    "Vous pouvez continuer à condition que l’autorisation soit accordée."
  ],
  [
    "regardless of",
    "Connectors",
    "Without being affected by something.",
    "Everyone must follow the rules regardless of their role.",
    "Indépendamment de ; quel que soit.",
    "Tout le monde doit respecter les règles, quel que soit son rôle."
  ],
  [
    "nevertheless",
    "Connectors",
    "Even so; despite what was just mentioned.",
    "The deadline was tight. Nevertheless, we finished.",
    "Néanmoins ; toutefois.",
    "Le délai était serré. Néanmoins, nous avons terminé."
  ],
  [
    "furthermore",
    "Connectors",
    "Introduce an additional supporting point.",
    "The process is efficient. Furthermore, it is transparent.",
    "De plus ; en outre.",
    "Le processus est efficace. De plus, il est transparent."
  ],
  [
    "consequently",
    "Connectors",
    "As a consequence of something.",
    "The request was incomplete; consequently, it was delayed.",
    "Par conséquent.",
    "La demande était incomplète ; par conséquent, elle a été retardée."
  ],
  [
    "to some extent",
    "Connectors",
    "Partly, but not completely.",
    "I agree with that view to some extent.",
    "Dans une certaine mesure.",
    "Je partage ce point de vue dans une certaine mesure."
  ],
  [
    "in contrast",
    "Connectors",
    "Introduce a difference between two things.",
    "The first method is slow. In contrast, the second is fast.",
    "En revanche ; par contraste.",
    "La première méthode est lente. En revanche, la seconde est rapide."
  ]
];
additional.forEach((r,i)=>words.push({id:"ep"+(36+i),term:r[0],cat:r[1],definition:r[2],example:r[3],definitionFr:r[4],exampleFr:r[5]}));
