"use strict";
// One short listening task per existing scene, indexed by its stable id.
const immersionClips=`We’re out of tea. Would you like coffee or hot chocolate instead?|Il n’y a plus de thé. On te propose du café ou du chocolat chaud.|Quelle boisson manque ?|Tea|Coffee|Hot chocolate|Commande ta boisson à voix haute en précisant sa taille.
I live upstairs, in flat five. Come over for coffee on Sunday.|J’habite au-dessus, au numéro cinq. Passe prendre un café dimanche.|Quand es-tu invité ?|Sunday|Saturday|Monday|Présente ton quartier en deux phrases à un voisin imaginaire.
The apples are two pounds a kilo, but the pears are only one pound today.|Les pommes sont à deux livres le kilo, mais les poires sont à une livre aujourd’hui.|Quel fruit est le moins cher ?|Pears|Apples|Neither|Nomme trois aliments dans ta cuisine et demande leur prix.
The concert starts at eight. Shall we meet outside the theatre at half past seven?|Le concert commence à vingt heures. On se retrouve devant le théâtre à dix-neuf heures trente ?|À quelle heure est le rendez-vous ?|7:30 pm|8 pm|8:30 pm|Laisse un message vocal fictif pour proposer une sortie.
The York train now leaves from platform six instead of platform three. The departure time is unchanged.|Le train pour York part désormais voie six au lieu de la voie trois. L’horaire ne change pas.|Qu’est-ce qui change ?|The platform|The departure time|The destination|Annonce à voix haute un changement de quai puis demande confirmation.
Bring a salad if you like. I’ve made the main course and Jo is bringing dessert.|Apporte une salade si tu veux. J’ai préparé le plat et Jo apporte le dessert.|Que propose-t-on que tu apportes ?|A salad|Dessert|The main course|Explique les étapes d’une recette en préparant ton prochain repas.
We’d planned to go hiking, but it poured all weekend, so we ended up visiting a museum.|On comptait faire une randonnée mais il a plu tout le week-end. Finalement on a visité un musée.|Qu’est-ce qui a changé le programme ?|Heavy rain|A closed museum|A late train|Raconte en trente secondes un imprévu de ton week-end.
The tracking page says delivered. I’ve just checked the photo, and that blue door definitely isn’t ours.|Le suivi indique que le colis est livré. Sur la photo, la porte bleue n’est vraiment pas la nôtre.|Quel indice suggère une erreur ?|The colour of the door|The parcel size|The delivery date|Décris ta porte et un repère voisin sans donner ton adresse.
I’m about to go into a meeting. Could I ring you back once I’m out, around four?|Je vais entrer en réunion. Puis-je te rappeler en sortant, vers seize heures ?|Que propose ton ami ?|To call later|To cancel the meeting|To meet at four|Reformule cette demande de deux façons, amicale puis polie.
I don’t mind the music itself. It’s the bass coming through the wall after midnight that keeps me up.|La musique ne me dérange pas en soi. Ce sont les basses à travers le mur après minuit qui m’empêchent de dormir.|Quel compromis répond au problème ?|Turn down the bass at night|Change the playlist|Start playing later|Propose un compromis puis imagine une objection raisonnable.
The acting was spot on. If only the final twist hadn’t been so easy to see coming.|Le jeu était impeccable. Si seulement le retournement final avait été moins prévisible.|Quelle réserve exprime la personne ?|A predictable ending|Poor acting|A slow opening|Résume une série en deux phrases sans dévoiler la fin.
I’d share a room to keep costs down, provided we can agree on a quiet night before the hike.|Je partagerais une chambre pour réduire les frais si on s’accorde sur une soirée calme avant la randonnée.|À quelle condition accepte-t-on le partage ?|A quiet evening|A shorter hike|A bigger room|Défends ton choix d’hébergement avec une concession.
It’s not that I stopped caring. I kept putting off calling, and after a while it felt awkward to get in touch.|Je tenais toujours à toi. J’ai repoussé mon appel puis je me suis senti mal à l’aise à l’idée de reprendre contact.|Quelle explication donne la personne ?|The delay made contact harder|The friendship no longer mattered|The number had changed|Formule une reprise de contact sans reproche.
I’m all for quieter streets, assuming deliveries can still get through before the shops open.|Je suis pour des rues plus calmes à condition que les livraisons passent avant l’ouverture des magasins.|Quelle est la réserve ?|Early access for deliveries|Longer shop hours|More parking at night|Propose un aménagement dans ta rue avec deux conditions.
I’d love to come. Committing to the whole weekend, though, might be a bit of a stretch.|J’aimerais venir. M’engager pour tout le week-end risque cependant d’être difficile.|Quelle réponse est implicite ?|A shorter visit might work|The entire weekend is confirmed|The invitation is unwelcome|Accepte une partie d’une invitation avec tact.
For someone who claims to hate the limelight, he certainly took his time handing back the microphone.|Pour quelqu’un qui dit détester les projecteurs, il a pris son temps pour rendre le micro.|Que suggère l’ironie ?|He may enjoy the attention|He is terrified of speaking|The microphone failed|Prononce une même phrase en compliment sincère puis en critique voilée.
I distinctly recall discussing a sale. Whether we ever went as far as listing the house is another matter.|Je me souviens clairement d’avoir parlé d’une vente. Avons-nous vraiment mis la maison sur le marché ? C’est une autre histoire.|Quel fait reste incertain ?|Whether the house was listed|Whether a sale was discussed|Whether a house existed|Raconte une anecdote en distinguant souvenir et déduction.
A blanket ban seems heavy-handed. That said, a meal without interruptions wouldn’t go amiss.|Une interdiction totale paraît excessive. Cela dit, un repas sans interruption ne serait pas de refus.|Quelle position est défendue ?|Fewer interruptions without a total ban|No restrictions at all|A ban in every setting|Défends une position nuancée, puis résume honnêtement la position opposée.`.split('\n').map(s=>s.split('|'));
function immersionId(lv=S.lv,date=day()){
 const ids=scenes.map((s,id)=>s.lv===lv?id:-1).filter(id=>id>=0);
 return ids[Math.floor(Date.parse(date)/86400000)%ids.length]
}
function immersionView(i){
 const id=limit(Number(i),scenes.length,immersionId()),s=scenes[id],[message,tr,ask,answer,b,c,challenge]=immersionClips[id];
 return '<div class="narrow">'+pageHead('Immersion du jour','Écoute, retrouve le détail utile puis réponds à ton interlocuteur.','lab','Ateliers')+
  '<div class="tabs grammarTabs">'+levels.map((name,lv)=>link('immersion/'+immersionId(lv),name,s.lv===lv?'on':'')).join('')+'</div>'+
  '<section class="panel pad stack">'+pill(levels[s.lv]+' · '+s.title)+'<h2>1 · Écoute le message</h2><div class="row wraprow">'+
  say(message,'','Écouter')+say(message,'','Au ralenti',.75)+'</div>'+fold('Lire le message','<p lang="en">'+esc(message)+'</p>')+
  '<h2>'+esc(ask)+'</h2><div id="immersionOptions" class="choices">'+shuffle([answer,b,c]).map(v=>btn('immersionPick('+id+','+(v===answer)+',this)',esc(v),'choice')).join('')+'</div>'+
  '<div role="status" id="immersionFeedback"></div><small>Compréhension libre · hors note</small></section>'+
  '<section class="panel pad stack"><h2>2 · À toi de parler</h2><p>'+esc(s.title)+'</p><div class="row wraprow">'+
  btn('startScene('+id+',true)','Improviser','btn primary')+link('scene/'+id,'Conversation guidée','btn')+'</div>'+
  '<h2>3 · Dans ta journée</h2><p>'+esc(challenge)+'</p></section>'+
  bar('Autres situations · '+levels[s.lv])+'<div class="panel list">'+scenes.map((x,j)=>x.lv===s.lv&&id!==j?rowLink('immersion/'+j,'head',j%6,x.title,x.goal):'').join('')+'</div></div>'
}
function immersionPick(id,ok,button){
 const [message,tr,,answer]=immersionClips[id];
 button.classList.add(ok?'good':'bad');
 $('immersionFeedback').innerHTML=ok?'<div class="notice good"><b>Bien vu · '+esc(answer)+'</b><p lang="en">'+esc(message)+'</p>'+esc(tr)+'</div>':'Réécoute le message et essaie encore.';
 if(ok)$('immersionOptions').querySelectorAll('button').forEach(b=>b.disabled=true)
}
