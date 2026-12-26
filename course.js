/* Each unit pairs three contextual examples with a listening text and a speaking task.
   The last gap is kept for the stage assessment. */
const levels=['A1','A2','B1','B2','C1'];
const levelNames=['Débutant','Élémentaire','Intermédiaire','Intermédiaire avancé','Avancé'];
const goals=['Te présenter et poser des questions simples','Échanger sur des situations de la vie courante','Raconter, expliquer et résoudre un problème','Défendre une idée et comparer des solutions','Nuancer un propos et gérer des échanges complexes'];
const lessons=[];
function unit(title,topic,rule,lines,listen,reply,coach) {
 const id=lessons.length, lv=Math.floor(id/6);
 const gaps=lines.split('\n').map((s,i)=>{
  const [q,fr,term,en,meaning]=s.split('|'), opts=q.match(/\[([^\]]+)\]/)[1].split('/');
  const example=q.replace(/\[.*?\]/,opts[0]),wid='n'+id+'_'+i;
  words.push({id:wid,term,definition:en,definitionFr:meaning,example,exampleFr:fr,cat:title,lv,unit:id});
  return {q:q.replace(/\[.*?\]/,'___'),opts,fr,example,wid};
 });
 const [text,trans,prompt,choices]=listen.split('|'),[task,model,tr]=reply.split('|');
 lessons.push({id,lv,title,topic,rule,gaps,text,trans,prompt,opts:choices.split('/'),task,model,tr,coach});
}
unit("Faire connaissance","Le verbe be","Avec I, utilise am. Avec he, she ou it, utilise is. Avec you, we ou they, utilise are.",
`I [am/is/are] new here.|Je suis nouveau ici.|new|Not here before.|Nouveau, nouvelle.
She [is/am/are] my neighbour.|C’est ma voisine.|neighbour|A person who lives near you.|Un voisin, une voisine.
We [are/am/is] friends.|Nous sommes amis.|friend|A person you know and like.|Un ami, une amie.`,
"Hi, I'm Jo. I live in Nairobi. My sister lives in London. We speak English together every day.|Salut, je m’appelle Jo. J’habite à Nairobi. Ma sœur habite à Londres. Nous parlons anglais ensemble tous les jours.|Où habite Jo ?|À Nairobi/À Londres/À Paris",
"Dis bonjour et présente-toi avec un prénom fictif.|Hello, I'm Sam. I'm new here.|Bonjour, je m’appelle Sam. Je viens d’arriver.");
unit("Parler de sa famille","Les possessifs","My indique ce qui est à moi, your ce qui est à toi, his ce qui est à lui, her ce qui est à elle et our ce qui est à nous.",
`This is [my/I/me] sister.|Voici ma sœur.|sister|A girl or woman with the same parents as you.|Une sœur.
He lives with [his/he/him] parents.|Il vit avec ses parents.|parents|Your mother and father.|Les parents.
We love [our/us/we] family.|Nous aimons notre famille.|family|People related to you.|La famille.`,
"My name is Ruth. I have two brothers and one sister. My sister is a teacher.|Je m’appelle Ruth. J’ai deux frères et une sœur. Ma sœur est enseignante.|Combien de frères a Ruth ?|Deux/Un/Trois",
"Présente un membre de ta famille en deux phrases.|This is my brother. His name is Ben.|Voici mon frère. Il s’appelle Ben.");
unit("Commander au café","A et an","Utilise a devant un son consonne et an devant un son voyelle. Au pluriel, on ne met ni a ni an.",
`Can I have [an/a/two] apple?|Puis-je avoir une pomme ?|apple|A round fruit, often red or green.|Une pomme.
I want [a/an/two] sandwich.|Je veux un sandwich.|sandwich|Food between slices of bread.|Un sandwich.
She wants [an/a/three] orange.|Elle veut une orange.|orange|A round citrus fruit.|Une orange.`,
"Can I have a cup of tea and a cheese sandwich, please? No sugar, thank you.|Puis-je avoir une tasse de thé et un sandwich au fromage, s’il vous plaît ? Sans sucre, merci.|Quelle boisson est commandée ?|Du thé/Du café/Du jus",
"Demande poliment une boisson et un fruit.|Can I have a coffee and an apple, please?|Puis-je avoir un café et une pomme, s’il vous plaît ?");
unit("Décrire sa journée","Le présent simple","Pour une habitude, utilise le présent simple. Avec he, she ou it, ajoute généralement un s au verbe.",
`I [walk/walks/walking] to school.|Je vais à l’école à pied.|walk|Move on foot.|Marcher.
She [starts/start/starting] work at eight.|Elle commence le travail à huit heures.|start|Begin an activity.|Commencer.
He [reads/read/reading] every evening.|Il lit chaque soir.|evening|The end of the day before night.|Le soir.`,
"I get up at six. I walk to work at seven and I start at eight.|Je me lève à six heures. Je pars au travail à pied à sept heures et je commence à huit heures.|À quelle heure commence le travail ?|À huit heures/À six heures/À sept heures",
"Décris une activité que tu fais le matin.|I eat breakfast at seven.|Je prends mon petit-déjeuner à sept heures.");
unit("Se repérer en ville","Les questions avec be","Pour demander où se trouve quelque chose, commence par Where, puis is au singulier ou are au pluriel.",
`Where [is/are/am] the station?|Où est la gare ?|station|A place to catch a train or bus.|Une gare, une station.
Where [are/is/am] the shops?|Où sont les magasins ?|shop|A place to buy things.|Un magasin.
Where [is/are/am] the nearest bank?|Où est la banque la plus proche ?|nearest|Closest to you.|Le plus proche.`,
"The bank is next to the station. The bus stop is in front of the bank.|La banque est à côté de la gare. L’arrêt de bus est devant la banque.|Qu’y a-t-il devant la banque ?|Un arrêt de bus/Une école/Un marché",
"Demande où est l’arrêt de bus le plus proche.|Excuse me, where is the nearest bus stop?|Excusez-moi, où est l’arrêt de bus le plus proche ?");
unit("Demander de l’aide","Can et la base verbale","Après can, le verbe reste à la forme de base, même avec he ou she. Pour une question, place can avant le sujet.",
`Can you [help/helps/to help] me?|Peux-tu m’aider ?|help|Make something easier for someone.|Aider.
She can [speak/speaks/to speak] English.|Elle sait parler anglais.|speak|Use your voice to say words.|Parler.
Can he [repeat/repeats/to repeat] the question?|Peut-il répéter la question ?|repeat|Say or do something again.|Répéter.`,
"Sorry, I don't understand. Can you speak slowly and repeat the last word?|Désolé, je ne comprends pas. Peux-tu parler lentement et répéter le dernier mot ?|Que faut-il répéter ?|Le dernier mot/La première phrase/Une adresse",
"Demande à quelqu’un de parler plus lentement.|Can you speak more slowly, please?|Peux-tu parler plus lentement, s’il te plaît ?");
unit("Raconter son week-end","Le passé simple","Pour une action terminée, les verbes réguliers prennent la terminaison ed. Certains changent complètement, comme go qui devient went.",
`Yesterday we [visited/visit/visiting] the museum.|Hier, nous avons visité le musée.|yesterday|The day before today.|Hier.
Last week I [went/go/going] to the market.|La semaine dernière, je suis allé au marché.|market|A place where people sell goods.|Un marché.
Last night they [watched/watch/watching] a film.|Hier soir, ils ont regardé un film.|last night|The evening or night before today.|Hier soir, la nuit dernière.`,
"On Saturday I visited my aunt. On Sunday we went to the lake and took some photos.|Samedi, j’ai rendu visite à ma tante. Dimanche, nous sommes allés au lac et avons pris des photos.|Qu’ont-ils fait le dimanche ?|Une sortie au lac/Une visite au musée/Des courses en ville",
"Raconte deux choses que tu as faites hier.|I visited a friend and we watched a film.|J’ai rendu visite à un ami et nous avons regardé un film.");
unit("Préparer une sortie","Les projets avec going to","Pour une intention, utilise am, is ou are suivi de going to et de la base verbale.",
`We are going [to travel/travelling/travelled] by bus.|Nous allons voyager en bus.|travel|Go from one place to another.|Voyager.
I [am/is/are] going to book a room.|Je vais réserver une chambre.|book a room|Arrange to stay somewhere.|Réserver une chambre.
She [is/are/am] going to leave early.|Elle va partir tôt.|early|Before the usual time.|Tôt, en avance.`,
"We're going to take the bus to the lake on Friday. We'll come back on Sunday morning.|Nous allons prendre le bus pour le lac vendredi. Nous rentrerons dimanche matin.|Quand le retour est-il prévu ?|Dimanche matin/Vendredi matin/Samedi soir",
"Présente un projet pour le week-end.|I'm going to visit the lake on Saturday.|Je vais visiter le lac samedi.");
unit("Faire ses achats","How much et how many","Emploie how many pour des éléments que tu peux compter et how much pour une quantité globale ou un prix.",
`How [many/much/any] eggs do we need?|De combien d’œufs avons-nous besoin ?|need|Have to have something.|Avoir besoin de.
How [much/many/a] rice is left?|Combien de riz reste-t-il ?|rice|Small grains cooked in water.|Le riz.
How [many/much/one] bottles did you buy?|Combien de bouteilles as-tu achetées ?|bottle|A container for a drink.|Une bouteille.`,
"We need two bottles of water, six eggs and a bag of rice. We already have bread.|Il nous faut deux bouteilles d’eau, six œufs et un sac de riz. Nous avons déjà du pain.|Quel produit a-t-on déjà ?|Le pain/Le riz/Les œufs",
"Demande le prix et le nombre de bouteilles disponibles.|How much is one bottle? How many do you have?|Combien coûte une bouteille ? Combien en avez-vous ?");
unit("Comparer deux options","Le comparatif","Pour comparer, ajoute souvent er aux adjectifs courts, ou place more devant un adjectif long. Le deuxième élément est introduit par than.",
`This bag is [cheaper/cheap/cheapest] than that one.|Ce sac est moins cher que l’autre.|cheap|Not expensive.|Bon marché.
The train is [more/most/many] comfortable than the bus.|Le train est plus confortable que le bus.|comfortable|Pleasant to use or sit in.|Confortable.
My route is shorter [than/that/as] yours.|Mon trajet est plus court que le tien.|route|The way from one place to another.|Un itinéraire.`,
"The blue bag is cheaper, but the red one is bigger. I'll take the red one because I need more space.|Le sac bleu est moins cher, mais le rouge est plus grand. Je prends le rouge car il me faut plus de place.|Pourquoi choisir le sac rouge ?|Pour sa taille/Pour son prix/Pour sa couleur",
"Compare le bus et le train sur le prix et la vitesse.|The bus is cheaper, but the train is faster.|Le bus est moins cher, mais le train est plus rapide.");
unit("Prendre rendez-vous","At, on et in","Avec une heure précise, emploie at. Avec un jour, utilise on. Avec un mois ou une année, utilise in.",
`My appointment is [at/on/in] ten o'clock.|Mon rendez-vous est à dix heures.|appointment|An arranged time to meet.|Un rendez-vous.
Are you free [on/at/in] Monday?|Es-tu disponible lundi ?|free|Available to do something.|Disponible.
Our course begins [in/at/on] July.|Notre cours commence en juillet.|course|A series of lessons.|Un cours, une formation.`,
"Your appointment was on Tuesday at ten. It is now on Thursday at eleven. Please arrive ten minutes early.|Votre rendez-vous était mardi à dix heures. Il est maintenant jeudi à onze heures. Merci d’arriver dix minutes en avance.|Quel est le nouvel horaire du rendez-vous ?|Jeudi à onze heures/Mardi à dix heures/Jeudi à dix heures",
"Propose un rendez-vous pour mardi à neuf heures.|Are you free on Tuesday at nine?|Es-tu disponible mardi à neuf heures ?");
unit("Expliquer ce qui se passe","Le présent continu","Pour ce qui se passe en ce moment, conjugue be puis ajoute ing au verbe principal.",
`I am [waiting/wait/waits] for the bus.|J’attends le bus.|wait for|Stay until something happens.|Attendre.
They [are/is/am] working outside right now.|Ils travaillent dehors en ce moment.|outside|Not inside a building.|Dehors.
Look! She is [carrying/carries/carry] a box.|Regarde ! Elle porte une boîte.|carry|Hold and move something.|Porter, transporter.`,
"I'm waiting outside the office. It's raining, so I'm standing under the big tree near the entrance.|J’attends devant le bureau. Il pleut, alors je reste sous le grand arbre près de l’entrée.|Où la personne s’abrite-t-elle ?|Sous un arbre/Dans le bureau/Dans le bus",
"Explique où tu es et ce que tu fais.|I'm at home and I'm reading a book.|Je suis à la maison et je lis un livre.");
unit("Parler de son expérience","Le present perfect","Pour une expérience sans date précise, emploie have ou has suivi du participe passé. Pour un moment passé et terminé, utilise le prétérit.",
`I have [worked/work/working] abroad twice.|J’ai travaillé deux fois à l’étranger.|abroad|In a different country.|À l’étranger.
She has [led/lead/leads] a small team before.|Elle a déjà dirigé une petite équipe.|lead a team|Guide a group of people.|Diriger une équipe.
They have never [written/wrote/write] a proposal.|Ils n’ont jamais rédigé de proposition.|proposal|A plan put forward for consideration.|Une proposition.`,
"I've worked in customer service for three years. Last year I moved to a smaller team, where I now train new staff.|Je travaille au service client depuis trois ans. L’année dernière, j’ai rejoint une équipe plus petite où je forme maintenant les nouvelles recrues.|Quelle tâche la personne assure-t-elle actuellement ?|Former les recrues/Recruter des clients/Diriger deux services",
"Présente une expérience et précise ce que tu as fait l’année dernière.|I've worked in sales for three years. Last year I led a small team.|Je travaille dans la vente depuis trois ans. L’année dernière, j’ai dirigé une petite équipe.");
unit("Gérer un imprévu","La condition réelle","Pour une conséquence future probable, utilise if suivi du présent simple, puis will et la base verbale dans la proposition principale.",
`If the bus [arrives/will arrive/arriving] late, I'll call you.|Si le bus arrive en retard, je t’appellerai.|late|After the expected time.|En retard.
If we miss the train, we [will take/took/taking] a taxi.|Si nous ratons le train, nous prendrons un taxi.|miss the train|Arrive too late to catch the train.|Rater le train.
If it [rains/will rain/raining], we will move indoors.|S’il pleut, nous rentrerons à l’intérieur.|indoors|Inside a building.|À l’intérieur.`,
"The meeting starts at ten. If the driver gets here after nine thirty, I'll join online instead of taking the bus.|La réunion commence à dix heures. Si le chauffeur arrive après neuf heures et demie, je me connecterai en ligne au lieu de prendre le bus.|Que se passera-t-il si le chauffeur arrive à 9 h 45 ?|Participation en ligne/Annulation de la réunion/Départ en bus",
"Propose une solution si la connexion tombe en panne.|If the connection fails, I'll call you back.|Si la connexion coupe, je te rappellerai.");
unit("Donner un conseil","Should et have to","Should exprime une recommandation. Have to indique une nécessité. Don’t have to signifie que ce n’est pas obligatoire.",
`You should [check/to check/checking] the address.|Tu devrais vérifier l’adresse.|check|Make sure something is correct.|Vérifier.
A badge is required. Visitors [have to/might not/don't have to] wear one.|Le badge est obligatoire. Les visiteurs doivent en porter un.|badge|A small sign showing who you are.|Un badge.
It's optional. You [don't have to/must/have to] attend the workshop.|C’est facultatif. Tu n’es pas obligé de participer à l’atelier.|attend|Be present at an event.|Assister à, participer à.`,
"You have to bring your badge. You don't have to print the programme, but you should save a copy on your phone.|Tu dois apporter ton badge. Il n’est pas nécessaire d’imprimer le programme, mais tu devrais en garder une copie sur ton téléphone.|Qu’est-ce qui est obligatoire ?|Apporter le badge/Imprimer le programme/Apporter un téléphone",
"Recommande une chose à faire avant une réunion.|You should check the agenda in advance.|Tu devrais vérifier l’ordre du jour à l’avance.","meetingAdvice");
unit("Raconter un incident","Le passé continu","Was ou were suivi du verbe en ing décrit une action en cours dans le passé. Le prétérit signale l’événement qui l’interrompt.",
`I [was crossing/cross/am crossing] the street when it started to rain.|Je traversais la rue quand il a commencé à pleuvoir.|cross|Go from one side to the other.|Traverser.
While we were talking, the lights [went out/go out/going out].|Pendant que nous parlions, les lumières se sont éteintes.|go out|Stop giving light.|S’éteindre.
They [were packing/was packing/are packing] when the taxi arrived.|Ils faisaient leurs bagages quand le taxi est arrivé.|pack|Put things in a bag or box.|Faire ses bagages, emballer.`,
"We were preparing the room when the lights went out. Luckily, a colleague found another room before the guests arrived.|Nous préparions la salle quand les lumières se sont éteintes. Heureusement, un collègue a trouvé une autre salle avant l’arrivée des invités.|Comment le problème a-t-il été résolu ?|En changeant de salle/En annulant la rencontre/En réparant la lumière",
"Décris une action interrompue par un appel.|I was writing a report when the phone rang.|Je rédigeais un rapport quand le téléphone a sonné.");
unit("Demander des précisions","Les questions indirectes","Après Could you tell me ou Do you know, garde l’ordre sujet puis verbe. Pour une question fermée, ajoute if ou whether.",
`Could you tell me where [the exit is/is the exit/does the exit]?|Pourriez-vous me dire où est la sortie ?|exit|A way out of a place.|Une sortie.
Do you know [whether/who/what] the office is open?|Savez-vous si le bureau est ouvert ?|whether|Introduces a yes or no question.|Si, dans une question indirecte.
Could you tell me when [the train leaves/does the train leave/leaves the train]?|Pourriez-vous me dire quand part le train ?|leave|Depart from a place.|Partir, quitter un lieu.`,
"Could you tell me whether the library is open on Saturdays? I checked the website, but it only lists weekday hours.|Pourriez-vous me dire si la bibliothèque est ouverte le samedi ? Le site donne seulement les horaires en semaine.|Quelle information manque sur le site ?|Les horaires du samedi/L’adresse de la bibliothèque/Les horaires du lundi",
"Demande poliment où se trouve la salle de réunion.|Could you tell me where the meeting room is?|Pourriez-vous m’indiquer où se trouve la salle de réunion ?");
unit("Décrire une personne","Les propositions relatives","Who désigne une personne, which une chose et where un lieu dans lequel une action se passe.",
`Meet the guide [who/where/which] showed us around.|Voici le guide qui nous a fait visiter les lieux.|guide|Someone who shows you a place.|Un guide, une guide.
This is the tool [which/who/where] saves us time.|Voici l’outil qui nous fait gagner du temps.|save time|Use less time.|Gagner du temps.
This is the village [where/which/who] I grew up.|C’est le village où j’ai grandi.|grow up|Become an adult.|Grandir.`,
"The woman who welcomed us is our guide. She grew up in the village where we'll spend the night.|La femme qui nous a accueillis est notre guide. Elle a grandi dans le village où nous passerons la nuit.|Que sait-on de la guide ?|Elle a grandi dans ce village/Elle arrive ce soir/Elle possède l’hôtel",
"Décris une personne qui t’aide à apprendre.|I have a friend who speaks English with me.|J’ai un ami qui parle anglais avec moi.");
unit("Défendre une proposition","La concession","Although et even though introduisent une proposition avec sujet et verbe. Despite est suivi d’un nom ou d’une forme en ing.",
`[Although/Despite/In spite of] time was limited, we reached an agreement.|Bien que le temps ait été limité, nous avons trouvé un accord.|reach an agreement|Agree on a solution.|Parvenir à un accord.
[Despite/Although/Even though] the delay, nobody complained.|Malgré le retard, personne ne s’est plaint.|delay|A period of waiting beyond the expected time.|Un retard.
[Despite/Although/Even though] facing setbacks, the team stayed focused.|Malgré les revers, l’équipe est restée concentrée.|setback|A problem that slows progress.|Un revers, un contretemps.`,
"Although the original proposal would cost less, I favour the revised one. It includes staff training, which should reduce delays later on.|Même si la proposition initiale coûterait moins cher, je préfère la version révisée. Elle inclut une formation qui devrait réduire les retards à terme.|Quel argument justifie la préférence de la personne ?|La formation incluse/Le coût initial inférieur/Le délai déjà réduit",
"Défends une solution en reconnaissant un inconvénient.|Although it takes longer, this approach is more reliable.|Même si elle prend plus de temps, cette approche est plus fiable.");
unit("Imaginer une autre solution","Le conditionnel hypothétique","Pour une hypothèse présente ou future peu probable, utilise if et le prétérit, puis would et la base verbale.",
`If I [had/have/will have] more time, I would learn to code.|Si j’avais plus de temps, j’apprendrais à programmer.|code|Write instructions for a computer.|Programmer.
We [would expand/expanded/expanding] if we had enough space.|Nous nous agrandirions si nous avions assez de place.|expand|Become larger or more extensive.|S’agrandir.
If they [offered/offer/will offer] flexible hours, I would apply.|S’ils proposaient des horaires flexibles, je postulerais.|flexible hours|Working times that can be adjusted.|Des horaires flexibles.`,
"If we had a larger room, we could invite both groups together. For now, we'll have to run the workshop twice.|Si nous avions une salle plus grande, nous pourrions inviter les deux groupes ensemble. Pour le moment, il faudra organiser deux séances.|Quelle décision concrète est prise ?|Organiser deux séances/Louer une nouvelle salle/Réunir les deux groupes",
"Explique ce que tu changerais avec plus de ressources.|If we had more staff, we would extend our opening hours.|Si nous avions plus de personnel, nous prolongerions nos heures d’ouverture.");
unit("Expliquer une procédure","La voix passive","Quand le résultat compte davantage que l’auteur de l’action, utilise be au temps voulu et le participe passé.",
`Every request [is reviewed/review/reviewing] by two people.|Chaque demande est examinée par deux personnes.|request|An act of asking for something.|Une demande.
The files [were sent/was sent/sending] yesterday.|Les dossiers ont été envoyés hier.|file|A collection of related information.|Un dossier, un fichier.
The final draft will [be shared/share/shared] with everyone.|La version finale sera communiquée à tout le monde.|draft|A preliminary version of a text.|Un projet de texte, une ébauche.`,
"Applications are checked on Monday. Those with missing documents are returned, while complete files are sent to the panel on Wednesday.|Les candidatures sont vérifiées lundi. Les dossiers incomplets sont renvoyés, les dossiers complets sont transmis au jury mercredi.|Que reçoit le jury mercredi ?|Les dossiers complets/Tous les dossiers/Les justificatifs manquants",
"Explique en deux étapes comment les dossiers sont traités.|Files are checked first. They are then sent to the panel.|Les dossiers sont d’abord vérifiés. Ils sont ensuite transmis au jury.");
unit("Rapporter une discussion","Le discours indirect","Lorsqu’on raconte au passé un propos antérieur, will devient souvent would et le présent devient souvent un passé. Tell exige un destinataire.",
`She told us she [would reply/will replying/reply] the following day.|Elle nous a dit qu’elle répondrait le lendemain.|the following day|The day after the one mentioned.|Le lendemain.
He [told/said/spoke] me the venue had changed.|Il m’a dit que le lieu avait changé.|venue|The place chosen for an event.|Le lieu d’un événement.
They [said/told/asked] that the shipment had arrived.|Ils ont déclaré que l’envoi était arrivé.|shipment|Goods sent together.|Un envoi de marchandises.`,
"The coordinator said the venue had changed. She told me she would send directions once the booking was confirmed.|La coordinatrice a dit que le lieu avait changé. Elle m’a promis un itinéraire après confirmation de la réservation.|À quelle condition enverra-t-elle l’itinéraire ?|Après confirmation de la réservation/Après l’arrivée des invités/Après la réunion",
"Rapporte la promesse d’un collègue de rappeler plus tard.|He told me he would call back later.|Il m’a dit qu’il rappellerait plus tard.");
unit("Faire le point sur un projet","Le futur antérieur","Pour une action qui sera terminée avant un moment futur, emploie will have et le participe passé.",
`By Friday, we will have [completed/complete/completing] the survey.|D’ici vendredi, nous aurons terminé l’enquête.|survey|A set of questions used to gather data.|Une enquête.
By noon, she [will have sent/will sending/has send] the update.|D’ici midi, elle aura envoyé le compte rendu.|by noon|At or before midday.|D’ici midi.
By next week, they will [have reached/has reached/having reached] their target.|D’ici la semaine prochaine, ils auront atteint leur cible.|target|A result you aim to achieve.|Un objectif, une cible.`,
"By Friday we'll have collected all the responses. Analysing them will take another week, so don't expect a final report this month.|D’ici vendredi, nous aurons toutes les réponses. L’analyse prendra une semaine de plus, donc le rapport final ne sera pas prêt ce mois-ci.|Quelle étape sera terminée vendredi au plus tard ?|La collecte des réponses/L’analyse complète/La publication du rapport",
"Annonce ce qui sera terminé d’ici lundi.|By Monday, we will have checked all the figures.|D’ici lundi, nous aurons vérifié tous les chiffres.");
unit("Tirer une leçon du passé","Le troisième conditionnel","Pour imaginer une autre issue dans le passé, utilise if avec had et le participe passé, puis would have et le participe passé.",
`If we [had left/leave/would leave] earlier, we would have arrived on time.|Si nous étions partis plus tôt, nous serions arrivés à l’heure.|on time|At the planned time.|À l’heure.
We would have [avoided/avoid/avoiding] the error if we had checked.|Nous aurions évité l’erreur si nous avions vérifié.|avoid|Prevent something from happening.|Éviter.
If I had known, I [would have warned/will warn/warn] the team.|Si j’avais su, j’aurais prévenu l’équipe.|warn|Tell someone about a possible problem.|Avertir, prévenir.`,
"If we'd tested the equipment earlier, we would have noticed the fault. Next time we'll run a check the day before the event.|Si nous avions testé le matériel plus tôt, nous aurions remarqué la panne. La prochaine fois, nous vérifierons la veille de l’événement.|Quelle leçon l’équipe retient-elle ?|Vérifier le matériel la veille/Remplacer tout le matériel/Reporter la prochaine rencontre",
"Explique comment une erreur aurait pu être évitée.|If we had checked the dates, we would have avoided the delay.|Si nous avions vérifié les dates, nous aurions évité le retard.");
unit("Nuancer une conclusion","Les modaux de déduction","Pour tirer une conclusion sur le passé, utilise must have pour une forte probabilité, might have pour une possibilité et can’t have pour une impossibilité, puis le participe passé.",
`Given the uncertainty, the figures might [have shifted/shifted/have shift] since May.|Vu l’incertitude, les chiffres ont peut-être changé depuis mai.|shift|Change in position or amount.|Évoluer, changer.
The discrepancy must [have arisen/arose/have arose] during the transfer.|L’écart a dû survenir pendant le transfert.|arise|Come into existence.|Survenir.
That signature can't [have been/has been/being] genuine.|Cette signature ne pouvait pas être authentique.|genuine|Real rather than artificial or false.|Authentique.`,
"The initial estimates might have overstated demand. Still, given the small sample, it would be premature to rule out a recovery.|Les premières estimations ont peut-être surestimé la demande. Vu la petite taille de l’échantillon, il serait prématuré d’exclure une reprise.|Quelle position adopte la personne ?|Elle réserve son jugement/Elle exclut une reprise/Elle confirme les estimations",
"Exprime une hypothèse prudente sur une baisse des ventes.|Demand may have shifted, but the evidence is still limited.|La demande a peut-être évolué, mais les données restent limitées.");
unit("Mettre un résultat en relief","L’inversion emphatique","Après un adverbe restrictif en tête de phrase comme rarely ou never, place l’auxiliaire avant le sujet. Après only when, inverse dans la principale.",
`Rarely [have we seen/we have seen/have seen we] such a sharp decline.|Nous avons rarement constaté une baisse aussi nette.|sharp decline|A sudden or marked fall.|Une forte baisse.
Only then [did we grasp/we grasped/did we grasped] the scale of the issue.|C’est seulement alors que nous avons saisi l’ampleur du problème.|grasp|Understand something fully.|Saisir, comprendre.
Never before [had they faced/they had faced/had faced they] such scrutiny.|Jamais auparavant ils n’avaient subi un tel examen.|scrutiny|Very close examination.|Un examen minutieux.`,
"Only when the survey was repeated in rural areas did the extent of the gap become apparent. The first sample had covered cities alone.|L’ampleur de l’écart n’est apparue qu’après la reprise de l’enquête en milieu rural. Le premier échantillon ne couvrait que les villes.|Pourquoi l’écart était-il passé inaperçu ?|L’échantillon initial était uniquement urbain/Les chiffres étaient confidentiels/Le second sondage était plus court",
"Souligne que c’est seulement après un débat que le groupe a compris.|Only after the debate did we grasp the implications.|Ce n’est qu’après le débat que nous avons compris les implications.");
unit("Synthétiser des faits","Les propositions participiales","Quand les deux propositions ont le même sujet, having suivi du participe passé indique une action déjà achevée. Le participe présent peut exprimer une action simultanée.",
`Having [reviewed/review/reviewing] the evidence, we revised our stance.|Après avoir examiné les éléments disponibles, nous avons revu notre position.|stance|A position on a particular issue.|Une position, un point de vue.
[Drawing/Draw/Have draw] on local expertise, we refined the plan.|En nous appuyant sur le savoir-faire local, nous avons affiné le plan.|draw on|Make use of a resource.|S’appuyer sur.
Having [taken/took/take] stock of the risks, we proceeded.|Après avoir évalué les risques, nous avons poursuivi.|take stock of|Assess a situation carefully.|Faire le point sur.`,
"Having consulted the local teams, we retained the original timeline but shifted resources towards training. That was their most consistent request.|Après consultation des équipes locales, nous avons maintenu le calendrier, mais réaffecté des ressources à la formation. C’était leur demande la plus fréquente.|Quel élément reste inchangé ?|Le calendrier/La répartition des ressources/Le budget de formation",
"Résume une décision prise après une consultation.|Having consulted the team, we revised the timeline.|Après avoir consulté l’équipe, nous avons revu le calendrier.");
unit("Négocier sous conditions","Les conditions formelles","Provided that et as long as expriment une condition. En style formel, should placé avant le sujet peut remplacer if pour une éventualité.",
`[Should/Would/Did] you require clarification, please contact us.|Si vous avez besoin d’éclaircissements, contactez-nous.|clarification|An explanation that makes a point clearer.|Un éclaircissement.
We can proceed provided [that/what/than] the terms remain unchanged.|Nous pouvons avancer pourvu que les conditions restent inchangées.|terms|The conditions of an agreement.|Les conditions.
Should a dispute [arise/arises/arose], both parties will meet.|En cas de différend, les deux parties se rencontreront.|dispute|A serious disagreement.|Un différend.`,
"We could waive the fee provided that the order is confirmed this week. Should the quantity fall below fifty, however, the standard rate would apply.|Nous pourrions renoncer aux frais si la commande est confirmée cette semaine. En dessous de cinquante unités, le tarif habituel s’appliquerait toutefois.|Quel cas exclut la remise même cette semaine ?|Une commande de quarante unités/Une commande de soixante unités/Une confirmation le lundi",
"Accepte une proposition sous réserve d’une confirmation écrite.|We can proceed provided that you confirm the terms in writing.|Nous pouvons avancer à condition que vous confirmiez les conditions par écrit.");
unit("Distinguer cause et conséquence","Les conditionnels mixtes","Pour relier une hypothèse passée à un résultat présent, emploie if avec had et le participe passé, puis would et la base verbale.",
`If we had invested earlier, we [would be/will be/would have be] better prepared now.|Si nous avions investi plus tôt, nous serions mieux préparés maintenant.|better prepared|More ready to deal with something.|Mieux préparé.
If she [had accepted/accepts/would accept] the offer last year, she would live abroad now.|Si elle avait accepté l’offre l’an dernier, elle habiterait aujourd’hui à l’étranger.|offer|A proposal that can be accepted or refused.|Une offre.
Had we secured funding then, the centre [would operate/will operated/operate] independently today.|Si nous avions obtenu des fonds à l’époque, le centre fonctionnerait aujourd’hui de façon autonome.|secure funding|Obtain money for a project.|Obtenir un financement.`,
"Had we kept the regional offices open, we would be better placed to respond today. At the time, the savings seemed compelling.|Si nous avions gardé les antennes ouvertes, nous serions mieux placés pour agir aujourd’hui. À l’époque, les économies semblaient convaincantes.|Que laisse entendre la personne ?|Une économie passée limite la réaction actuelle/Les antennes sont encore ouvertes/Les dépenses n’ont jamais diminué",
"Relie une décision passée à une difficulté actuelle.|If we had kept the records, we would know the answer now.|Si nous avions conservé les dossiers, nous connaîtrions la réponse aujourd’hui.");
unit("Construire un argument précis","Les structures de mise en relief","Pour isoler une idée, utilise What suivi d’une proposition puis be et l’élément mis en valeur. Avec It is, introduis la suite par that ou who.",
`[What/Which/That] matters most is accountability.|Ce qui importe le plus, c’est la responsabilité de rendre des comptes.|accountability|A duty to explain and justify actions.|L’obligation de rendre des comptes.
It was the lack of evidence [that/what/where] undermined the claim.|C’est le manque de preuves qui a fragilisé l’affirmation.|undermine|Weaken the basis of something.|Fragiliser, compromettre.
What the proposal lacks [is/are/be] a clear rationale.|Ce qui manque à la proposition, c’est une justification claire.|rationale|The underlying reason for a decision.|Une justification, une logique.`,
"What concerns me most is not the cost itself but the lack of a credible alternative if the pilot fails. We need a fallback before we commit.|Ce qui m’inquiète le plus, ce n’est pas le coût lui-même, mais l’absence de solution crédible en cas d’échec du projet pilote. Il faut une solution de repli avant de s’engager.|Quelle est la priorité défendue ?|Prévoir une solution de repli/Réduire le budget/Annuler l’essai",
"Reformule ta priorité en insistant sur la qualité des données.|What matters most is the reliability of the data.|Ce qui compte le plus, c’est la fiabilité des données.");
const placement=[
["I ___ a student.","am/is/are","Avec I, on utilise am."],["Where ___ you from?","are/is/be","Avec you, utilise are."],["She ___ two brothers.","has/have/having","Have devient has à la troisième personne."],
["Last Friday, we ___ home early.","came/come/coming","Le passé de come est came."],["He is taller ___ his sister.","than/then/as","Le comparatif est suivi de than."],["What are you ___ right now?","doing/do/did","Le présent continu se forme avec be et le verbe en ing."],
["I have lived here ___ 2020.","since/for/during","Since indique le point de départ."],["Do you know where ___?","she lives/does she live/lives she","Une question indirecte garde l’ordre sujet-verbe."],["If I see her, I ___ her the news.","will tell/told/telling","Conséquence future d’une condition réelle."],
["I wish I ___ more time right now.","had/have/will have","Wish suivi du prétérit exprime un souhait irréel au présent."],["The results ___ before the meeting started.","had been published/have publish/are publishing","Le past perfect passif indique une action antérieure."],["He denied ___ the document.","signing/to sign/sign","Deny est suivi d’un verbe en ing."],
["Seldom ___ such a persuasive case.","have I heard/I have heard/have heard I","Seldom en tête de phrase entraîne une inversion."],["Had I known, I ___ sooner.","would have acted/will act/would acting","Had I known remplace If I had known."],["The plan is sound, ___ somewhat ambitious.","albeit/despite/whereas","Albeit peut introduire un adjectif de concession."]];

// Short reading texts are deliberately different from the listening practice.
const reading=`Hello! My name is Alice. I'm from Ghana and I live in Kigali.|Bonjour ! Je m’appelle Alice. Je viens du Ghana et j’habite à Kigali.|D’où vient Alice ?|Du Ghana/Du Kenya/Du Rwanda
My name is Ed. My father is a driver. My mother is a teacher.|Je m’appelle Ed. Mon père est chauffeur. Ma mère est enseignante.|Quel est le métier de la mère d’Ed ?|Enseignante/Chauffeuse/Infirmière
Our café is open today. We have tea and coffee, but no milk.|Notre café est ouvert aujourd’hui. Nous avons du thé et du café, mais pas de lait.|Quel produit manque ?|Le lait/Le café/Le thé
I finish school at four. At five, I play football. I eat at seven.|Je termine l’école à quatre heures. À cinq heures, je joue au football. Je mange à sept heures.|À quelle heure commence le football ?|À cinq heures/À quatre heures/À sept heures
The park is next to the school. The shops are opposite the park.|Le parc est à côté de l’école. Les boutiques sont en face du parc.|Où sont les boutiques ?|En face du parc/Dans le parc/Dans l’école
I can read English. I need help with this word. Can you say it again?|Je sais lire l’anglais. J’ai besoin d’aide avec ce mot. Peux-tu le redire ?|Que demande la personne ?|De répéter un mot/D’écrire une lettre/De lire un livre
Last Saturday, I stayed home because it rained. My friends came over and we cooked together.|Samedi dernier, je suis resté chez moi car il pleuvait. Mes amis sont venus et nous avons cuisiné ensemble.|Pourquoi la personne est-elle restée chez elle ?|À cause de la pluie/Pour faire ses devoirs/Pour dormir
The train is full, so we are going to drive to the coast. My sister will bring the food.|Le train est complet, alors nous irons à la côte en voiture. Ma sœur apportera le repas.|Quel moyen de transport est prévu ?|La voiture/Le train/Le bateau
Please buy three apples and a bottle of water. There is enough juice at home.|Achète trois pommes et une bouteille d’eau, s’il te plaît. Il y a assez de jus à la maison.|Que faut-il acheter comme boisson ?|De l’eau/Du jus/Du lait
I prefer the small flat. It is farther from the office, but the rent is lower.|Je préfère le petit appartement. Il est plus loin du bureau, mais le loyer est moins élevé.|Quel est l’avantage du petit appartement ?|Le loyer réduit/La proximité du bureau/Sa grande cuisine
I can't meet on Friday. Is Saturday at two still possible? Please call me tonight.|Je ne peux pas venir vendredi. Samedi à deux heures est-il toujours possible ? Appelle-moi ce soir, s’il te plaît.|Quand la personne attend-elle un appel ?|Ce soir/Samedi à deux heures/Vendredi matin
The children are playing inside while their parents are working in the garden.|Les enfants jouent à l’intérieur pendant que leurs parents travaillent dans le jardin.|Qui est dans le jardin ?|Les parents/Les enfants/Tout le monde
I've used spreadsheets for years, but this is my first week managing a team. My supervisor is helping me plan our meetings.|J’utilise des tableurs depuis des années, mais c’est ma première semaine à la tête d’une équipe. Mon responsable m’aide à organiser nos réunions.|Quelle responsabilité est nouvelle ?|Encadrer une équipe/Utiliser un tableur/Rédiger des rapports
Our printer has stopped working. If it is still out of order tomorrow, we will send digital copies to all guests.|Notre imprimante est en panne. Si elle ne fonctionne toujours pas demain, nous enverrons des copies numériques à tous les invités.|Dans quel cas enverra-t-on des fichiers ?|Si la panne persiste/Si des invités annulent/Si le papier arrive
All visitors must register at the main desk. A guided tour is available, but joining it is optional.|Tous les visiteurs doivent s’enregistrer à l’accueil. Une visite guidée est proposée, mais elle est facultative.|Quelle formalité est obligatoire ?|S’inscrire à l’accueil/Faire la visite guidée/Apporter une photo
I was looking for my keys when I heard a knock. A neighbour had found them by the gate and brought them back.|Je cherchais mes clés quand on a frappé. Un voisin les avait trouvées près du portail et me les rapportait.|Pourquoi le voisin est-il venu ?|Pour rendre les clés/Pour emprunter un objet/Pour ouvrir le portail
Could you confirm whether the workshop includes lunch? If not, I'd like to order sandwiches for my colleagues.|Pourriez-vous confirmer si le déjeuner est inclus dans l’atelier ? Sinon, je voudrais commander des sandwichs pour mes collègues.|De quoi dépend la commande ?|De la prise en charge du repas/Du lieu de réunion/De l’heure du départ
The woman who runs the bookshop also organises a club where readers exchange novels every month.|La femme qui tient la librairie organise aussi un club où les lecteurs échangent des romans chaque mois.|Que font les membres du club ?|Ils échangent des livres/Ils vendent des journaux/Ils écrivent des romans
Despite a promising trial, the committee postponed the launch. Members want evidence that the service remains affordable outside major cities.|Malgré un essai prometteur, le comité a reporté le lancement. Les membres veulent s’assurer que le service reste abordable hors des grandes villes.|Que souhaite vérifier le comité ?|Le coût hors des grandes villes/L’identité des membres/Le nombre de villes
If our office were closer to the station, more staff would take the train. For now, the company is considering a shuttle.|Si le bureau était plus proche de la gare, davantage de collègues prendraient le train. Pour l’instant, l’entreprise envisage une navette.|Quelle mesure est à l’étude ?|Une navette/La fermeture de la gare/Un nouveau bureau
Each proposal is reviewed independently before the panel meets. Names are removed so that reviewers focus on the ideas.|Chaque proposition est étudiée séparément avant la réunion du jury. Les noms sont retirés pour que le jury se concentre sur les idées.|Pourquoi masquer les noms ?|Pour privilégier le contenu/Pour réduire les coûts/Pour éviter une réunion
Our supplier said the replacement parts had been dispatched, but the tracking page still shows the original order. We have requested a new reference.|Notre fournisseur affirme avoir expédié les pièces de rechange, mais le suivi affiche encore la première commande. Nous avons demandé une nouvelle référence.|Pourquoi demander une référence ?|Pour suivre le nouvel envoi/Pour annuler l’achat/Pour commander davantage
By August, the team will have opened three new centres. Training will continue until November, when the first evaluation is due.|D’ici août, l’équipe aura ouvert trois nouveaux centres. La formation se poursuivra jusqu’en novembre, date de la première évaluation.|Que prévoit-on en novembre ?|Une première évaluation/L’ouverture des trois centres/La fin du projet
Had the summary been shared in advance, everyone could have prepared questions. Instead, most of the session was spent reading it.|Si la synthèse avait été distribuée à l’avance, chacun aurait pu préparer des questions. La séance a surtout servi à la lire.|Quel changement aurait aidé les participants ?|Recevoir la synthèse plus tôt/Écourter la lecture/Reporter la rédaction
The apparent rise in complaints may reflect a simpler reporting process. Without comparable figures, it would be misleading to infer that service quality has fallen.|La hausse apparente des plaintes peut tenir à une procédure simplifiée. Sans chiffres comparables, il serait trompeur de conclure à une baisse de qualité.|Quelle autre explication est avancée ?|Il est plus facile de signaler un problème/Les effectifs ont diminué/Les tarifs ont augmenté
Not until independent reviewers examined the underlying figures did the inconsistency come to light. The summary alone had given no cause for concern.|L’incohérence n’est apparue qu’après un examen indépendant des données de base. La synthèse seule n’avait rien révélé d’inquiétant.|Qu’est-ce qui a permis de repérer l’incohérence ?|L’examen des données sources/La première synthèse/Un changement de calendrier
Having ruled out an immediate expansion, the board agreed to test a smaller service in two districts before considering a wider launch.|Après avoir écarté une extension immédiate, le conseil a décidé de tester un service plus modeste dans deux districts avant d’envisager un déploiement élargi.|Quelle stratégie est retenue ?|Un essai à petite échelle/Un abandon définitif/Une extension immédiate
We are prepared to extend the deadline, provided that the revised draft addresses the reviewers' main concerns. Minor stylistic changes alone will not suffice.|Nous acceptons de prolonger le délai si la nouvelle version répond aux préoccupations majeures des évaluateurs. De simples retouches de style ne suffiront pas.|De quoi dépend la prolongation ?|De corrections de fond/De la seule mise en page/D’un changement d’évaluateurs
If the original designers had allowed for growth, the building would serve our present needs. Renovation now seems unavoidable, despite the disruption it entails.|Si les concepteurs avaient anticipé la croissance, le bâtiment répondrait aux besoins actuels. Une rénovation semble désormais inévitable malgré les perturbations attendues.|Quelle hypothèse sous-tend le raisonnement ?|La croissance a été sous-estimée/Le bâtiment est trop grand/Les besoins ont diminué
It is the timing of the announcement, rather than its content, that has drawn criticism. Staff learned of the changes only after the public statement was issued.|C’est le moment de l’annonce qui a provoqué les critiques. Le personnel n’a découvert les changements qu’après le communiqué public.|Quel reproche peut-on déduire ?|Le personnel aurait dû être informé plus tôt/Les changements étaient incompréhensibles/Le communiqué était trop long`.split('\n').map(r=>{let [text,trans,prompt,c]=r.split('|');return {text,trans,prompt,opts:c.split('/')}});

