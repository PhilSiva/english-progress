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
