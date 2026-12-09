import type { UnitContent } from './course-unit-content.ts'

export const beginnerUnits = {
  A1: [
    {
      slug: 'chez-soi',
      title: 'Chez soi',
      goal: 'Décrire ton logement et dire où se trouve un objet.',
      lessons: [
        {
          title: 'Décrire un logement',
          read: {
            text: 'My flat is small. It has one bedroom and a big kitchen. There is no garden.',
            prompt: 'Which room is big?',
            options: ['The bedroom', 'The kitchen', 'The bathroom'],
            correct: 1,
            tip: '« A big kitchen » signifie « une grande cuisine ».',
          },
          listen: {
            text: 'I live in a house with my sister. We have two bedrooms and one bathroom.',
            prompt: 'How many bedrooms are there?',
            options: ['Two', 'One', 'Three'],
            correct: 0,
            tip: '« Two bedrooms » donne le nombre de chambres.',
          },
          write: {
            prompt: 'Complète avec le nom anglais de la pièce où l’on cuisine. « This is the ___. »',
            answers: ['kitchen'],
            tip: '« Kitchen » désigne la cuisine en tant que pièce.',
          },
          speak: {
            phrase: 'I live in a small house.',
            tip: 'Fais entendre le s de « small » en début de mot.',
          },
        },
        {
          title: 'Retrouver un objet',
          read: {
            text: 'Your phone is on the table. Your bag is next to the door.',
            prompt: 'Where is the bag?',
            options: ['Under the table', 'On a chair', 'Next to the door'],
            correct: 2,
            tip: '« Next to » signifie « à côté de ».',
          },
          listen: {
            text: 'My book is under the chair. Can you see it?',
            prompt: 'Where is the book?',
            options: ['On the chair', 'Under the chair', 'Next to the chair'],
            correct: 1,
            tip: '« Under » signifie « sous ».',
          },
          write: {
            prompt: 'Complète avec la préposition anglaise qui signifie « sous ». « The keys are ___ the table. »',
            answers: ['under'],
            tip: 'Utilise « under » pour situer les clés sous la table.',
          },
          speak: {
            phrase: 'The keys are on the table.',
            tip: 'Fais entendre le son z à la fin de « keys ».',
          },
        },
      ],
    },
    {
      slug: 'courses-au-marche',
      title: 'Au marché',
      goal: 'Repérer des prix simples et demander des quantités au marché.',
      lessons: [
        {
          title: 'Lire et écouter les prix',
          read: {
            text: 'Market today. Apples: two pounds a kilo. Pears: three pounds a kilo. Grapes: four pounds a kilo.',
            prompt: 'How much is a kilo of pears?',
            options: ['Three pounds', 'Four pounds', 'Two pounds'],
            correct: 0,
            tip: 'Repère « pears », puis le prix « three pounds a kilo ».',
          },
          listen: {
            text: 'The small cheese is five pounds. The big cheese is eight pounds.',
            prompt: 'How much is the small cheese?',
            options: ['Eight pounds', 'Six pounds', 'Five pounds'],
            correct: 2,
            tip: 'Le prix du petit fromage suit « the small cheese ».',
          },
          write: {
            prompt: 'Écris en lettres le nombre « six » en anglais. « The bread is ___ pounds. »',
            answers: ['six'],
            tip: '« Six » s’écrit comme en français.',
          },
          speak: {
            phrase: 'How much is this bread?',
            tip: 'Prononce « bread » avec le même son voyelle que « bed ».',
          },
        },
        {
          title: 'Demander une quantité',
          read: {
            text: 'Shopping list for lunch: three tomatoes, two onions and one lemon.',
            prompt: 'How many onions do they need?',
            options: ['One', 'Two', 'Three'],
            correct: 1,
            tip: '« Two onions » signifie « deux oignons ».',
          },
          listen: {
            text: 'Two bottles of water and one orange juice, please.',
            prompt: 'What does the customer ask for?',
            options: ['One bottle of water and two orange juices', 'Two bottles of water and two orange juices', 'Two bottles of water and one orange juice'],
            correct: 2,
            tip: 'Associe « two bottles » à l’eau et « one » au jus d’orange.',
          },
          write: {
            prompt: 'Écris le pluriel de « apple ». « Two ___, please. »',
            answers: ['apples'],
            tip: 'Ajoute un s à « apple » après « two ».',
          },
          speak: {
            phrase: 'A kilo of tomatoes, please.',
            tip: 'Dans « kilo of », enchaîne les deux mots en une seule fois.',
          },
        },
      ],
    },
    {
      slug: 'se-reperer-en-ville',
      title: 'En ville',
      goal: 'Demander où se trouve un lieu et suivre une direction simple.',
      lessons: [
        {
          title: 'Situer un lieu',
          read: {
            text: 'The library is next to the park. The pharmacy is opposite the post office.',
            prompt: 'What is next to the park?',
            options: ['The library', 'The post office', 'The pharmacy'],
            correct: 0,
            tip: '« The library is next to the park » situe la bibliothèque à côté du parc.',
          },
          listen: {
            text: 'The hotel is on Green Street. It is opposite the station.',
            prompt: 'What is opposite the hotel?',
            options: ['The museum', 'The station', 'The park'],
            correct: 1,
            tip: '« Opposite » signifie « en face de ».',
          },
          write: {
            prompt: 'Écris le mot interrogatif anglais qui signifie « où ». « ___ is the station? »',
            answers: ['where'],
            tip: '« Where » sert à poser une question sur un lieu.',
          },
          speak: {
            phrase: 'Where is the post office?',
            tip: 'Place l’accent sur « post » dans « post office ».',
          },
        },
        {
          title: 'Suivre un itinéraire',
          read: {
            text: 'From the school, go straight ahead. Turn left at the café. The park is on your right.',
            prompt: 'Where should you turn left?',
            options: ['At the school', 'At the park', 'At the café'],
            correct: 2,
            tip: 'Après « turn left », « at the café » indique où tourner.',
          },
          listen: {
            text: 'Turn right at the bank. The bus stop is next to the supermarket.',
            prompt: 'Which way should you turn at the bank?',
            options: ['Right', 'Left', 'Straight ahead'],
            correct: 0,
            tip: '« Turn right » signifie « tourne à droite ».',
          },
          write: {
            prompt: 'Complète avec le mot anglais qui signifie « gauche ». « Turn ___ at the school. »',
            answers: ['left'],
            tip: 'Fais la différence entre « left » (gauche) et « right » (droite).',
          },
          speak: {
            phrase: 'Go straight ahead.',
            tip: 'Prononce « straight » comme « strait ». Les lettres gh sont muettes.',
          },
        },
      ],
    },
    {
      slug: 'meteo-et-vetements',
      title: 'Météo et vêtements',
      goal: 'Comprendre un bulletin très simple et dire ce que tu portes selon le temps.',
      lessons: [
        {
          title: 'Comprendre le temps qu’il fait',
          read: {
            text: 'Monday: sunny and warm. Tuesday: cloudy and cold. Wednesday: rainy and cold.',
            prompt: 'Which day is sunny?',
            options: ['Tuesday', 'Wednesday', 'Monday'],
            correct: 2,
            tip: '« Sunny » veut dire « ensoleillé ».',
          },
          listen: {
            text: 'It is cold this morning. It is sunny this afternoon.',
            prompt: 'When is it cold?',
            options: ['This afternoon', 'This morning', 'This evening'],
            correct: 1,
            tip: '« This morning » veut dire « ce matin ».',
          },
          write: {
            prompt: 'Complète avec l’adjectif anglais qui signifie « froid ». « It is ___ today. »',
            answers: ['cold'],
            tip: '« Cold » s’emploie après « it is » pour parler du temps.',
          },
          speak: {
            phrase: 'It is windy today.',
            tip: 'Dans « windy », le i se prononce comme dans « in ».',
          },
        },
        {
          title: 'Dire ce que tu portes',
          read: {
            text: 'It is hot today. Lena is wearing a blue T-shirt and white shorts. Her jacket is at home.',
            prompt: 'What colour is Lena’s T-shirt?',
            options: ['Blue', 'White', 'Green'],
            correct: 0,
            tip: '« Blue » décrit le T-shirt. « White » décrit le short.',
          },
          listen: {
            text: 'It is cold outside. Put on your coat and your boots. Your hat is in your bag.',
            prompt: 'Where is the hat?',
            options: ['By the door', 'On the table', 'In the bag'],
            correct: 2,
            tip: '« In your bag » veut dire « dans ton sac ».',
          },
          write: {
            prompt: 'Complète avec la forme en -ing du verbe « wear ». « I am ___ a red shirt. »',
            answers: ['wearing'],
            tip: 'Dans « I am wearing », le verbe décrit ce que tu portes maintenant.',
          },
          speak: {
            phrase: 'I am wearing a red coat.',
            tip: 'Enchaîne « wearing a » dans le même groupe de mots.',
          },
        },
      ],
    },
  ],
  A2: [
    {
      slug: 'prendre-le-train',
      title: 'Prendre le train',
      goal: 'Choisir un billet et réagir à un changement de quai ou d’horaire.',
      lessons: [
        {
          title: 'Choisir un billet',
          read: {
            text: 'Trains to York: 8:10, direct, £24. 8:35, change at Leeds, £19. 9:05, direct, £21. Tickets are valid only on the train you book.',
            prompt: 'Which is the cheapest train that goes straight to York?',
            options: ['The 8:10', 'The 8:35', 'The 9:05'],
            correct: 2,
            tip: 'Parmi les deux trains « direct », celui de 9 h 05 est le moins cher.',
          },
          listen: {
            text: 'A return to Bristol, please. I’m going this morning and coming back on Sunday evening.',
            prompt: 'When is the passenger coming back?',
            options: ['On Sunday evening', 'This morning', 'On Sunday morning'],
            correct: 0,
            tip: '« Going » indique l’aller. « Coming back » indique le retour.',
          },
          write: {
            prompt: 'Complète avec le mot qui signifie « aller-retour ». « A ___ ticket to York, please. »',
            answers: ['return', 'round-trip', 'round trip'],
            tip: 'Au Royaume-Uni, demande « a return ticket ». En Amérique du Nord, tu peux dire « a round-trip ticket ».',
          },
          speak: {
            phrase: 'Does this train stop at Leeds?',
            tip: 'Appuie légèrement sur « stop » et sur le nom de la gare.',
          },
        },
        {
          title: 'Comprendre une annonce en gare',
          read: {
            text: 'Travel update: the 10:20 train to Bath is running 15 minutes late. It will still leave from platform 4. Please wait on the platform.',
            prompt: 'What has changed about the train?',
            options: ['It will use platform 4 instead of platform 2.', 'It will leave 15 minutes later.', 'It will end its journey before Bath.'],
            correct: 1,
            tip: '« Running 15 minutes late » annonce un retard de quinze minutes. « Still » indique que le quai reste le même.',
          },
          listen: {
            text: 'Attention, please. The train to Oxford will leave from platform six today. Passengers on platform four should go to platform six.',
            prompt: 'Where should passengers go now?',
            options: ['To platform four', 'To platform five', 'To platform six'],
            correct: 2,
            tip: 'La deuxième phrase répète le numéro du nouveau quai.',
          },
          write: {
            prompt: 'Complète avec le nom anglais du quai de départ d’un train. « The train leaves from ___ three. »',
            answers: ['platform'],
            tip: 'Pour les trains, « platform » désigne le quai.',
          },
          speak: {
            phrase: 'The train is ten minutes late.',
            tip: 'Marque les mots « ten » et « late » pour faire ressortir la durée du retard.',
          },
        },
      ],
    },
    {
      slug: 'sejour-a-lhotel',
      title: 'À l’hôtel',
      goal: 'Confirmer les détails d’une réservation et signaler un problème simple à la réception.',
      lessons: [
        {
          title: 'Confirmer une réservation',
          read: {
            text: 'Booking confirmation for Taylor Reed: double room for two nights, from Friday to Sunday. Check-in is after 3 p.m. Breakfast is available for £9 per person.',
            prompt: 'What does Taylor have to pay extra for?',
            options: ['Breakfast', 'The second guest', 'Check-in after 3 p.m.'],
            correct: 0,
            tip: '« £9 per person » indique que le petit-déjeuner est proposé pour neuf livres par personne.',
          },
          listen: {
            text: 'Good evening. I have a reservation under the name Clark. I booked a single room for three nights.',
            prompt: 'How long is the guest staying?',
            options: ['One night', 'Three nights', 'Two nights'],
            correct: 1,
            tip: '« Single room » décrit la chambre. « For three nights » donne la durée.',
          },
          write: {
            prompt: 'Complète avec la préposition qui signifie aussi « sous ». « I have a reservation ___ the name Green. »',
            answers: ['under'],
            tip: '« Under the name Green » signifie « au nom de Green ».',
          },
          speak: {
            phrase: 'Is breakfast included?',
            tip: 'Appuie sur la deuxième syllabe de « included ».',
          },
        },
        {
          title: 'Signaler un problème',
          read: {
            text: 'Hello, this is room 31. The room is warm, but there’s no hot water in the bathroom. Could someone come and look at the shower?',
            prompt: 'What is the problem in room 31?',
            options: ['The room is too cold.', 'The bathroom door will not open.', 'The shower has no hot water.'],
            correct: 2,
            tip: '« There’s no hot water » désigne le problème d’eau chaude.',
          },
          listen: {
            text: 'Thanks for calling reception. We can bring up more towels. You can also collect them here if you need them right away.',
            prompt: 'What can the guest collect from reception?',
            options: ['Extra towels', 'A new room key', 'A blanket'],
            correct: 0,
            tip: '« Them » reprend « towels », les serviettes.',
          },
          write: {
            prompt: 'Complète avec la forme du verbe « work » en -ing. « The light isn’t ___. »',
            answers: ['working'],
            tip: '« Isn’t working » veut dire que quelque chose ne fonctionne pas.',
          },
          speak: {
            phrase: 'The key to my room doesn’t work.',
            tip: 'Appuie sur « key » et « work » pour rendre le problème clair.',
          },
        },
      ],
    },
    {
      slug: 'prendre-rendez-vous',
      title: 'Prendre rendez-vous',
      goal: 'Choisir un créneau au téléphone et expliquer simplement le motif d’un rendez-vous.',
      lessons: [
        {
          title: 'Trouver un créneau',
          read: {
            text: 'Hi Noor, your appointment is booked for Thursday at 10:30. Please call us before Wednesday if you need to change it.',
            prompt: 'When is Noor’s appointment?',
            options: ['Wednesday at 10:30', 'Thursday at 10:30', 'Thursday at 9:30'],
            correct: 1,
            tip: '« Booked for Thursday » indique le jour du rendez-vous. Mercredi concerne le changement de créneau.',
          },
          listen: {
            text: 'I don’t have any times left this afternoon. I can see you tomorrow at eleven, or on Friday at nine.',
            prompt: 'What time is available tomorrow?',
            options: ['Nine', 'Two', 'Eleven'],
            correct: 2,
            tip: '« Tomorrow at eleven » signifie « demain à onze heures ».',
          },
          write: {
            prompt: 'Complète avec le nom anglais de « rendez-vous », comme chez un médecin. « I’d like to make an ___. »',
            answers: ['appointment'],
            tip: 'La formule « make an appointment » sert à prendre rendez-vous.',
          },
          speak: {
            phrase: 'Do you have anything on Friday?',
            tip: '« Anything » est courant pour demander si un créneau est disponible.',
          },
        },
        {
          title: 'Décrire un symptôme',
          read: {
            text: 'Since Monday I’ve had a sore throat. I had a headache yesterday, but it’s gone. The sore throat is still there.',
            prompt: 'Which problem does the person still have?',
            options: ['A headache', 'A sore throat', 'An earache'],
            correct: 1,
            tip: '« Still there » signale le symptôme encore présent.',
          },
          listen: {
            text: 'My left foot hurts when I walk. It feels fine when I sit down.',
            prompt: 'When does the foot hurt?',
            options: ['When the person walks', 'When the person sits', 'When the person wakes up'],
            correct: 0,
            tip: '« When I walk » indique à quel moment le pied fait mal.',
          },
          write: {
            prompt: 'Complète avec le verbe « hurt » au présent simple. « My back ___ when I stand. »',
            answers: ['hurts'],
            tip: 'Ajoute un s, car le sujet « my back » est singulier.',
          },
          speak: {
            phrase: 'I have a sore throat.',
            tip: 'Pour le début de « throat », place légèrement la langue entre les dents et souffle.',
          },
        },
      ],
    },
    {
      slug: 'travailler-en-equipe',
      title: 'Travailler en équipe',
      goal: 'Comprendre une consigne courte et signaler que tu as besoin de temps ou d’aide.',
      lessons: [
        {
          title: 'Suivre une consigne',
          read: {
            text: 'Team, please put clean cups on the tables before lunch. Leave the boxes by the door. Jo will collect them this afternoon.',
            prompt: 'What should the team do before lunch?',
            options: ['Take the boxes outside.', 'Ask Jo to collect the cups.', 'Put clean cups on the tables.'],
            correct: 2,
            tip: '« Before lunch » précise quand disposer les tasses.',
          },
          listen: {
            text: 'When you finish checking the names, send me the list. You can print a copy after I read it.',
            prompt: 'What should the listener do after checking the names?',
            options: ['Print the list straight away.', 'Send the list to the speaker.', 'Ask someone else to check the names.'],
            correct: 1,
            tip: 'La consigne qui suit « finish checking the names » est « send me the list ».',
          },
          write: {
            prompt: 'Complète avec le mot qui signifie « avant ». « Please send the list ___ lunch. »',
            answers: ['before'],
            tip: '« Before lunch » situe l’action avant le déjeuner.',
          },
          speak: {
            phrase: 'What should I do first?',
            tip: 'Appuie sur « first » pour demander l’ordre des tâches.',
          },
        },
        {
          title: 'Demander de l’aide ou du temps',
          read: {
            text: 'Hi Ellis, I’ve finished the first page, but I need another hour for the second page. Could you send the first page to Kim now?',
            prompt: 'What should Ellis send to Kim now?',
            options: ['The first page', 'The second page', 'Both pages'],
            correct: 0,
            tip: 'La deuxième page demande encore une heure. L’envoi immédiat concerne la première.',
          },
          listen: {
            text: 'I can make the labels, but I don’t know where to put them. Can you show me after the break?',
            prompt: 'What help does the speaker need?',
            options: ['Making the labels', 'Finding more labels', 'Knowing where the labels go'],
            correct: 2,
            tip: '« Where to put them » indique le point à expliquer.',
          },
          write: {
            prompt: 'Complète pour demander une heure supplémentaire. « I need ___ hour to finish. »',
            answers: ['another', 'one more', 'an extra'],
            tip: '« Another hour », « one more hour » et « an extra hour » indiquent une heure supplémentaire.',
          },
          speak: {
            phrase: 'Can you show me how to do this?',
            tip: '« Show me how » sert à demander une démonstration.',
          },
        },
      ],
    },
  ],
  B1: [
    {
      slug: 'faire-le-point',
      title: 'Faire le point',
      goal: 'Présenter l’avancement d’un travail et confirmer ce que chacun doit faire ensuite.',
      lessons: [
        {
          title: 'Donner des nouvelles d’un projet',
          read: {
            text: 'The posters are ready, and we’ve already booked the hall. We’re still waiting for the final guest list. Once it arrives, we can finish the name badges and send the welcome email.',
            prompt: 'What is holding up the name badges?',
            options: ['The hall booking', 'The final guest list', 'The poster design'],
            correct: 1,
            tip: '« Once it arrives » renvoie à la liste des invités, dont dépendent les badges.',
          },
          listen: {
            text: 'I’ve checked the first ten forms, and only one is missing a signature. I was going to check the rest now, but I’m needed at reception. Could you finish checking them this afternoon?',
            prompt: 'What does the speaker ask the listener to do?',
            options: ['Find the missing signature.', 'Cover reception this afternoon.', 'Check the remaining forms.'],
            correct: 2,
            tip: '« The rest » désigne les formulaires qui n’ont pas encore été vérifiés.',
          },
          write: {
            prompt: 'Complète avec le participe passé de « send ». « We’ve already ___ the first draft. »',
            answers: ['sent'],
            tip: 'Le verbe irrégulier « send » devient « sent » au participe passé.',
          },
          speak: {
            phrase: 'I’ve finished the first draft, but I still need feedback.',
            tip: 'Fais une courte pause après « draft » pour faire ressortir l’étape restante.',
          },
        },
        {
          title: 'Confirmer les prochaines étapes',
          read: {
            text: 'Quick recap from our call: Rose will update the schedule by Tuesday. I’ll send it to the group as soon as she’s done. If anyone spots a mistake after that, please tell Rose directly.',
            prompt: 'When will the writer send the schedule?',
            options: ['As soon as Rose has updated it.', 'Before Rose starts the update.', 'After everyone has checked it.'],
            correct: 0,
            tip: '« As soon as she’s done » indique que l’envoi suit directement la mise à jour.',
          },
          listen: {
            text: 'So, just to check: you’ll call the supplier, and I’ll write to the customers. If they can still deliver on Monday, I’ll send the original dates. If they can’t, I’ll send a new date.',
            prompt: 'Who is responsible for contacting the supplier?',
            options: ['The speaker', 'The listener', 'One of the customers'],
            correct: 1,
            tip: 'Dans « you’ll call the supplier », « you » désigne la personne qui écoute.',
          },
          write: {
            prompt: 'Complète avec la locution de trois mots « dès que » commençant par « as ». « I’ll call you ___ I get an answer. »',
            answers: ['as soon as'],
            tip: 'Après « as soon as », le présent « I get » peut introduire une étape à venir.',
          },
          speak: {
            phrase: 'I’ll send the update as soon as we have a date.',
            tip: 'Enchaîne les trois mots de « as soon as » avant de reprendre « we have a date ».',
          },
        },
      ],
    },
    {
      slug: 'regler-un-probleme',
      title: 'Régler un problème',
      goal: 'Expliquer un problème de service et demander une solution adaptée.',
      lessons: [
        {
          title: 'Faire une réclamation précise',
          read: {
            text: 'I received the lamp yesterday. The box looked fine, but the lamp won’t turn on. I’ve tried another socket with the same result. Could you send a replacement? I can return the faulty lamp tomorrow.',
            prompt: 'What does the customer ask the shop to do?',
            options: ['Explain how to return a damaged box.', 'Refund the cost of the lamp.', 'Send another lamp.'],
            correct: 2,
            tip: '« A replacement » désigne ici une autre lampe pour remplacer celle qui ne fonctionne pas.',
          },
          listen: {
            text: 'My order arrived today. I asked for two large towels and a small one, but there are only two towels in the parcel. The large ones are fine. Could you send the one that’s missing?',
            prompt: 'Which item is missing?',
            options: ['The small towel', 'One of the large towels', 'Both large towels'],
            correct: 0,
            tip: 'Les deux grandes serviettes sont bien arrivées. « The one that’s missing » désigne la petite.',
          },
          write: {
            prompt: 'Complète avec le nom anglais qui signifie « remboursement ». « Could I get a ___, please? »',
            answers: ['refund'],
            tip: '« Refund » désigne l’argent qu’on te rend après un achat.',
          },
          speak: {
            phrase: 'I received the wrong item. Could you send a replacement?',
            tip: 'Fais une pause après « item » pour séparer le constat de la demande.',
          },
        },
        {
          title: 'Choisir une solution proposée',
          read: {
            text: 'We’re sorry your parcel did not arrive. We can send another one today, or we can refund your payment within five working days. Please tell us which option suits you.',
            prompt: 'How soon does the company say it can send another parcel?',
            options: ['Within five working days', 'Today', 'After the customer receives a refund'],
            correct: 1,
            tip: '« Today » concerne le nouvel envoi. Le délai de cinq jours concerne le remboursement.',
          },
          listen: {
            text: 'I can offer you a table indoors now. If you’d rather sit outside, there should be a table free in about twenty minutes. You’re welcome to wait by the entrance.',
            prompt: 'What should the customer do if they want to sit outside?',
            options: ['Take a table indoors now.', 'Come back the next day.', 'Wait about twenty minutes.'],
            correct: 2,
            tip: '« If you’d rather sit outside » introduit l’option en terrasse et son délai.',
          },
          write: {
            prompt: 'Complète avec l’adverbe qui signifie « à la place » dans « I’d like a refund ___. »',
            answers: ['instead'],
            tip: '« Instead » indique que tu choisis le remboursement à la place de l’autre proposition.',
          },
          speak: {
            phrase: 'I’d rather wait for a table outside.',
            tip: 'Appuie sur « rather » pour exprimer ta préférence.',
          },
        },
      ],
    },
    {
      slug: 'participer-a-la-vie-locale',
      title: 'Participer à la vie locale',
      goal: 'Comprendre les conditions d’une activité associative et proposer une aide précise.',
      lessons: [
        {
          title: 'Lire un appel à bénévoles',
          read: {
            text: 'Saturday’s park clean-up starts at nine. Gloves and bags will be available, but please bring your own bottle of water. If the event is cancelled because of rain, we’ll email everyone who has signed up.',
            prompt: 'What must volunteers bring for themselves?',
            options: ['Gloves', 'Bags', 'A bottle of water'],
            correct: 2,
            tip: '« Bring your own » marque ce que chaque bénévole doit apporter.',
          },
          listen: {
            text: 'We need two more people at the book sale. The morning team is full, so we’re looking for help from two to four. You don’t have to know how the till works. I’ll show you.',
            prompt: 'Which shift still needs volunteers?',
            options: ['The afternoon shift', 'The morning shift', 'Both shifts'],
            correct: 0,
            tip: '« The morning team is full » annonce que seules les places de l’après-midi restent à pourvoir.',
          },
          write: {
            prompt: 'Complète avec « have » ou « must » pour dire que l’expérience est facultative. « You don’t ___ to have any experience. »',
            answers: ['have'],
            tip: '« Don’t have to » indique que quelque chose est facultatif.',
          },
          speak: {
            phrase: 'What do I need to bring on Saturday?',
            tip: 'Fais ressortir « bring » pour demander le matériel à apporter.',
          },
        },
        {
          title: 'Proposer une aide concrète',
          read: {
            text: 'Thanks for asking me to help at the community lunch. I can’t stay to serve the food, but I can come an hour early to put out the tables. Let me know if that would be useful.',
            prompt: 'What does the writer offer to do?',
            options: ['Serve the food.', 'Set up the tables.', 'Clear away after lunch.'],
            correct: 1,
            tip: '« Put out the tables » veut dire installer les tables avant le repas.',
          },
          listen: {
            text: 'I can drive the boxes to the centre, though someone else will have to load them. I don’t finish work until twelve, so I can be there at half past twelve at the earliest.',
            prompt: 'What is the earliest time the speaker can arrive?',
            options: ['At noon', 'At eleven thirty', 'At twelve thirty'],
            correct: 2,
            tip: '« At the earliest » signale l’heure la plus proche possible.',
          },
          write: {
            prompt: 'Complète avec la préposition de la tournure « aider à installer ». « I can help ___ setting up the tables. »',
            answers: ['with'],
            tip: '« Help with » peut être suivi d’une activité formulée en -ing.',
          },
          speak: {
            phrase: 'I can help with the morning shift if you still need someone.',
            tip: 'Fais ressortir « morning shift » pour préciser ton créneau.',
          },
        },
      ],
    },
    {
      slug: 'relayer-une-information',
      title: 'Relayer une information',
      goal: 'Reformuler une annonce pratique et distinguer un changement confirmé d’une possibilité.',
      lessons: [
        {
          title: 'Repérer les conséquences d’une annonce',
          read: {
            text: 'The sports centre will close its main entrance for repairs on Monday. Classes will run as usual. Please use the side door on Mill Road and allow an extra five minutes to reach the changing rooms.',
            prompt: 'What should people attending Monday’s classes do?',
            options: ['Use the entrance on Mill Road.', 'Book a class on another day.', 'Arrive at the usual entrance earlier.'],
            correct: 0,
            tip: 'Les cours se déroulent comme prévu. L’annonce modifie l’entrée à utiliser.',
          },
          listen: {
            text: 'The evening class is moving to room nine because the usual room is being painted. It will start at the same time. Please tell anyone who doesn’t check their email.',
            prompt: 'What change should students pass on?',
            options: ['There is a new starting time.', 'The class will be in a different room.', 'The class has been cancelled.'],
            correct: 1,
            tip: '« Moving to room nine » annonce le changement de salle.',
          },
          write: {
            prompt: 'Complète avec le mot qui signifie « habituelle » dans « Please use the ___ entrance today. »',
            answers: ['usual', 'regular', 'normal'],
            tip: '« Usual entrance » désigne l’entrée qu’on emprunte d’habitude.',
          },
          speak: {
            phrase: 'The class starts at the same time, but the room has changed.',
            tip: 'Fais une pause avant « but » pour marquer le changement annoncé.',
          },
        },
        {
          title: 'Relayer une information provisoire',
          read: {
            text: 'The outdoor film is still scheduled for Friday. If the weather turns bad, it may move inside the library. We’ll confirm the location on Friday morning. Tickets will be valid in either place.',
            prompt: 'What hasn’t been confirmed yet?',
            options: ['The day of the film', 'Whether the tickets will be valid', 'Where the film will take place'],
            correct: 2,
            tip: '« May move » marque une possibilité. Le lieu sera confirmé vendredi matin.',
          },
          listen: {
            text: 'The delivery is due this afternoon, but the driver might be late because of roadworks. We’ll call if the time changes. For now, please keep the afternoon free.',
            prompt: 'What is the listener asked to do now?',
            options: ['Stay available this afternoon.', 'Move the delivery to another day.', 'Call the driver about the delay.'],
            correct: 0,
            tip: '« Might be late » exprime une possibilité. La consigne actuelle suit « for now ».',
          },
          write: {
            prompt: 'Complète avec un auxiliaire modal qui signifie « se pourrait ». « The meeting ___ start late. »',
            answers: ['might', 'may', 'could'],
            tip: '« Might », « may » et « could » peuvent exprimer une possibilité.',
          },
          speak: {
            phrase: 'The venue might change, so check the notice tomorrow.',
            tip: 'Appuie sur « might » pour indiquer que le changement reste possible.',
          },
        },
      ],
    },
  ],
} as const satisfies Record<'A1' | 'A2' | 'B1', readonly UnitContent[]>
