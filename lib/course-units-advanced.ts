import type { UnitContent } from './course-unit-content.ts'

export const advancedUnits = {
  B2: [
    {
      slug: 'faits-et-sources',
      title: 'Faits et sources',
      goal: 'Vérifie ce qu’une source permet d’affirmer et explique les limites de ses données.',
      lessons: [
        {
          title: 'Évaluer une source',
          read: {
            text: 'A local paper reported that most cyclists supported the new lane, citing an online poll. The link was shared through a cycling club’s mailing list. The council said it would run a survey at several junctions before drawing conclusions about cyclists across the city.',
            prompt: 'What limits the newspaper’s claim?',
            options: [
              'The council asked cyclists about several different lanes.',
              'The poll reached people through a single cycling club.',
              'The poll was carried out before the lane opened.',
            ],
            correct: 1,
            tip: 'Le lien a circulé via un seul club. Les répondants peuvent donc avoir un profil différent de celui de l’ensemble des cyclistes.',
          },
          listen: {
            text: 'The museum says Saturday attendance fell by a fifth. Its front-door counter was being repaired, so staff used ticket sales to estimate the total. Members get in without a ticket. The figure is useful for tracking paid visits, though.',
            prompt: 'Which visitors might be missing from the estimate?',
            options: ['People who bought tickets online', 'People who paid at the front desk', 'Members who entered for free'],
            correct: 2,
            tip: '« Members get in without a ticket » explique pourquoi le total des billets peut sous-estimer la fréquentation.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « ___ the survey, most tenants would prefer a later collection time. » avec l’expression anglaise qui correspond à « d’après ».',
            answers: ['According to'],
            tip: '« According to » indique la source d’une information.',
          },
          speak: {
            phrase: 'The survey only reached people already on our mailing list.',
            tip: 'Appuie légèrement sur « only » pour faire entendre la limite de l’enquête.',
          },
        },
        {
          title: 'Nuancer une conclusion',
          read: {
            text: 'After the station introduced clearer signs, passengers asked staff for directions less often. A new route planner was released the same week, and many passengers were seen using it. The station manager intends to continue tracking enquiries across sites with and without the new signs.',
            prompt: 'Why is it hard to credit the signs alone?',
            options: [
              'Another change may have helped passengers find their way.',
              'The signs were introduced at every station at the same time.',
              'Staff stopped recording requests for directions.',
            ],
            correct: 0,
            tip: 'Le nouveau planificateur a été lancé la même semaine. Lui aussi a pu aider les voyageurs à s’orienter.',
          },
          listen: {
            text: 'We expected the evening market to attract different shoppers. Judging by the postcode data, most people came from the same neighbourhoods as before. We would need the age breakdown to tell whether we reached a younger crowd.',
            prompt: 'What is still uncertain?',
            options: [
              'Whether shoppers lived near the market',
              'Whether younger shoppers came to the evening market',
              'Whether the market was held in the evening',
            ],
            correct: 1,
            tip: 'Les codes postaux renseignent sur la provenance. La répartition par âge permettrait de savoir si le public était plus jeune.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « The change ___ have contributed to the rise. » avec un modal anglais exprimant une possibilité, comme dans « a peut-être contribué ».',
            answers: ['may', 'might', 'could'],
            tip: '« May have », « might have » et « could have » expriment une possibilité passée.',
          },
          speak: {
            phrase: 'Several factors may have contributed to the increase.',
            tip: 'Lie « may have » à l’oral et marque l’accent principal de « contributed » sur « trib ».',
          },
        },
      ],
    },
    {
      slug: 'retours-et-suivi',
      title: 'Retours et suivi',
      goal: 'Donne un retour précis et conviens d’une action dont tu pourras vérifier le résultat.',
      lessons: [
        {
          title: 'Donner un retour concret',
          read: {
            text: 'Your handover notes make the order of tasks clear. On Friday, two entries gave a deadline without naming the person responsible, so the evening shift had to call you. For the next handover, could you add an owner beside each outstanding task?',
            prompt: 'What would improve the next handover?',
            options: [
              'Move the most urgent tasks to the top of the list.',
              'Ask the evening shift to agree on the deadlines.',
              'Say who is responsible for each unfinished task.',
            ],
            correct: 2,
            tip: 'Dans « add an owner », « owner » désigne la personne chargée de la tâche.',
          },
          listen: {
            text: 'The demonstration was clear once you opened the sample file. Several people said they were unsure who the tool was for while you were going through the menus. On Thursday, try opening with the example from the repair team.',
            prompt: 'What is the speaker asking the presenter to change?',
            options: [
              'Show a practical example before going through the menus.',
              'Choose a sample file from a different department.',
              'Give the repair team a separate demonstration.',
            ],
            correct: 0,
            tip: '« Try opening with » indique que l’exemple doit arriver au début de la présentation.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « Could you ___ an example to the summary? » avec le verbe anglais qui signifie « ajouter ».',
            answers: ['add'],
            tip: 'Après « could you », le verbe reste à la base verbale, comme dans « could you add ».',
          },
          speak: {
            phrase: 'It would help if you added a concrete example.',
            tip: 'Accentue « help » puis « concrete example » pour faire ressortir la suggestion.',
          },
        },
        {
          title: 'Convenir d’un suivi',
          read: {
            text: 'For the next two weeks, we’ll keep a record of how long it takes to answer new requests. At Friday’s check-in we’ll look at the first entries to see whether the timing method is clear. We’ll review the full results the following Friday.',
            prompt: 'What is the purpose of the first check-in?',
            options: [
              'Adjust the team’s target response time.',
              'Check that people know how to record response times.',
              'Discuss the results for the whole two-week period.',
            ],
            correct: 1,
            tip: 'La première réunion sert à vérifier la méthode de mesure. Le bilan complet est prévu le vendredi suivant.',
          },
          listen: {
            text: 'Let’s give the updated checklist a week. If people still miss the safety step, we’ll watch someone use it and see where they get stuck. Jamie will collect the completed lists so we can decide at our next catch-up.',
            prompt: 'What will the team do if the problem continues?',
            options: [
              'Run another one-week trial with the same checklist.',
              'Ask Jamie to complete the remaining checklists.',
              'Observe someone following the checklist.',
            ],
            correct: 2,
            tip: 'Après « if people still miss the safety step », l’équipe propose d’observer une personne en train d’utiliser la liste.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « Let’s ___ on this next Tuesday. » avec « follow » et sa particule pour dire « faire le point ».',
            answers: ['follow up'],
            tip: '« Follow up on something » signifie revenir sur un sujet pour assurer son suivi.',
          },
          speak: {
            phrase: 'Let’s check how it’s working at our next meeting.',
            tip: 'Enchaîne « how it’s » et marque le rythme sur « check », « working » et « meeting ».',
          },
        },
      ],
    },
    {
      slug: 'demandes-par-ecrit',
      title: 'Demandes par écrit',
      goal: 'Précise les exigences d’une demande et obtiens par courriel les informations qui manquent.',
      lessons: [
        {
          title: 'Clarifier les exigences',
          read: {
            text: 'Please include a breakdown of labour and materials in your quote. We also need confirmation that the delivery vehicle can use the side gate. If weekend delivery is available, price it separately so we can compare it with the weekday option.',
            prompt: 'Which detail does the sender require even for a weekday delivery?',
            options: [
              'An itemised breakdown of labour and materials',
              'A separate list of weekend delivery charges',
              'The driver’s preferred time of arrival',
            ],
            correct: 0,
            tip: 'La ventilation entre main-d’œuvre et matériaux est demandée dans tous les cas. Le prix du week-end dépend de sa disponibilité.',
          },
          listen: {
            text: 'A printed handout would be useful, but the slides are what we need for everyone who is joining online. Please send those by Wednesday. We can make copies of the handout on the day if you bring a printout.',
            prompt: 'What must be sent by Wednesday?',
            options: ['The printed handout', 'The list of online attendees', 'The slides'],
            correct: 2,
            tip: '« Those » renvoie à « the slides », qui seront utiles aux participants à distance.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « Could you confirm ___ delivery is included? » avec la conjonction anglaise qui traduit « si » dans cette question indirecte.',
            answers: ['whether', 'if'],
            tip: '« Whether » et « if » introduisent une question indirecte qui appelle une réponse par oui ou par non.',
          },
          speak: {
            phrase: 'Could you clarify what is included in the quote?',
            tip: 'Dans « clarify », accentue la première syllabe. Le mot « quote » désigne ici un devis.',
          },
        },
        {
          title: 'Relancer avec tact',
          read: {
            text: 'I’m following up on the draft timetable I sent last Thursday. We can hold the larger room until noon tomorrow. Could you let me know by then whether you need it? If you are still waiting for numbers, an approximate headcount would help.',
            prompt: 'What will the sender accept if final numbers are unavailable?',
            options: ['A final reply after tomorrow’s deadline', 'An estimate of the number of people', 'A booking for a smaller room'],
            correct: 1,
            tip: '« An approximate headcount » désigne une estimation du nombre de personnes présentes.',
          },
          listen: {
            text: 'Before you chase the venue, check the thread from Friday. They confirmed the booking there. What we’re still waiting for is the name of the person who will let us into the building. Could you ask for that in the same thread?',
            prompt: 'Which information should the follow-up request?',
            options: [
              'Who will give the group access to the building',
              'Whether the booking went through on Friday',
              'Which entrance the group should use',
            ],
            correct: 0,
            tip: '« The person who will let us into the building » est le contact qui ouvrira le bâtiment au groupe.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « I would ___ it if you could reply by Thursday. » avec le verbe anglais qui exprime « j’apprécierais que ».',
            answers: ['appreciate'],
            tip: 'Dans « I would appreciate it if », le pronom « it » prépare la proposition introduite par « if ».',
          },
          speak: {
            phrase: 'Could you let me know by the end of the day?',
            tip: 'Lis « by the end of the day » d’un seul mouvement. « By » indique la date ou l’heure limite.',
          },
        },
      ],
    },
    {
      slug: 'echanges-delicats',
      title: 'Échanges délicats',
      goal: 'Aborde un problème avec tact et propose une suite concrète à ton interlocuteur.',
      lessons: [
        {
          title: 'Signaler un problème',
          read: {
            text: 'I noticed the latest rota puts Mina on three closing shifts in a row. She usually takes the last bus, which leaves before closing time. Could we swap one of those shifts? I can cover Thursday if someone takes my early shift.',
            prompt: 'What practical difficulty is the writer raising?',
            options: [
              'The early shift on Thursday is understaffed.',
              'Mina usually needs to leave before the last bus arrives.',
              'Mina’s usual transport leaves before her shift ends.',
            ],
            correct: 2,
            tip: '« Which leaves before closing time » indique que le dernier bus part alors que Mina travaille encore.',
          },
          listen: {
            text: 'Could we talk about yesterday’s call? When the agenda changed, the volunteers missed their chance to ask questions. Could we reserve the first ten minutes for them next time, when everyone is still on the call?',
            prompt: 'What specific change does the speaker propose?',
            options: [
              'Send volunteers the revised agenda before the next call.',
              'Give volunteers time to speak at the start of the call.',
              'Invite a smaller group of volunteers to the next call.',
            ],
            correct: 1,
            tip: '« Reserve the first ten minutes for them » propose de réserver le début de l’appel aux bénévoles.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « I wanted to ___ a concern about the new schedule. » avec le verbe anglais qui exprime l’idée de « soulever ».',
            answers: ['raise'],
            tip: '« Raise a concern » est une tournure courante pour signaler une inquiétude.',
          },
          speak: {
            phrase: 'Could we talk through what happened yesterday?',
            tip: 'Articule « talk through » en liant les deux mots. Cette expression invite à examiner la situation ensemble.',
          },
        },
        {
          title: 'Répondre à une réclamation',
          read: {
            text: 'I’m sorry your replacement has taken so long. The warehouse was waiting for a matching part, which arrived this morning. It can go out this afternoon. If you have already bought a replacement elsewhere, let me know before midday and I can cancel the shipment.',
            prompt: 'When would the shipment be cancelled?',
            options: [
              'If the customer bought a replacement and replies before midday',
              'If the warehouse receives the part after midday',
              'If the customer misses the afternoon delivery',
            ],
            correct: 0,
            tip: 'L’annulation est possible si le client a déjà acheté une autre pièce et se manifeste avant midi.',
          },
          listen: {
            text: 'I realise the delay meant you had to bring the equipment back twice. We can reimburse the extra trip. Send me the parking receipt when you have a moment, and I’ll confirm the amount before I submit the claim.',
            prompt: 'Why does the speaker ask for the receipt?',
            options: [
              'To check when the equipment was returned',
              'To confirm which equipment the customer used',
              'To calculate what can be reimbursed for the extra trip',
            ],
            correct: 2,
            tip: 'Le justificatif de stationnement permet de confirmer le montant du remboursement.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « I understand how frustrating this ___ have been. » avec le modal anglais qui marque une déduction forte, comme dans « cela a dû être frustrant ».',
            answers: ['must'],
            tip: '« Must have been » permet ici de reconnaître l’expérience de l’autre en exprimant une déduction.',
          },
          speak: {
            phrase: 'I understand why this has been frustrating for you.',
            tip: 'Garde un rythme posé et souligne « understand » puis « frustrating ».',
          },
        },
      ],
    },
  ],
  C1: [
    {
      slug: 'affirmations-et-sous-entendus',
      title: 'Affirmations et sous-entendus',
      goal: 'Attribue une affirmation à sa source et repère les réserves exprimées de façon indirecte.',
      lessons: [
        {
          title: 'Attribuer une affirmation',
          read: {
            text: 'The contractor maintains that the repairs were completed before the storm. The archivist has found a receipt for materials dated two days later. Since the delivery date is missing and the receipt may have been issued after payment cleared, she filed both items pending a dated inspection record.',
            prompt: 'What can the archivist reasonably conclude?',
            options: [
              'The receipt puts the completion date beyond doubt.',
              'The contractor has withdrawn the original account.',
              'The timing of the repairs still needs independent confirmation.',
            ],
            correct: 2,
            tip: '« Maintains » attribue une version au prestataire. La date du reçu ne suffit pas à situer la fin des réparations.',
          },
          listen: {
            text: 'The distributor says the exhibition was postponed at the organiser’s request. When I called the organiser, she would only confirm that the original dates had been taken off sale. If you mention the request in your introduction, make clear whose account it comes from.',
            prompt: 'What does the speaker want the introduction to make clear?',
            options: [
              'The distributor is the source of the claim about who requested the postponement.',
              'The organiser gave a detailed reason for the change of dates.',
              'Both parties agreed to postpone the exhibition.',
            ],
            correct: 0,
            tip: 'Seul le distributeur attribue la demande à l’organisatrice. Elle confirme que les billets des dates initiales ont été retirés de la vente.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « The supplier claims ___ on Monday. » en mettant « send the files » à l’infinitif passé.',
            answers: ['to have sent the files'],
            tip: '« Claims to have sent » attribue au fournisseur une affirmation qui porte sur une action passée.',
          },
          speak: {
            phrase: 'The supplier claims to have met the original deadline.',
            tip: 'Marque « claims » pour faire entendre l’attribution et lie « to have ».',
          },
        },
        {
          title: 'Repérer une réserve implicite',
          read: {
            text: 'The reviewer describes the documentary as “visually assured” and praises its use of archive footage. Writing about the interviews, she observes that the director allows his subjects “considerable latitude”. Her one example is a claim repeated in the closing sequence despite a contradiction in the archive.',
            prompt: 'What concern is implied by “considerable latitude”?',
            options: [
              'The archive footage was too limited to use in the final sequence.',
              'The director let an interviewee’s account stand without enough scrutiny.',
              'The subjects were given too little time to explain themselves.',
            ],
            correct: 1,
            tip: '« Considerable latitude » évoque une grande liberté. L’exemple montre que le réalisateur aurait pu interroger davantage la version de son témoin.',
          },
          listen: {
            text: 'I can see the appeal of announcing the new opening date at Friday’s event. It would certainly give people something to talk about. I’d be rather more comfortable putting a date in the programme once the inspectors have actually signed off on the work.',
            prompt: 'What is the speaker indirectly asking the team to do?',
            options: [
              'Invite the inspectors to Friday’s event.',
              'Make the date the main announcement in the programme.',
              'Wait for formal clearance before publishing the date.',
            ],
            correct: 2,
            tip: '« I’d be rather more comfortable » adoucit la demande. La publication souhaitée dépend de la validation des inspecteurs.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « The reviewer’s comment could ___ a criticism of the final scene. » en traduisant « être interprété comme » avec le verbe « read » à la voix passive.',
            answers: ['be read as'],
            tip: '« Could be read as » présente une interprétation possible du commentaire.',
          },
          speak: {
            phrase: 'I would be more comfortable waiting for formal clearance.',
            tip: 'Atténue le début de la phrase et souligne « formal clearance », qui porte la réserve.',
          },
        },
      ],
    },
    {
      slug: 'registre-et-public',
      title: 'Registre et public',
      goal: 'Adapte le degré de formalité, de précision et de fermeté à ton destinataire.',
      lessons: [
        {
          title: 'Reformuler pour un autre public',
          read: {
            text: 'The engineering log says water pressure readings may fluctuate while the team purges trapped air from the mains. The residents’ notice explains what to expect at the tap, how long the change is likely to last and when to call if it persists. Both rely on the same maintenance schedule.',
            prompt: 'How does the notice adapt the information for residents?',
            options: [
              'It focuses on effects they can observe and actions they can take.',
              'It gives more detail about how pressure readings are collected.',
              'It asks residents to diagnose the cause of the fluctuation.',
            ],
            correct: 0,
            tip: 'L’avis transforme une explication technique en repères concrets, utiles au robinet et pour décider s’il faut appeler.',
          },
          listen: {
            text: 'For the research team, leave in the difference between withdrawals and incomplete forms. For the parent group, start by saying how many responses we could actually use and why that matters. If they ask why some were left out, we can walk through those categories in the discussion.',
            prompt: 'What should the version for parents lead with?',
            options: [
              'The difference between two groups of excluded responses',
              'How many responses were usable and why that number matters',
              'A full explanation of how the forms were collected',
            ],
            correct: 1,
            tip: 'Pour les parents, le nombre de réponses exploitables et sa portée passent en premier. Les catégories restent disponibles sur demande.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « Your water pressure may ___ for a few minutes. » en traduisant « monter et descendre » avec deux verbes courants reliés par « and ».',
            answers: ['go up and down', 'rise and fall', 'go up and go down', 'increase and decrease'],
            tip: '« Go up and down » décrit une variation de façon accessible dans un avis aux habitants.',
          },
          speak: {
            phrase: 'You may notice a brief drop in water pressure.',
            tip: 'Accentue « brief drop » pour indiquer d’emblée au public la nature et la durée du changement.',
          },
        },
        {
          title: 'Être ferme avec diplomatie',
          read: {
            text: 'The committee appreciates the effort to retain the proposed date. As the venue remains unconfirmed and several speakers need to book travel this week, we do require a firm answer by Friday. If the venue is still unavailable by then, we will move to the reserve date.',
            prompt: 'How does the committee combine courtesy and firmness?',
            options: [
              'By acknowledging the effort and offering an open-ended extension',
              'By leaving the deadline to be decided by the speakers',
              'By acknowledging the effort and stating a deadline with a consequence',
            ],
            correct: 2,
            tip: 'La reconnaissance ouvre le message. L’emphase « do require » et la date de repli rendent l’exigence explicite.',
          },
          listen: {
            text: 'You’ve helped us out a great deal at short notice. For the next event, I need to be clear about one condition. We can only book your team once we have written confirmation of who will be on site. An informal list is fine for planning in the meantime.',
            prompt: 'What is the speaker making a condition of the booking?',
            options: [
              'Receiving written confirmation of who will attend on site',
              'Sending an informal list to help with early planning',
              'Confirming that the team can work at short notice',
            ],
            correct: 0,
            tip: '« Can only book ... once » rend la confirmation écrite obligatoire pour réserver.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « We would be ___ if you could confirm the names by Friday. » avec l’adjectif de gratitude de cette formule formelle.',
            answers: ['grateful', 'thankful', 'appreciative'],
            tip: '« We would be grateful if you could » est une formule polie qui laisse au message la place de préciser une vraie échéance.',
          },
          speak: {
            phrase: 'We do require written confirmation by Friday.',
            tip: 'Accentue « do » pour souligner la fermeté de la demande sans hausser le ton.',
          },
        },
      ],
    },
    {
      slug: 'donnees-en-tension',
      title: 'Données en tension',
      goal: 'Explique pourquoi des indicateurs semblent diverger et formule la conclusion que les données autorisent.',
      lessons: [
        {
          title: 'Comparer des indicateurs',
          read: {
            text: 'The advice line answered more calls on average this quarter. At the same time, a higher proportion of callers hung up before being connected. The operations note points out that the number of incoming calls grew considerably after the line was advertised on the council’s website.',
            prompt: 'What explains how both indicators could move in that direction?',
            options: [
              'Calls were counted only if they came through the website.',
              'Demand could have risen faster than the number of calls answered.',
              'Agents could have spent more time on each completed call.',
            ],
            correct: 1,
            tip: 'Le nombre d’appels traités peut monter alors que leur part baisse, si le nombre total d’appels augmente encore plus vite.',
          },
          listen: {
            text: 'We’ve had fewer reports of minor injuries in the workshop. The inspection team says the number of missed safety steps was roughly the same during observations. One thing to bear in mind is that the online incident form became harder to find when the staff portal was redesigned.',
            prompt: 'What possibility is the speaker raising?',
            options: [
              'The inspection team observed fewer people at work.',
              'Minor injuries and missed steps are measured using the same form.',
              'Some injuries may be going unreported after the redesign.',
            ],
            correct: 2,
            tip: 'Le formulaire est moins facile à trouver. Cette difficulté peut réduire le nombre de signalements sans renseigner sur la fréquence réelle des blessures.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « The number of calls rose, ___ the share answered fell. » avec un connecteur de contraste qui relie directement les deux propositions.',
            answers: ['whereas', 'while', 'but', 'yet', 'although', 'though', 'even though'],
            tip: '« Whereas » marque le contraste entre deux mesures. La première compte les appels et la deuxième donne la part prise en charge.',
          },
          speak: {
            phrase: 'The figures measure different aspects of the same problem.',
            tip: 'Fais ressortir « different aspects ». Dans « aspects », le groupe final « cts » reste audible.',
          },
        },
        {
          title: 'Délimiter une conclusion',
          read: {
            text: 'The first group showed a larger improvement in reading speed than the comparison group. It had also started from a lower baseline and received extra practice between sessions. The evaluator considers the results encouraging enough to justify a follow-up that gives both groups the same amount of practice.',
            prompt: 'Which conclusion is best supported?',
            options: [
              'The improvement merits further testing with more comparable conditions.',
              'The lower starting score fully explains the improvement.',
              'The programme is ready to be adopted across all groups.',
            ],
            correct: 0,
            tip: 'La progression justifie un nouvel essai. Les écarts de niveau initial et de pratique compliquent son attribution au programme.',
          },
          listen: {
            text: 'In the overall figures, the older sensors appear to be more reliable. If we separate the indoor and outdoor sites, their advantage is much smaller in both settings. Most of the older units sit indoors, where all sensors face milder conditions. I’d qualify that headline before putting it on the slide.',
            prompt: 'What qualification should the slide include?',
            options: [
              'The older sensors were often tested under less demanding conditions.',
              'The older sensors failed equally often indoors and outdoors.',
              'The newer sensors were installed only at indoor sites.',
            ],
            correct: 0,
            tip: 'Les anciens capteurs ont surtout fonctionné en intérieur, dans des conditions plus clémentes, ce qui aide à expliquer leur avantage global.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « It would be premature to ___ that the programme caused the improvement. » avec un verbe anglais signifiant « conclure ».',
            answers: ['conclude', 'infer'],
            tip: '« It would be premature to conclude that » indique que les éléments disponibles ne permettent pas encore de tirer la conclusion.',
          },
          speak: {
            phrase: 'It would be premature to draw a firm conclusion.',
            tip: 'Accentue « premature » sur la dernière syllabe et fais ressortir « firm ».',
          },
        },
      ],
    },
    {
      slug: 'deliberation-et-trace-ecrite',
      title: 'Délibération et suivi écrit',
      goal: 'Rends compte d’une décision, de ses conditions et des responsabilités convenues.',
      lessons: [
        {
          title: 'Consigner une décision',
          read: {
            text: 'The panel agreed to reserve two dates for the workshop and asked the finance lead to verify the additional cost of the later slot. The shortlist will be circulated today. Invitations are held pending a vote at the next meeting, after the finance lead has reported back.',
            prompt: 'Which action has already been authorised?',
            options: [
              'Sending invitations to the shortlisted participants',
              'Holding both dates while the later slot is costed',
              'Booking the later slot if finance finds it affordable',
            ],
            correct: 1,
            tip: 'Le groupe valide la mise en réserve des créneaux. Le vote détermine ensuite si les invitations peuvent partir.',
          },
          listen: {
            text: 'We were broadly in agreement about retaining the advice desk during the renovation. The outstanding question is where it should go. Please record the first point as a decision and list the two locations as options we’re taking forward. Facilities will check access at both sites before we meet again.',
            prompt: 'How should the locations be recorded?',
            options: [
              'As approved sites that will both host the desk',
              'As locations already ruled out by the facilities team',
              'As options that remain open while access is checked',
            ],
            correct: 2,
            tip: '« Taking forward » garde les deux options à l’étude. La décision actée concerne le maintien de l’accueil.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « The booking remains provisional, ___ final approval. » avec la préposition anglaise en « p » qui signifie « dans l’attente de ».',
            answers: ['pending'],
            tip: '« Pending final approval » indique que la réservation provisoire attend encore une validation.',
          },
          speak: {
            phrase: 'The decision is subject to final approval.',
            tip: 'Dans « subject to », accentue la première syllabe de « subject » et enchaîne avec « to ».',
          },
        },
        {
          title: 'Confirmer les responsabilités',
          read: {
            text: 'Following our discussion, Legal will check whether the draft agreement covers volunteers. Operations will then update the sign-up form with any changes. The first invitations are due next week. If the legal review slips beyond Thursday, please tell the coordinator so the invitations can be put on hold.',
            prompt: 'What should happen if the legal review runs late?',
            options: [
              'The coordinator should be alerted so invitations can be held back.',
              'Operations should send the invitations with the current form.',
              'Volunteers should be asked to check the agreement themselves.',
            ],
            correct: 0,
            tip: 'Le courriel fixe un seuil précis, jeudi, puis désigne le coordinateur comme la personne à avertir si ce seuil est dépassé.',
          },
          listen: {
            text: 'I’ll send the summary tonight. Could you make sure the task about the venue names Asha as the lead? Rowan offered to deal with access questions, which is a separate action. If we list them both together, the rest of the group may assume they’re sharing responsibility for the whole booking.',
            prompt: 'Why does the speaker want two entries in the summary?',
            options: [
              'Asha and Rowan will book different venues.',
              'Asha and Rowan took responsibility for different tasks.',
              'The booking must be approved by both before it goes ahead.',
            ],
            correct: 1,
            tip: 'Asha pilote la réservation. Rowan prend en charge les questions d’accès. Les distinguer permet de savoir qui contacter pour chaque sujet.',
          },
          write: {
            prompt: 'Complète uniquement le blanc de « ___ the deadline slip, please alert the coordinator. » avec le modal qui permet d’omettre « if » dans cette condition formelle.',
            answers: ['Should'],
            tip: '« Should the deadline slip » est une variante formelle de « If the deadline slips ».',
          },
          speak: {
            phrase: 'Please flag any delay as soon as it becomes clear.',
            tip: 'Marque « flag » et « delay », puis lie « as soon as ». « Flag » signifie ici signaler.',
          },
        },
      ],
    },
  ],
} as const satisfies Record<'B2' | 'C1', readonly UnitContent[]>
