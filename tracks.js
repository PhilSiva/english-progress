// Situations and specialist lexicons. Each turn has a prompt, a possible reply and a plausible mismatch.
const fields=[];
function field(name,scene,lexicon,turns,job){
 let id=fields.length;
 const rows=lexicon.split('\n').map((line,i)=>{
  let [term,definitionFr,definition,example,exampleFr]=line.split('|');
  const w={id:'s'+id+'_'+i,term,definition,definitionFr,example,exampleFr,cat:name,field:id,lv:Math.min(4,Math.floor(i/2))}; words.push(w); return w.id
 });
 const parse=t=>t.split('|');
 fields.push({id,name,scene,ids:rows,turns:turns.split('\n').map(parse),job:parse(job)});
}
field("Vie quotidienne","Faire connaissance",
`hello|Bonjour|A greeting.|Hello, my name is Pat.|Bonjour, je m’appelle Pat.
tomorrow|Demain|The day after today.|See you tomorrow!|À demain !
on the way|En route|While going somewhere.|I'm on the way to the park.|Je suis en route vers le parc.
nearby|À proximité|Not far away.|Is there a café nearby?|Y a-t-il un café à proximité ?
join us|Se joindre à nous|Take part with us.|Would you like to join us?|Aimerais-tu te joindre à nous ?
catch up|Prendre des nouvelles|Talk about what has happened recently.|Let's catch up over coffee.|Prenons un café pour nous donner des nouvelles.
make time for|Prendre le temps de|Find time to do something.|I make time for my friends.|Je prends du temps pour mes amis.
in the long run|À long terme|After a long period.|It saves time in the long run.|Cela fait gagner du temps à long terme.`,
`Hi, I'm Maya. What's your name?|Bonjour, je m’appelle Maya. Et toi ?|I'm Alex. Nice to meet you.|Je m’appelle Alex. Enchanté.|It's Monday today.|Présente-toi en retour.
Do you live nearby?|Tu habites dans le quartier ?|Yes, I live near the park.|Oui, près du parc.|Yes, I work on Fridays.|Indique un lieu.
Would you like to join us for coffee?|Veux-tu prendre un café avec nous ?|I'd love to. What time?|Avec plaisir. À quelle heure ?|I bought it yesterday.|Accepte l’invitation et demande l’heure.`,
"What do you enjoy learning and why?|Qu’aimes-tu apprendre et pourquoi ?|I enjoy learning languages because I like meeting people.|J’aime apprendre les langues parce que j’aime faire des rencontres.|Découvrir une motivation");
field("Finance et comptabilité","Vérifier un paiement",
`cash|Espèces|Money in coins or notes.|Can I pay in cash?|Puis-je payer en espèces ?
amount|Montant|A sum of money.|Check the amount, please.|Vérifiez le montant, s’il vous plaît.
due date|Date d’échéance|The last day for a payment.|The due date is Friday.|L’échéance est fixée à vendredi.
expense|Dépense|Money spent on something.|Keep a record of each expense.|Garde une trace de chaque dépense.
cash book|Livre de caisse|A record of cash received and paid.|I update the cash book daily.|Je tiens le livre de caisse à jour chaque jour.
petty cash|Petite caisse|Money for small expenses.|We paid for paper from petty cash.|Nous avons payé le papier avec la petite caisse.
ledger|Grand livre|The main record of accounts.|Please check the ledger entry.|Vérifie l’écriture dans le grand livre.
accrual|Charge ou produit comptabilisé avant paiement|An amount recorded before cash changes hands.|We recorded an accrual for electricity.|Nous avons comptabilisé une charge à payer pour l’électricité.`,
`Which invoice are you checking?|Quelle facture vérifiez-vous ?|The one for office supplies.|Celle des fournitures de bureau.|It will arrive on Tuesday.|Précise l’objet de la facture.
Does the amount match the order?|Le montant correspond-il à la commande ?|No, the invoice is ten dollars higher.|Non, la facture dépasse le montant de dix dollars.|Yes, we have a new supplier.|Compare les deux montants.
What will you do next?|Quelle est la prochaine étape ?|I'll ask the supplier for a corrected invoice.|Je demanderai une facture corrigée au fournisseur.|We met them last week.|Propose une action précise.`,
"How do you handle a difference in a cash count?|Comment gérez-vous un écart de caisse ?|I recount the cash, check the entries and report any unresolved difference.|Je recompte les espèces, vérifie les écritures et signale tout écart inexpliqué.|Décrire un contrôle");
field("Administration et RH","Organiser un recrutement",
`staff|Personnel|People working for an organisation.|Our staff work in two offices.|Notre personnel travaille dans deux bureaux.
form|Formulaire|A document with spaces to fill in.|Please sign the form.|Veuillez signer le formulaire.
job opening|Poste vacant|A job available to applicants.|We have a job opening in sales.|Nous avons un poste vacant dans la vente.
interview|Entretien|A formal meeting to assess an applicant.|The interview starts at noon.|L’entretien commence à midi.
shortlist|Liste restreinte|A list of selected candidates.|We made a shortlist of five people.|Nous avons présélectionné cinq personnes.
leave request|Demande de congé|A request for time off work.|I submitted a leave request.|J’ai soumis une demande de congé.
onboarding|Intégration des nouvelles recrues|Helping new staff settle into a role.|Onboarding starts on Monday.|L’intégration commence lundi.
staff retention|Fidélisation du personnel|Keeping employees in the organisation.|Training improved staff retention.|La formation a favorisé la fidélisation du personnel.`,
`How many applicants are on the shortlist?|Combien de personnes ont été présélectionnées ?|Five applicants.|Cinq personnes.|On Friday afternoon.|Donne un nombre.
When can we interview them?|Quand pouvons-nous les recevoir ?|On Tuesday morning.|Mardi matin.|In the main office.|Indique un moment.
Can you send the invitations today?|Peux-tu envoyer les invitations aujourd’hui ?|Yes, I'll send them before noon.|Oui, je les enverrai avant midi.|Yes, we received their CVs.|Confirme l’action et le délai.`,
"How do you organise competing requests?|Comment organisez-vous des demandes concurrentes ?|I compare deadlines, agree on priorities and keep people informed.|Je compare les échéances, fixe les priorités avec l’équipe et tiens les personnes informées.|Hiérarchiser les demandes");
field("Logistique et achats","Suivre une livraison",
`box|Carton, boîte|A container for goods.|One box is open.|Un carton est ouvert.
truck|Camion|A large vehicle for goods.|The truck is here.|Le camion est là.
warehouse|Entrepôt|A building for storing goods.|The order is at the warehouse.|La commande est à l’entrepôt.
delivery|Livraison|Taking goods to a destination.|The delivery is late.|La livraison est en retard.
dispatch|Expédier|Send goods to a destination.|We dispatch orders every morning.|Nous expédions les commandes chaque matin.
stock shortage|Rupture ou insuffisance de stock|A lack of available goods.|A stock shortage delayed the project.|Un manque de stock a retardé le projet.
freight charges|Frais de transport|The cost of transporting goods.|The quote includes freight charges.|Le devis inclut les frais de transport.
supply chain|Chaîne d’approvisionnement|The network that brings goods to customers.|The storm disrupted the supply chain.|La tempête a perturbé la chaîne d’approvisionnement.`,
`Has the truck arrived yet?|Le camion est-il déjà arrivé ?|Yes, it arrived at eight.|Oui, il est arrivé à huit heures.|It costs fifty dollars.|Indique l’heure d’arrivée.
How many boxes are missing?|Combien de cartons manquent ?|Two out of twenty.|Deux sur vingt.|Two drivers are here.|Quantifie le manque.
When will you send the delivery note?|Quand enverras-tu le bon de livraison ?|As soon as the driver signs it.|Dès que le chauffeur l’aura signé.|The driver is in the warehouse.|Donne une condition de délai.`,
"How would you respond to a delayed delivery?|Comment réagiriez-vous à un retard de livraison ?|I would check the new arrival date and notify the team.|Je vérifierais la nouvelle date d’arrivée et préviendrais l’équipe.|Réagir à un retard");
field("Droit et justice","Clarifier un contrat",
`law|Loi, droit|A rule or system of rules.|She studies law.|Elle étudie le droit.
judge|Juge|A person who decides cases in court.|The judge is here.|Le juge est là.
lawyer|Avocat, juriste|A person trained in law.|I spoke to a lawyer.|J’ai parlé à un avocat.
court|Tribunal|A place where legal cases are heard.|The court opens at nine.|Le tribunal ouvre à neuf heures.
clause|Clause|A specific part of an agreement.|Let's read the final clause.|Lisons la dernière clause.
hearing|Audience|A formal session to hear a case.|The hearing was postponed.|L’audience a été reportée.
liability|Responsabilité juridique|Legal responsibility for something.|This section deals with liability.|Cette section traite de la responsabilité juridique.
breach of contract|Violation d’un contrat|Failure to meet a contractual obligation.|The parties disagree about the alleged breach of contract.|Les parties s’opposent sur la violation présumée du contrat.`,
`Which part of the agreement concerns you?|Quelle partie de l’accord vous préoccupe ?|The clause about notice periods.|La clause sur les délais de préavis.|We met on Monday.|Identifie la clause concernée.
What is unclear about it?|Qu’est-ce qui manque de clarté ?|It doesn't say when the notice period starts.|Le point de départ du préavis n’est pas indiqué.|The meeting ended early.|Décris l’ambiguïté.
What would you like us to clarify in writing?|Que souhaitez-vous voir préciser par écrit ?|Please specify the start date in the draft.|Merci d’indiquer la date de début dans le projet.|The draft is in English.|Formule une demande explicite.`,
"How do you explain a complex clause to a client?|Comment expliquez-vous une clause complexe à un client ?|I use plain language, give an example and check their understanding.|J’emploie des mots simples, donne un exemple et vérifie la compréhension du client.|Vulgariser une notion");
field("Santé et accueil","Accueillir un patient",
`nurse|Infirmier, infirmière|A person who cares for patients.|The nurse is here.|L’infirmière est là.
patient|Patient|A person receiving care.|The patient is waiting.|Le patient attend.
waiting room|Salle d’attente|A room where people wait.|Please sit in the waiting room.|Veuillez vous asseoir dans la salle d’attente.
reception desk|Bureau d’accueil|A place to ask for help on arrival.|Go to the reception desk.|Rendez-vous à l’accueil.
medical record|Dossier médical|A file containing health information.|The medical record is confidential.|Le dossier médical est confidentiel.
follow-up visit|Visite de suivi|A later visit to check progress.|We arranged a follow-up visit.|Nous avons programmé une visite de suivi.
referral|Orientation vers un autre service|A request for another professional to see a patient.|The clinic received the referral.|La clinique a reçu la demande de consultation.
confidentiality|Confidentialité|Keeping private information protected.|The team respects patient confidentiality.|L’équipe respecte la confidentialité des patients.`,
`Where is the reception desk?|Où est l’accueil ?|Just inside the main entrance.|Juste après l’entrée principale.|We open at nine.|Indique un lieu.
Do I need an appointment?|Faut-il un rendez-vous ?|Yes, I can help you book one.|Oui, je peux vous aider à en prendre un.|The building is new.|Réponds à la question et propose ton aide.
Is there a quiet place to wait?|Y a-t-il un endroit calme pour attendre ?|Yes, the room on your left.|Oui, la salle à votre gauche.|Yes, at three o'clock.|Donne une direction.`,
"How do you help a visitor who feels lost?|Comment aidez-vous un visiteur qui se sent perdu ?|I listen carefully and guide them to the right desk.|J’écoute attentivement et je l’accompagne au bon guichet.|Expliquer son sens de l’accueil");
field("Éducation et formation","Préparer un cours",
`lesson|Leçon|A period of learning.|The lesson starts now.|La leçon commence maintenant.
classroom|Salle de classe|A room for teaching.|Our classroom is bright.|Notre salle de classe est lumineuse.
homework|Devoirs à la maison|Work done at home for school.|I finished my homework.|J’ai terminé mes devoirs.
grade|Note|A mark for school work.|I got a good grade.|J’ai eu une bonne note.
assignment|Travail à réaliser|A task given to a learner.|The assignment is due on Friday.|Le devoir est à rendre vendredi.
learning goal|Objectif pédagogique|What a learner aims to achieve.|We set a learning goal.|Nous avons fixé un objectif pédagogique.
assessment|Évaluation|A way to measure progress.|The assessment includes a dialogue.|L’évaluation inclut un dialogue.
curriculum|Programme d’études|The content and goals of a course of study.|The curriculum includes writing skills.|Le programme comprend l’expression écrite.`,
`What will learners practise today?|Que vont travailler les apprenants aujourd’hui ?|They'll practise asking for directions.|Ils s’entraîneront à demander leur chemin.|We have twenty students.|Annonce l’objectif.
How will they practise?|Comment vont-ils s’entraîner ?|In pairs, using a map.|À deux, à l’aide d’une carte.|Tomorrow morning.|Décris une méthode.
How will you check their progress?|Comment vérifieras-tu leurs progrès ?|I'll listen to a short dialogue from each pair.|J’écouterai un court dialogue de chaque binôme.|I printed a map yesterday.|Décris une évaluation.`,
"How do you adapt a lesson to different abilities?|Comment adaptez-vous un cours à différents niveaux ?|I model the task and offer extra support or a challenge.|Je montre l’exercice et propose une aide ou un défi supplémentaire.|Adapter un cours");
field("Informatique et numérique","Répondre à une demande d’assistance",
`screen|Écran|The part of a device that shows images.|My screen is dark.|Mon écran est sombre.
link|Lien|Text that opens a page.|Here is the link.|Voici le lien.
folder|Dossier|A place to group files.|Open the blue folder.|Ouvre le dossier bleu.
save|Enregistrer|Keep a copy for later.|Please save the file.|Enregistre le fichier, s’il te plaît.
feature|Fonctionnalité|A useful part of a product.|Users requested this feature.|Les utilisateurs ont demandé cette fonctionnalité.
backup|Copie de sauvegarde|A spare copy of data.|I keep a backup of my work.|Je garde une sauvegarde de mon travail.
user interface|Interface utilisateur|The controls and screens people use.|We simplified the user interface.|Nous avons simplifié l’interface utilisateur.
accessibility|Accessibilité|Making a product usable by people with different needs.|Captions improve accessibility.|Les sous-titres améliorent l’accessibilité.`,
`The page is blank. Can you help?|La page est vide. Pouvez-vous m’aider ?|Of course. Which page is it?|Bien sûr. De quelle page s’agit-il ?|It was designed last year.|Demande une précision.
It's the calendar. What should I try?|C’est le calendrier. Que puis-je essayer ?|Please refresh the page.|Actualisez la page, s’il vous plaît.|It's a useful feature.|Indique une action.
That worked. Is there anything else?|Ça a marché. Autre chose à faire ?|No, but let me know if it happens again.|Non, mais prévenez-moi si cela se reproduit.|No, it was blank.|Conclus en proposant un suivi.`,
"How do you explain a technical issue to a new user?|Comment expliquez-vous un problème technique à un nouvel utilisateur ?|I avoid jargon and demonstrate one step at a time.|J’évite le jargon et montre une étape à la fois.|Décrire sa pédagogie");
field("Commerce et clientèle","Répondre à une réclamation",
`price|Prix|The amount something costs.|What is the price?|Quel est le prix ?
customer|Client|A person who buys something.|The customer is here.|Le client est là.
discount|Réduction|A lower price than usual.|We offer a discount.|Nous proposons une réduction.
return|Retourner, rapporter|Bring an item back.|Can I return this shirt?|Puis-je rapporter cette chemise ?
refund|Remboursement|Money given back to a buyer.|She asked for a refund.|Elle a demandé un remboursement.
replacement|Article de remplacement|Something supplied instead of another item.|We sent a replacement.|Nous avons envoyé un article de remplacement.
after-sales service|Service après-vente|Support following a purchase.|They value after-sales service.|Ils apprécient le service après-vente.
customer loyalty|Fidélité des clients|Customers choosing the same business repeatedly.|Good support builds customer loyalty.|Un bon service fidélise les clients.`,
`My order arrived damaged. What can I do?|Ma commande est arrivée abîmée. Que puis-je faire ?|I'm sorry. May I see the receipt?|Je suis désolé. Puis-je voir le reçu ?|The shop opened last year.|Reconnais le problème et demande le reçu.
Here it is. Can I get a replacement?|Le voici. Puis-je avoir un article de remplacement ?|Yes, we have one in stock.|Oui, nous en avons un en stock.|Yes, I can read it.|Confirme la disponibilité.
When can I collect it?|Quand puis-je venir le chercher ?|Tomorrow after ten.|Demain après dix heures.|At the main shop.|Précise le moment du retrait.`,
"How do you handle an unhappy customer?|Comment gérez-vous un client mécontent ?|I listen, restate the problem and suggest a practical solution.|J’écoute, reformule le problème et propose une solution concrète.|Gérer une réclamation");
field("Voyages et hôtellerie","Arriver à l’hôtel",
`room|Chambre, pièce|A space inside a building.|My room is ready.|Ma chambre est prête.
key|Clé|An object used to open a lock.|Here is your key.|Voici votre clé.
guest|Client d’un hôtel, invité|A visitor or someone staying at a hotel.|The guest is waiting.|Le client attend.
luggage|Bagages|Bags for a journey.|Where can I leave my luggage?|Où puis-je laisser mes bagages ?
check out|Quitter l’hôtel après avoir réglé le séjour|Finish a hotel stay.|We check out at eleven.|Nous libérons la chambre à onze heures.
boarding pass|Carte d’embarquement|A document allowing you onto a flight.|I saved my boarding pass.|J’ai enregistré ma carte d’embarquement.
itinerary|Itinéraire détaillé|A plan for a journey.|Our itinerary includes two stops.|Notre itinéraire prévoit deux escales.
fully booked|Complet|With no places left to reserve.|The hotel is fully booked.|L’hôtel est complet.`,
`Good evening, do you have a reservation?|Bonsoir, avez-vous une réservation ?|Yes, it's under the name Lee.|Oui, au nom de Lee.|My flight was long.|Confirme avec un nom fictif.
How many nights will you stay?|Combien de nuits resterez-vous ?|Three nights, please.|Trois nuits, s’il vous plaît.|Three bags, please.|Précise la durée.
Would you like breakfast included?|Souhaitez-vous le petit-déjeuner inclus ?|Yes, please. What time is breakfast?|Oui, merci. À quelle heure est le petit-déjeuner ?|It's near the station.|Confirme et demande l’horaire.`,
"How would you welcome a guest arriving early?|Comment accueilleriez-vous un client arrivé en avance ?|I would check room availability and offer to store their luggage.|Je vérifierais les chambres disponibles et proposerais de garder ses bagages.|Accueillir un client");
field("Projets et humanitaire","Faire le point avec un partenaire",
`team|Équipe|People working together.|Our team is ready.|Notre équipe est prête.
village|Village|A small community in the countryside.|We live in a village.|Nous habitons dans un village.
field visit|Visite de terrain|A visit to where a project takes place.|The field visit is tomorrow.|La visite de terrain a lieu demain.
partner|Partenaire|A person or group working with you.|Our partner organised the visit.|Notre partenaire a organisé la visite.
donor|Bailleur de fonds, donateur|A person or group providing funds.|The donor requested an update.|Le bailleur a demandé un point de situation.
workshop|Atelier|A practical group session.|We held a workshop for teachers.|Nous avons organisé un atelier pour les enseignants.
needs assessment|Évaluation des besoins|A study of what people need.|We completed a needs assessment.|Nous avons terminé une évaluation des besoins.
community engagement|Participation communautaire|Involving people in decisions affecting them.|Community engagement shaped the project.|La participation communautaire a orienté le projet.`,
`What did the community request?|Quelle a été la demande de la communauté ?|More sessions for young people.|Davantage de séances pour les jeunes.|The meeting was long.|Résume une demande.
Who will lead the next workshop?|Qui animera le prochain atelier ?|Our local partner will lead it.|Notre partenaire local l’animera.|It will be in June.|Désigne le responsable.
How will we know if it helped?|Comment saurons-nous si cela a été utile ?|We'll ask participants for feedback.|Nous demanderons l’avis des participants.|We have a large room.|Propose une façon de recueillir les avis.`,
"How do you involve local partners in planning?|Comment associez-vous les partenaires locaux à la planification ?|I invite them to set priorities and agree on a shared plan.|Je les invite à définir les priorités et à convenir d’un plan commun.|Associer les partenaires");
field("Ingénierie et construction","Présenter un plan",
`wall|Mur|A vertical part of a building.|The wall is white.|Le mur est blanc.
bridge|Pont|A structure across a river or road.|The bridge is long.|Le pont est long.
building site|Chantier|A place where construction takes place.|The building site is nearby.|Le chantier est tout près.
drawing|Dessin, plan|An image showing how something looks.|Please send the drawing.|Envoie le plan, s’il te plaît.
measurement|Mesure|The size or length of something.|We checked each measurement.|Nous avons vérifié chaque mesure.
materials|Matériaux|Things used to make a product.|The materials arrived yesterday.|Les matériaux sont arrivés hier.
specifications|Spécifications techniques|Detailed requirements for a product.|The team reviewed the specifications.|L’équipe a revu les spécifications.
feasibility study|Étude de faisabilité|An analysis of whether a project is practical.|They ordered a feasibility study.|Ils ont commandé une étude de faisabilité.`,
`Which drawing are we discussing?|De quel plan parlons-nous ?|The new entrance plan.|Du nouveau plan de l’entrée.|Tomorrow at noon.|Identifie le document.
What has changed since Monday?|Qu’est-ce qui a changé depuis lundi ?|The entrance is now wider.|L’entrée est maintenant plus large.|It was Monday morning.|Explique une modification.
Who will share the updated version?|Qui communiquera la nouvelle version ?|I'll send it to the team.|Je l’enverrai à l’équipe.|It's a large file.|Indique qui se charge de l’envoi.`,
"How do you explain a design change to a client?|Comment expliquez-vous une modification de conception à un client ?|I compare both drawings and explain the impact on the schedule.|Je compare les deux plans et explique les conséquences sur le calendrier.|Justifier une modification");
field("Agriculture et environnement","Planifier la récolte",
`farm|Ferme|A place where food is grown.|We live on a farm.|Nous habitons dans une ferme.
rain|Pluie|Water falling from clouds.|We need rain.|Nous avons besoin de pluie.
seed|Graine, semence|A small part of a plant that can grow.|Plant the seeds in spring.|Sème les graines au printemps.
soil|Sol, terre|The earth in which plants grow.|The soil is dry.|Le sol est sec.
harvest|Récolte|The gathering of a crop.|The harvest starts in May.|La récolte commence en mai.
crop|Culture agricole|A plant grown for food or other uses.|Maize is our main crop.|Le maïs est notre culture principale.
yield|Rendement|The quantity produced by a crop.|The yield increased this year.|Le rendement a augmenté cette année.
drought|Sécheresse|A long period without enough rain.|The drought affected the harvest.|La sécheresse a affecté la récolte.`,
`What do you grow here?|Que cultivez-vous ici ?|We grow beans and maize.|Nous cultivons des haricots et du maïs.|We start at six.|Cite deux cultures.
When will the harvest begin?|Quand commencera la récolte ?|In about two weeks.|Dans environ deux semaines.|In the north field.|Indique un délai.
Where will you sell the crop?|Où vendrez-vous la récolte ?|At the local market.|Au marché local.|Next week.|Précise un lieu.`,
"How do you record changes in crop yields?|Comment consignez-vous les variations de rendement ?|I compare the harvest figures for each field over time.|Je compare les chiffres de récolte de chaque champ dans le temps.|Suivre une évolution");
// Classify the original library without changing any identifiers.
words.slice(0,152).forEach((w,i)=>{
 w.lv=i>=124||i>=96&&i<=101||i>=118&&i<=123?3:i>=36&&i<=42||[27,28,59,62].includes(i)?1:2;
 if(i>=19&&i<=22||i>=86&&i<=101)w.field=1;
 if(i>=71&&i<86||i>=128&&i<134)w.field=2;
 if(i>=23&&i<=25||i>=102&&i<=111)w.field=3;
 if(i>=112&&i<=123)w.field=10;
});
const verbs=`be|was / were|been|être
have|had|had|avoir
do|did|done|faire
go|went|gone|aller
come|came|come|venir
eat|ate|eaten|manger
drink|drank|drunk|boire
see|saw|seen|voir
say|said|said|dire
make|made|made|faire, fabriquer
take|took|taken|prendre
speak|spoke|spoken|parler
write|wrote|written|écrire
read|read|read|lire
buy|bought|bought|acheter
bring|brought|brought|apporter
leave|left|left|partir, quitter
find|found|found|trouver
give|gave|given|donner
meet|met|met|rencontrer
begin|began|begun|commencer
teach|taught|taught|enseigner
think|thought|thought|penser
know|knew|known|savoir, connaître
tell|told|told|dire à, raconter
choose|chose|chosen|choisir
send|sent|sent|envoyer
build|built|built|construire
drive|drove|driven|conduire
pay|paid|paid|payer
spend|spent|spent|dépenser, passer du temps
understand|understood|understood|comprendre
wear|wore|worn|porter un vêtement
feel|felt|felt|ressentir
hear|heard|heard|entendre
sleep|slept|slept|dormir
sell|sold|sold|vendre
set|set|set|fixer
keep|kept|kept|garder
grow|grew|grown|grandir, cultiver
win|won|won|gagner
lead|led|led|diriger
hold|held|held|tenir
deal|dealt|dealt|traiter
lose|lost|lost|perdre
rise|rose|risen|augmenter, se lever
fall|fell|fallen|tomber
break|broke|broken|casser
draw|drew|drawn|dessiner
throw|threw|thrown|lancer
forget|forgot|forgotten|oublier
catch|caught|caught|attraper
run|ran|run|courir, gérer
sit|sat|sat|s’asseoir
stand|stood|stood|se tenir debout
cut|cut|cut|couper
put|put|put|mettre
show|showed|shown|montrer
become|became|become|devenir
cost|cost|cost|coûter
arise|arose|arisen|survenir
seek|sought|sought|chercher
withdraw|withdrew|withdrawn|retirer
overcome|overcame|overcome|surmonter
undertake|undertook|undertaken|entreprendre
work|worked|worked|travailler
study|studied|studied|étudier
travel|travelled|travelled|voyager
call|called|called|appeler
apply|applied|applied|postuler
plan|planned|planned|planifier
visit|visited|visited|visiter
ask|asked|asked|demander
reply|replied|replied|répondre
check|checked|checked|vérifier
start|started|started|commencer
`.trim().split('\n').map(v=>v.split('|'));
