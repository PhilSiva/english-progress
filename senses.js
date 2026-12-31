"use strict";
// Sens du mot dans la phrase citée. Les identifiants et le corpus restent inchangés.
const lexicalSense=(()=>{
 const entries=new Map(`take notes|write down the main points while listening or reading
currency fluctuations|changes in the value of one currency against another
a refill|another serving of the same drink
just moved in|recently started living here
a ripe peach|a soft, sweet fruit ready to eat
I'm up for it|I am willing to join in
a single ticket|a ticket for a one-way journey
give it a go|try doing something
out of the blue|without any warning
track it down|find something after searching
talk it through|discuss something in detail
meet in the middle|reach a compromise
grow on me|become more appealing to me over time
split the difference|agree on an amount halfway between two offers
drift apart|gradually become less close
price people out|make something too expensive for people to afford
take a rain check|decline an invitation but suggest another time
a backhanded compliment|praise that also implies criticism
as I recall|if I remember correctly
to put it mildly|used to suggest that the truth is stronger than your words
log out|end your session on a computer
sign in|enter your account details to start a session
get up|leave your bed
wake up|make someone stop sleeping
turn on|start a device or light
turn off|stop a device or light
switch on|start a device using a switch
switch off|stop a device using a switch
put on|dress yourself in something
take off|leave the ground and begin to fly
try on|wear something briefly to check the fit
hang up|end a phone call
call back|phone someone again
look after|take care of someone
look for|try to find something
look at|direct your eyes or attention towards something
look up|find information in a reference work
give up|stop pursuing an idea
give in|stop resisting someone's demands
give away|give something to others for free
give back|return something to its owner
come back|return to this place
go back|return to an earlier place
bring back|return with something
get back|arrive home again
come in|enter a place
go away|leave this place
come over|visit someone at their home
sit down|take a seat
stand up|rise to your feet
get out|leave an enclosed place
come out|move outside
stay in|remain at home
hurry up|act more quickly
slow down|reduce your speed
calm down|become less upset
cheer up|become happier
clean up|make a place clean and tidy
wash up|wash your hands or face here, or wash the dishes in British usage
eat out|have a meal away from home
throw away|discard something
take out|carry something outside
put away|return something to its proper place
write down|record something in writing
pay back|return money you owe
break down|stop working because of a fault
break up|end a relationship
run away|escape by running
fall down|collapse to the ground
get over|recover from an unpleasant experience
move in|start living in a new home
move out|stop living in a particular home
hold on|wait briefly
hang on|wait a moment
hang out|spend time relaxing together
go on|continue doing something
keep on|continue despite difficulty
go ahead|proceed with a plan
look out|stay alert to possible danger
watch out|be careful about an immediate danger
run into|meet someone unexpectedly
take up|start a new hobby
put up with|tolerate something unpleasant
put out|stop a fire from burning
pull over|move a vehicle to the side and stop
turn around|face the opposite direction
turn up|increase the setting on a device
carry on|continue with an activity
turn out|prove to be something in the end
back up|make a spare copy of data
cut down on|consume less of something
keep up with|match the pace of something
miss out on|lose the chance to enjoy something
look down on|consider someone inferior
look up to|respect and admire someone
set off|start a journey
set out|begin with a particular aim
hang around|spend time waiting without doing much
drop by|make a short informal visit
end up|finally find yourself in a situation
show off|try to impress other people
work on|spend effort on a task
take back|withdraw something you said
keep away from|avoid going close to something
make up|invent something
make up for|compensate for a loss
go through|experience a difficult situation
sign up|register to take part
drop out|leave school before finishing
go down|decrease
go up|increase
break out|start suddenly
look around|examine your surroundings
come along|join someone on a trip
turn back|return in the direction you came from
go by|pass without being used
head for|move towards a destination
catch up with|reach someone who is ahead
stay up|remain awake
get in|enter a car
come up|arise unexpectedly
dress up|wear special or formal clothes
tidy up|put things in order
fall behind|make less progress than expected
fall apart|break into pieces
bring about|cause something to happen
take apart|separate something into its parts
take after|resemble an older relative
shut down|turn a computer off safely
advance|in advance means before something happens
forecast|a prediction, here about the weather
bank|a place where people keep and manage their money
report|a document presenting information about a subject`.split('\n').map(line=>line.split('|')));
 return w=>w.kind||/^life\d+$/.test(w.id)?entries.get(w.term)||'':w.definition
})();
