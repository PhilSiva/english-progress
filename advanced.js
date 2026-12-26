"use strict";
// Append only. Course and card identifiers are also used in older backups.
levels.push('C2');
levelNames.push('Maîtrise');
goals.push('Saisir les sous-entendus, changer de registre et défendre des nuances fines');
function advancedUnit(title,topic,rule,gaps,audio,task,passage){
 unit(title,topic,rule,gaps,audio,task);
 const [text,trans,prompt,choices]=passage.split('|');
 reading.push({text,trans,prompt,opts:choices.split('/')});
}
advancedUnit("Lire entre les lignes","La litote et l’ironie",
"Not exactly et hardly peuvent atténuer une critique. Le contexte et l’intonation permettent de distinguer un éloge sincère d’une remarque ironique.",
`Three hours in a queue is [hardly/hard/hardly ever] my idea of fun.|Trois heures de queue, ce n’est guère ma conception du plaisir.|hardly my idea of fun|An understated way of saying something is unpleasant.|Très peu pour moi.
Calling it a setback would be [an understatement/an understating/understatedly].|Parler de contretemps serait un euphémisme.|an understatement|A description that makes something sound less serious.|Un euphémisme.
The ending left [a lot/many/much of] to be desired.|La fin laissait vraiment à désirer.|leave a lot to be desired|To be far less satisfactory than expected.|Laisser à désirer.`,
"Well, that was a masterclass in punctuality. By the time the band came on, half the audience had gone home. Still, those last two songs almost made up for the wait.|Quelle leçon de ponctualité ! La moitié du public était déjà partie quand le groupe est monté sur scène. Les deux dernières chansons ont presque compensé l’attente.|Que pense la personne du concert ?|Elle critique le retard mais a apprécié la fin/Elle admire la ponctualité du groupe/Elle est partie avant le début",
"Critique avec humour le retard d’un ami sans l’accabler.|Well, you're not exactly early, are you?|Eh bien, tu n’es pas vraiment en avance, si ?",
"The host called the flat snug. Having spent a week negotiating access to the kettle whenever my partner opened the fridge, I can see why the photographs had been taken from the landing.|L’hôte disait que le logement était douillet. Après une semaine à négocier l’accès à la bouilloire dès que mon partenaire ouvrait le frigo, je comprends pourquoi les photos avaient été prises depuis le palier.|Que suggère la mention du palier ?|L’appartement est exigu/Le couloir est mal éclairé/L’hôte habite sur le palier");
advancedUnit("Désamorcer une tension","Les concessions en tête de phrase",
"Much as introduit un sentiment que l’on reconnaît avant d’exprimer une réserve. Adjectif + though + sujet + verbe permet aussi de concéder un point.",
`[Much as/However much as/Even as much] I value your advice, I need to decide for myself.|Même si ton avis compte pour moi, je dois décider moi-même.|value your advice|To consider your advice important.|Accorder de la valeur à ton avis.
Tempting [though/despite/however] it sounds, I'd rather stay in.|Aussi tentant que cela paraisse, je préfère rester chez moi.|tempting|Attractive enough to make you consider it.|Tentant.
Be that [as/like/so] it may, we owe her an apology.|Quoi qu’il en soit, nous lui devons des excuses.|be that as it may|Even if what was said is true.|Quoi qu’il en soit.`,
"Far be it from me to tell you who to invite. It's just that, given how things ended between them, a quiet word with each of them beforehand might spare us all an awkward evening.|Loin de moi l’idée de te dire qui inviter. Vu la façon dont ça s’est terminé entre eux, parler discrètement à chacun éviterait peut-être une soirée gênante.|Quel est le conseil implicite ?|Prévenir les deux personnes séparément/Annuler la soirée/Ne plus inviter personne",
"Reconnais la déception d’un proche tout en maintenant ta décision.|Much as I understand your disappointment, I can't change my mind.|Je comprends ta déception, mais je ne peux pas revenir sur ma décision.",
"I take your point about the noise. What I can't quite reconcile with it is your insistence that the only suitable venue for the neighbourhood party is our shared courtyard.|Je comprends ta remarque sur le bruit. J’ai plus de mal à la concilier avec ton insistance pour organiser la fête dans notre cour commune.|Que souligne l’auteur ?|Une contradiction dans le raisonnement/Le manque de place dans la cour/Une interdiction de faire du bruit");
advancedUnit("Revenir sur un malentendu","Rectification et portée de la négation",
"Not so much X as Y déplace l’accent. It’s not that X, it’s that Y écarte une interprétation avant de proposer la sienne.",
`It wasn't so much the cost [as/than/like] the principle that bothered me.|Ce n’était pas tant le prix que le principe qui me gênait.|not so much ... as|Used to correct the emphasis of a statement.|Pas tant… que.
[What/That/Which] I took issue with was the tone.|C’est le ton que j’ai contesté.|take issue with|To disagree with a particular point.|Contester.
I meant [no/none/not] offence by it.|Je ne voulais blesser personne.|mean no offence|To have no intention of upsetting someone.|Ne pas vouloir offenser.`,
"When I said I needed space, I didn't mean you should move out. What I had in mind was the odd evening to myself, without having to account for every minute of it.|Quand j’ai parlé d’espace, je ne te demandais pas de déménager. Je pensais à une soirée de temps en temps pour moi, sans avoir à justifier chaque minute.|Quel besoin exprime la personne ?|Un peu de temps pour elle/Une séparation définitive/Un appartement plus grand",
"Précise que c’est le ton et non le désaccord qui t’a blessé.|It wasn't so much the disagreement as the tone that hurt me.|C’est moins le désaccord que le ton qui m’a blessé.",
"To say I regretted the move would be misleading. I missed the ease of dropping in on friends, certainly, but not the sense that every decision I made was common knowledge by teatime.|Dire que je regrettais le déménagement serait trompeur. Les visites spontanées me manquaient, mais pas le fait que tout se sache avant le goûter.|Quel sentiment domine ?|Une nostalgie tempérée par le goût de la liberté/Le désir de repartir immédiatement/Une indifférence aux amis");
advancedUnit("Raconter un tournant","Inversion et effet de surprise",
"Après little, scarcely ou no sooner placés en tête de proposition, inverse l’auxiliaire et le sujet. No sooner appelle than, scarcely appelle when.",
`Little [did I know/I knew/I did know] that we'd meet again.|Je ne me doutais pas que nous nous reverrions.|little did I know|I was completely unaware at the time.|J’étais loin de me douter.
Scarcely had we sat down [when/than/that] the lights went out.|À peine étions-nous assis que la lumière s’est éteinte.|scarcely|Only just, with almost no time in between.|À peine.
No sooner [had I left/I had left/had left I] than she called.|À peine étais-je parti qu’elle a appelé.|no sooner ... than|Immediately after the first event.|À peine… que.`,
"I nearly gave the reunion a miss. As luck would have it, I missed the last train home, ended up staying for breakfast and met the person who, years later, would talk me into writing that book.|J’ai failli manquer les retrouvailles. Par un heureux hasard, j’ai raté le dernier train, je suis resté pour le petit déjeuner et j’ai rencontré la personne qui m’a convaincu des années plus tard d’écrire ce livre.|Pourquoi ce train manqué est-il important ?|Il a permis une rencontre déterminante/Il a empêché la publication du livre/Il a mis fin aux retrouvailles",
"Raconte une rencontre dont tu ignorais alors l’importance.|Little did I know that this stranger would become my closest friend.|Je ne me doutais pas que cet inconnu deviendrait mon ami le plus proche.",
"Had it not been for a misprint in the programme, I would have been at the lecture next door. Instead I wandered into a rehearsal and, three decades on, I still play with that orchestra.|Sans une coquille dans le programme, j’aurais assisté à la conférence voisine. Je suis entré par hasard à une répétition et, trente ans plus tard, je joue toujours dans cet orchestre.|Quelle lecture du récit est justifiée ?|Une erreur a ouvert une voie durable/La conférence portait sur la musique/Le narrateur a abandonné l’orchestre");
advancedUnit("Peser les témoignages","Les réserves et les sources",
"By all accounts évoque des témoignages convergents. For all we know marque une incertitude. L’infinitif parfait situe un événement rapporté avant le moment de parole.",
`[By/With/From] all accounts, the place was packed.|De l’avis général, la salle était comble.|by all accounts|According to what several people say.|D’après tous les témoignages.
The letter is said [to have vanished/having vanished/that vanished] long ago.|La lettre aurait disparu il y a longtemps.|be said to have|Used to report an unverified past event.|Aurait, selon certaines sources.
[For/Despite/With] all we know, they may still be there.|Il se peut très bien qu’ils soient toujours là.|for all we know|As far as our limited knowledge goes.|Pour autant qu’on le sache.`,
"Everyone seems to remember the bakery closing overnight. Yet the old receipts put it in business well into June. My guess is they're thinking of the café next door, though I wouldn't swear to it.|Tout le monde se souvient d’une fermeture soudaine de la boulangerie. Les reçus attestent pourtant une activité en juin. Je pense à une confusion avec le café voisin, sans certitude.|Quelle distinction faut-il faire ?|Les reçus sont une preuve, la confusion une hypothèse/Les reçus prouvent la fermeture du café/Les témoins ont tous changé d’avis",
"Rapporte une rumeur de fermeture en marquant tes réserves.|The shop is said to be closing, but I wouldn't swear to it.|On dit que le magasin va fermer, mais je n’en mettrais pas ma main au feu.",
"The two memoirs agree down to the colour of the curtains. That would be compelling corroboration were it not for the fact that the later author had edited the earlier account.|Les deux récits concordent jusqu’à la couleur des rideaux. La preuve serait convaincante si le second auteur n’avait pas révisé le premier récit.|Pourquoi relativiser cette concordance ?|Les sources ne sont pas indépendantes/Les rideaux ont changé de couleur/Les auteurs ne se sont jamais rencontrés");
advancedUnit("Trouver un terrain d’entente","Restriction et compromis",
"Insofar as limite la portée d’un accord. Failing that introduit une solution de repli. Short of + nom ou forme en -ing désigne une limite à ne pas franchir.",
`I agree [insofar as/in spite/as much than] the plan protects the park.|Je suis d’accord dans la mesure où le projet protège le parc.|insofar as|To the extent that something is true.|Dans la mesure où.
We could swap dates. [Failing that/Failed that/To fail that], I'll go alone.|On pourrait échanger les dates. À défaut, j’irai seul.|failing that|If the first option does not work.|À défaut.
Short of [cancelling/cancel/to cancel] the trip, what else can we do?|À moins d’annuler le voyage, que pouvons-nous faire d’autre ?|short of|Without going as far as doing something.|Sans aller jusqu’à.`,
"I'm all for keeping the garden open late, provided someone locks up. If no one's willing to take that on, could we at least try it on Fridays and see how it goes?|Je veux bien garder le jardin ouvert tard si quelqu’un ferme. Si personne ne s’en charge, peut-on au moins essayer le vendredi ?|Quel compromis est envisagé ?|Une ouverture tardive à l’essai le vendredi/Une fermeture définitive/Une ouverture sans surveillance tous les soirs",
"Propose un compromis puis une solution de repli en cas de refus.|We could meet halfway. Failing that, let's talk on the phone.|On pourrait se retrouver à mi-chemin. À défaut, parlons au téléphone.",
"A blanket ban on street music would buy us quiet at the expense of much of what drew us here. A curfew, on the other hand, might let both the early risers and the buskers feel at home.|Interdire toute musique de rue nous apporterait du calme au prix d’une part du charme du quartier. Une heure limite pourrait convenir aux lève-tôt comme aux musiciens.|Quelle position est défendue ?|Limiter les horaires pour concilier deux usages/Interdire la musique de rue/Reporter les concerts au matin");
placement.push(
 ["So subtle ___ that few noticed the change.","was the shift/the shift was/did the shift","Après So + adjectif en tête, inverse le verbe et le sujet."],
 ["He is anything ___ indifferent to the outcome.","but/yet/excepting","Anything but signifie tout sauf."],
 ["___ it not for your help, I would still be stuck.","Were/Should/Was it","Were it not for introduit une hypothèse contraire au présent."]
);

verbs.push(...`wake|woke|woken|se réveiller
get|got|got / gotten|obtenir
swim|swam|swum|nager
sing|sang|sung|chanter
ring|rang|rung|sonner
fly|flew|flown|voler dans les airs
ride|rode|ridden|monter à vélo ou à cheval
hide|hid|hidden|cacher
lie|lay|lain|être allongé
lay|laid|laid|poser à plat
feed|fed|fed|nourrir
lend|lent|lent|prêter
hurt|hurt|hurt|blesser
hit|hit|hit|frapper
let|let|let|laisser
shake|shook|shaken|secouer
steal|stole|stolen|dérober
freeze|froze|frozen|geler
bite|bit|bitten|mordre
blow|blew|blown|souffler
forgive|forgave|forgiven|pardonner
fight|fought|fought|se battre
hang|hung|hung|accrocher
tear|tore|torn|déchirer
stick|stuck|stuck|coller
strike|struck|struck / stricken|frapper
sweep|swept|swept|balayer
shut|shut|shut|fermer
sink|sank / sunk|sunk|couler
reach|reached|reached|atteindre
swear|swore|sworn|jurer
swing|swung|swung|se balancer
bend|bent|bent|plier
beat|beat|beaten|battre
dig|dug|dug|creuser
quit|quit / quitted|quit / quitted|quitter
mistake|mistook|mistaken|confondre
spread|spread|spread|répandre
bet|bet / betted|bet / betted|parier
burn|burnt / burned|burnt / burned|brûler
dream|dreamt / dreamed|dreamt / dreamed|rêver
learn|learnt / learned|learnt / learned|apprendre
smell|smelt / smelled|smelt / smelled|sentir une odeur
spell|spelt / spelled|spelt / spelled|épeler
spill|spilt / spilled|spilt / spilled|renverser
undergo|underwent|undergone|subir
upset|upset|upset|contrarier
wind|wound|wound|enrouler
bind|bound|bound|lier
burst|burst|burst|éclater
cling|clung|clung|s’accrocher
creep|crept|crept|ramper
flee|fled|fled|fuir
foresee|foresaw|foreseen|prévoir
forbid|forbade|forbidden|interdire
mislead|misled|misled|induire en erreur
overtake|overtook|overtaken|dépasser
prove|proved|proved / proven|prouver
slide|slid|slid|glisser
split|split|split|diviser
sting|stung|stung|piquer
stink|stank / stunk|stunk|sentir mauvais
strive|strove / strived|striven / strived|s’efforcer
withstand|withstood|withstood|résister
chat|chatted|chatted|bavarder
invite|invited|invited|inviter
cook|cooked|cooked|cuisiner
laugh|laughed|laughed|rire
enjoy|enjoyed|enjoyed|apprécier
worry|worried|worried|s’inquiéter
miss|missed|missed|manquer
prefer|preferred|preferred|préférer
apologise|apologised / apologized|apologised / apologized|s’excuser
suggest|suggested|suggested|suggérer`.split("\n").map(row=>row.split("|")));
// Extra expressions do not change any existing field or word id.
const specialistTerms=`read the room|sentir l’ambiance|Notice how people are reacting.|I should have read the room before making that joke.|J’aurais dû sentir l’ambiance avant de faire cette blague.
take it in stride|prendre les choses avec philosophie|Deal calmly with an unexpected setback.|She took the delay in stride.|Elle a pris le retard avec philosophie.
reconciling item|élément de rapprochement|An amount that accounts for a difference between two balances.|We traced the reconciling item to a deposit in transit.|Nous avons relié l’écart à un dépôt en transit.
material misstatement|anomalie significative|An error or omission that could affect a reader’s decision.|The audit team discussed the risk of material misstatement.|L’équipe d’audit a discuté du risque d’anomalie significative.
succession planning|planification de la relève|Preparing people to take on key roles.|Succession planning kept the handover smooth.|La planification de la relève a facilité la transition.
unconscious bias|préjugé inconscient|An assumption that influences judgement without conscious intent.|The panel discussed unconscious bias before the interviews.|Le jury a abordé les préjugés inconscients avant les entretiens.
landed cost|coût rendu|The total cost of getting goods to their destination.|Freight charges drove up the landed cost.|Les frais de transport ont alourdi le coût rendu.
contingency stock|stock de sécurité|Supplies held in reserve for disruption.|The warehouse released contingency stock during the strike.|L’entrepôt a libéré le stock de sécurité pendant la grève.
burden of proof|charge de la preuve|The responsibility for establishing a claim.|The discussion centred on the burden of proof.|Le débat a porté sur la charge de la preuve.
letter of the law|lettre de la loi|The exact wording of a law rather than its purpose.|They debated the spirit and the letter of the law.|Ils ont débattu de l’esprit et de la lettre de la loi.
continuity of care|continuité des soins|Consistent support across visits or providers.|The handover focused on continuity of care.|La transmission portait sur la continuité des soins.
put someone at ease|mettre quelqu’un à l’aise|Help a person feel less nervous.|A warm greeting can put someone at ease.|Un accueil chaleureux peut mettre quelqu’un à l’aise.
scaffold learning|structurer l’apprentissage par étapes|Offer temporary support while a learner becomes independent.|I use worked examples to scaffold learning.|J’utilise des exemples résolus pour guider l’apprentissage.
formative assessment|évaluation formative|Feedback used to improve learning during a course.|The teacher used short quizzes for formative assessment.|Le professeur utilisait des quiz courts pour l’évaluation formative.
backward compatibility|rétrocompatibilité|The ability to work with earlier versions.|We kept the old file format for backward compatibility.|Nous avons gardé l’ancien format pour la rétrocompatibilité.
graceful degradation|maintien d’un service partiel|Keeping essential features working when others are unavailable.|Offline reading is an example of graceful degradation.|La lecture hors ligne illustre le maintien d’un service partiel.
goodwill gesture|geste commercial|An offer intended to maintain a relationship.|The store waived delivery fees as a goodwill gesture.|Le magasin a offert la livraison à titre de geste commercial.
repeat business|achats récurrents|Sales to returning customers.|Reliable service brings in repeat business.|Un service fiable incite les clients à revenir.
off the beaten track|hors des sentiers battus|Away from popular tourist routes.|We found a village off the beaten track.|Nous avons découvert un village hors des sentiers battus.
travel light|voyager léger|Take very little luggage.|I prefer to travel light on long trips.|Je préfère voyager léger sur les longs trajets.
funding shortfall|déficit de financement|The gap between available funding and what is needed.|A funding shortfall forced us to revise the timetable.|Un déficit de financement nous a obligés à revoir le calendrier.
unintended consequences|conséquences imprévues|Effects that were not part of the original aim.|The evaluation highlighted unintended consequences for rural families.|L’évaluation a mis en évidence des effets imprévus sur les familles rurales.
design constraint|contrainte de conception|A limit on the way something can be designed.|Space was the main design constraint.|L’espace était la principale contrainte de conception.
margin of safety|marge de sécurité|An allowance for unexpected variation.|The team questioned the proposed margin of safety.|L’équipe a remis en question la marge de sécurité proposée.
soil depletion|appauvrissement des sols|The gradual loss of nutrients in soil.|The farmers noticed signs of soil depletion.|Les agriculteurs ont constaté des signes d’appauvrissement des sols.
trade-off|compromis entre deux objectifs|A balance between competing benefits.|The study describes a trade-off between yield and biodiversity.|L’étude décrit un compromis entre rendement et biodiversité.`;
specialistTerms.split('\n').forEach((line,i)=>{
 const [term,definitionFr,definition,example,exampleFr]=line.split('|');
 const field=Math.floor(i/2),id='extra'+i;
 words.push({id,term,definitionFr,definition,example,exampleFr,field,cat:fields[field].name,lv:5});
 fields[field].ids.push(id)
});
