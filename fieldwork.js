"use strict";
// Dossiers fictifs pour la pratique linguistique. Aucun texte saisi n’est conservé.
missionNames.raf='Finance et gestion en ONG';
missionSet('raf',`
bankmatch|B1|Rapprocher les soldes|Le relevé indique 8 250 USD. Le livre de banque indique 8 000 USD.|Rapprochement
Which balance is higher, and by how much?|Chiffre la différence.|The bank statement is 250 dollars higher than our ledger.|Le relevé dépasse notre livre de 250 dollars.
A cheque for 250 dollars has not cleared. Does that explain it?|Explique ce qui reste à confirmer.|It could. The cheque is in our books but may not be on the statement yet.|Le chèque figure peut-être seulement dans notre livre.
What will you check tomorrow?|Propose un contrôle concret.|I’ll match the cheque number against the next statement.|Je comparerai son numéro au prochain relevé.

cashweek|B2|Prévoir la trésorerie|Solde initial de 6 000 USD. Paie de 5 000 vendredi, loyer de 2 000 lundi, versement attendu mardi.|Prévision
Can we cover Monday’s rent?|Indique le jour et le montant du manque.|Unless funds arrive early, we’ll be 1,000 dollars short on Monday.|Sans versement anticipé, il manquera 1 000 dollars lundi.
Is Tuesday’s transfer confirmed?|Sépare hypothèse et engagement.|It’s forecast for Tuesday, but we have no written confirmation.|Il est prévu mardi sans confirmation écrite.
How would you brief the director?|Demande une décision avec échéance.|Could we review the options before payroll on Friday?|Peut-on examiner les options avant la paie de vendredi ?

donornote|C1|Rendre compte au bailleur|Le rapport annonce 120 visites. Chaque visite correspond à une feuille de présence. Toutes les feuilles ont été vérifiées sauf quinze.|Réserve
Can we say all 120 visits are verified?|Distingue réalisé et vérifié.|Teams reported 120 visits. We have verified 105 so far.|Les équipes déclarent 120 visites dont 105 vérifiées.
Does that mean the other visits never happened?|Refuse une déduction excessive.|Missing evidence does not establish that a visit was cancelled.|Un justificatif manquant ne prouve pas une annulation.
When will you update us?|Donne une étape précise.|We’ll send a revised table on Friday and flag any outstanding checks.|Nous enverrons vendredi un tableau indiquant les contrôles en attente.

variancebrief|B2|Expliquer un écart budgétaire|Budget de transport de 4 000 USD. Dépenses de 4 600 USD.|Écart
How far over budget are we?|Donne le montant et le pourcentage.|Transport is 600 dollars over budget, a variance of 15 per cent.|Le dépassement est de 600 dollars, soit 15 %.
Was it fuel alone?|Nuance avec les trajets supplémentaires.|Fuel may have contributed, but we also made two extra trips.|Le carburant a pu jouer, mais il y a aussi eu deux trajets de plus.
What would settle the question?|Propose une comparaison.|Let’s compare mileage and unit prices with the original assumptions.|Comparons le kilométrage et les prix unitaires aux hypothèses initiales.

audittrail|C1|Répondre à un auditeur|Une pièce manque dans un échantillon de dix achats.|Traçabilité
Can you show me the approval for item seven?|Décris exactement ce que tu sais.|I can show you the invoice, but I haven’t located the approval yet.|J’ai la facture, je cherche encore la validation.
So nobody approved it?|Distingue absence de preuve et fait établi.|I wouldn’t draw that conclusion from the sample alone.|Je ne tirerais pas cette conclusion du seul échantillon.
Who will follow up?|Formule un engagement vérifiable.|Our records officer will check the archive and reply by noon.|Notre archiviste vérifiera et répondra avant midi.

tenders|C2|Comparer des offres|Une offre inclut la livraison, l’autre l’exclut. Le comité attend une recommandation.|Marché
Why not take the lower quote at face value?|Relève la différence de périmètre.|The apparent saving may disappear once delivery is factored in.|L’économie apparente peut disparaître une fois la livraison incluse.
Would a clarification reopen negotiations?|Distingue deux intentions sans promettre un résultat.|I’m asking what the price covers, not inviting a revised bid.|Je demande ce que le prix couvre, sans solliciter une nouvelle offre.
How should we minute the discussion?|Restitue la réserve sans accuser.|The panel deferred its recommendation pending clarification of delivery costs.|Le comité a différé son avis en attendant des précisions.

travelclaim|B1|Justifier une avance|Avance de 300 USD. Reçus pour 240 USD et retour de 40 USD.|Justificatifs
How much is still unexplained?|Calcule le reliquat.|We still need to account for 20 dollars.|Il reste 20 dollars à justifier.
Is there a taxi receipt?|Demande une pièce sans accusation.|Could you check whether the taxi receipt is in your bag?|Peux-tu vérifier si le reçu est dans ton sac ?
What should I tell the team?|Résume sans déclarer le dossier clos.|We’re waiting for one document before we close the file.|Nous attendons un document avant de clore le dossier.

teamfollow|B2|De la réunion au courriel|Deux bureaux utilisent des taux de change différents. La réunion se termine.|Coordination
Could you sum up the issue?|Résume pour les deux équipes.|We used different rates for the same reporting period.|Nous avons utilisé des taux différents pour la même période.
Who is doing what by Thursday?|Répartis deux tâches.|Each office will send its source, and I’ll compare the dates by Thursday.|Chaque bureau enverra sa source et je comparerai les dates d’ici jeudi.
What would your follow-up email say?|Rédige un objet puis une demande courtoise.|Subject: Exchange rates. Thanks for your input. Could you send the source and date today?|Objet : taux de change. Merci de transmettre la source et la date aujourd’hui.

ngointerview|C1|Entretien de responsable financier|Le jury d’une ONG attend un exemple de coordination sous pression.|Entretien
Tell us about a reporting deadline you nearly missed.|Pose le contexte.|Two field offices lost connectivity just before closing.|Deux bureaux ont perdu leur connexion juste avant la clôture.
What did you personally do?|Décris ta contribution.|I agreed on a fallback schedule and assigned a reviewer to each office.|J’ai convenu d’un calendrier de secours et désigné un réviseur par bureau.
What would you change next time?|Donne une leçon transférable.|I’d test the offline process with both teams before the next reporting cycle.|Je testerais la procédure hors ligne avec les deux équipes avant le prochain cycle.
`);
