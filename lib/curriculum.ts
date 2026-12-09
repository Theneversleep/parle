import { levels, type Level } from './catalog.ts'

type Stimulus = { mode: 'read' | 'listen'; text: string }
type Prompt = { prompt: string; topic: string; explanation: string; answers: readonly string[]; stimulus?: Stimulus }
export type Question = Prompt & ({ kind: 'choice'; options: readonly string[] } | { kind: 'writing' })
export type AssessmentKind = 'multipleChoice' | 'writing' | 'checkpoint'
export type Assessment = { id: string; title: string; questions: readonly Question[] } &
  ({ kind: 'placement' } | { kind: AssessmentKind; level: Level })

function choice(topic: string, prompt: string, options: readonly string[], answer: string, explanation: string, stimulus?: Stimulus): Question {
  return { kind: 'choice', topic, prompt, options, answers: [answer], explanation, stimulus }
}

function writing(topic: string, prompt: string, answers: readonly string[], explanation: string): Question {
  return { kind: 'writing', topic, prompt, answers, explanation }
}

const read = (text: string): Stimulus => ({ mode: 'read', text })
const listen = (text: string): Stimulus => ({ mode: 'listen', text })

const placementQuestions: Record<Level, readonly Question[]> = {
  A1: [
    choice('Lire un profil', 'Where does Jo live?', ['Bath', 'Leeds', 'York'], 'Leeds', 'Jo donne sa ville juste après « I live in ».', read('Hi! I’m Jo. I live in Leeds. I like football.')),
    choice('Se présenter', 'Which answer fits “Where are you from?”', ['I am Nina.', 'I like Bristol.', 'I’m from Bristol.'], 'I’m from Bristol.', '« I’m from » indique ton origine.'),
    writing('Indiquer un goût', 'Complete with one word: I ___ music. (Say you enjoy it.)', ['like', 'enjoy', 'love'], 'Ces verbes permettent d’indiquer un goût.'),
  ],
  A2: [
    choice('Comprendre une invitation', 'Where should you meet?', ['At the café', 'At the station', 'At the museum'], 'At the station', 'Le café est prévu après le rendez-vous à la gare.', read('Meet me at the station at two. We can go to the café after that.')),
    choice('Relier deux idées', 'Choose the reply that gives a reason for declining a plan.', ['I can’t come because I’m working.', 'I can come and I’m working.', 'I’ll be there at six.'], 'I can’t come because I’m working.', '« Because » introduit la raison du refus.'),
    writing('Demander de répéter', 'Ask politely with “could”: repeat that.', ['Could you repeat that', 'Could you repeat that please', 'Could you please repeat that', 'Please could you repeat that'], '« Could you » donne une demande polie.'),
  ],
  B1: [
    choice('Suivre un récit', 'Why did Alia arrive late?', ['She missed her train.', 'Her bike broke down.', 'She left her keys at work.'], 'Her bike broke down.', 'La panne est l’imprévu qui explique le retard.', read('I left early, but my bike broke down on the way. I called a friend and reached the meeting twenty minutes late.')),
    choice('Interpréter une réaction', 'What is Leo’s opinion of the course?', ['Positive overall', 'Completely negative', 'Still undecided'], 'Positive overall', 'Leo reconnaît une difficulté, puis explique le bénéfice du cours.', read('Some lessons were hard at first. Even so, I feel much more confident speaking now.')),
    writing('Situer un événement', 'Use “after”: I finished work. Then I called Lina.', ['After I finished work I called Lina', 'I called Lina after I finished work', 'After finishing work I called Lina', 'I called Lina after finishing work'], '« After » établit l’ordre des deux actions.'),
  ],
  B2: [
    choice('Peser un argument', 'What is the writer’s main reservation?', ['The timing', 'The quality', 'The initial cost'], 'The initial cost', 'La réserve porte sur la dépense immédiate, même si les coûts diminueraient ensuite.', read('The system should reduce costs over time, but the upfront investment would be difficult to justify this year.')),
    choice('Comprendre une condition', 'When is the speaker willing to agree?', ['Once they have seen a budget', 'If the meeting is cancelled', 'Whenever the work is finished'], 'Once they have seen a budget', 'Le budget est la condition préalable à l’accord.', read('I can support the plan, provided that we see a detailed budget first.')),
    writing('Conserver une concession', 'Join with “although”: the proposal is expensive / it is worth considering.', ['Although the proposal is expensive it is worth considering', 'It is worth considering although the proposal is expensive', 'The proposal is worth considering although it is expensive'], 'La concession reconnaît le coût tout en laissant la proposition ouverte.'),
  ],
  C1: [
    choice('Repérer une réserve implicite', 'What does the speaker imply?', ['The results justify a wider trial, with caution.', 'The project is proven and should expand immediately.', 'The results rule out further trials.'], 'The results justify a wider trial, with caution.', 'Le signal encourage à poursuivre l’essai. La taille de l’échantillon limite la conclusion.', read('The early signal is encouraging. I would test it more widely, although our current sample is hardly representative.')),
    choice('Distinguer preuve et inférence', 'Which statement is supported?', ['The change coincided with fewer complaints.', 'The change caused the decline.', 'The service improved in every branch.'], 'The change coincided with fewer complaints.', 'Les données indiquent un effet concomitant. Elles ne suffisent pas à établir une cause.', read('Complaints fell after the change. Staffing and opening hours also changed during the same period.')),
    writing('Nuancer un constat', 'Complete with one word: The study suggests a link, but it does not ___ causation.', ['establish', 'prove', 'demonstrate', 'confirm', 'show'], 'Le second verbe marque la limite de ce que l’étude permet d’affirmer.'),
  ],
}

export const placement: Assessment = {
  id: 'placement', kind: 'placement', title: 'Trouver ton niveau',
  questions: levels.flatMap(level => placementQuestions[level]),
}

type CourseWork = Record<AssessmentKind, readonly Question[]>
const content: Record<Level, CourseWork> = {
  A1: {
    multipleChoice: [
      choice('Lire un renseignement', 'What time is the class?', ['At eight', 'At nine', 'At ten'], 'At nine', 'L’heure figure dans le message après « at ».', read('English class: Monday at nine. Room 3.')),
      choice('Répondre à une question', 'Choose the answer to “What’s your name?”', ['I’m Tom.', 'I’m from London.', 'I’m at home.'], 'I’m Tom.', 'La question demande le prénom.'),
      choice('Comprendre une routine', 'When does Eva have breakfast?', ['At seven', 'At eight', 'At nine'], 'At seven', 'Eva donne l’heure de son petit-déjeuner.', listen('I have breakfast at seven. Then I go to work.')),
    ],
    writing: [
      writing('Donner son origine', 'Complete with one word: I am ___ Paris. (You come from Paris.)', ['from'], '« Be from » sert à dire d’où tu viens.'),
      writing('Parler de sa routine', 'Write a sentence using these words: she / start work / at nine.', ['She starts work at nine', 'She starts work at 9', 'She starts work at 9 o’clock', 'She starts work at nine o’clock'], 'Utilise « starts » avec « she » et « at » pour introduire l’heure.'),
    ],
    checkpoint: [
      choice('Lire une présentation', 'Who is in the photo?', ['Rosa’s brother', 'Rosa’s sister', 'Rosa’s mother'], 'Rosa’s brother', '« My brother » identifie la personne sur la photo.', read('Hi, I’m Rosa. This is my brother, Ben.')),
      choice('Écouter un renseignement', 'What time does the shop open?', ['Seven', 'Eight', 'Nine'], 'Eight', '« Opens at eight » donne l’heure d’ouverture.', listen('The shop opens at eight and closes at six.')),
      choice('Réagir à un renseignement', 'Where is the phone?', ['On the table', 'In a bag', 'Under the table'], 'On the table', '« On » indique que le téléphone est posé sur la table.', read('Sam: Where is my phone? Kim: It’s on the table.')),
      choice('Poser une question', 'Which question asks about someone’s place of work?', ['Where do you work?', 'When do you work?', 'What do you like?'], 'Where do you work?', '« Where » interroge sur le lieu.'),
      writing('Présenter une personne', 'Introduce your sister using “this”.', ['This is my sister'], '« This is » permet de présenter quelqu’un.'),
      writing('Parler de sa routine', 'Make this sentence negative: I drink coffee.', ['I do not drink coffee', "I don't drink coffee"], '« Do not » et « don’t » se placent devant le verbe.'),
    ],
  },
  A2: {
    multipleChoice: [
      choice('Comprendre un changement', 'What changed about the trip?', ['The day', 'The time', 'The destination'], 'The time', 'Le départ est repoussé de neuf à dix heures.', read('Saturday trip to York: we are leaving at ten, not nine.')),
      choice('Demander un service', 'Choose a polite request for the bill.', ['I paid the bill.', 'Could you bring the bill, please?', 'Where is your bill?'], 'Could you bring the bill, please?', '« Could you » introduit une demande polie.'),
      choice('Écouter un projet', 'What will Leah do first on Friday?', ['Meet Sam', 'Buy a ticket', 'Take the bus'], 'Meet Sam', 'Leah rencontre Sam avant de prendre le bus.', listen('I’ll meet Sam at the library on Friday. After that, we’ll take the bus to town.')),
    ],
    writing: [
      writing('Faire une offre', 'Use “would like” to ask someone if they want some tea.', ['Would you like some tea', 'Would you like some tea please'], '« Would you like…? » sert à proposer quelque chose avec politesse.'),
      writing('Annoncer un projet', 'Use “going to”: I / meet Sam / on Friday.', ['I am going to meet Sam on Friday', "I'm going to meet Sam on Friday"], '« On » introduit un jour de la semaine.'),
    ],
    checkpoint: [
      choice('Lire des informations pratiques', 'Which option gets you there earlier?', ['The bus', 'The train', 'Both arrive at noon'], 'The train', 'Le train arrive à dix heures. Le bus arrive à onze heures et demie.', read('Train arrives 10:00. Bus arrives 11:30.')),
      choice('Écouter une demande', 'What kind of room does the guest want?', ['A room for one', 'A room for two', 'A room with a kitchen'], 'A room for two', 'Le client demande « a room for two ».', listen('Good afternoon. I’d like a room for two for one night, please.')),
      choice('Répondre à une invitation', 'Which reply accepts and asks for a time?', ['Yes, I’d love to. What time should we meet?', 'I can’t come because I’m working.', 'What did you do yesterday?'], 'Yes, I’d love to. What time should we meet?', 'La réponse accepte l’idée, puis précise un détail pratique.'),
      choice('Suivre des préparatifs', 'Why will Ellis go to the shop?', ['To buy milk', 'To meet a friend', 'To send a letter'], 'To buy milk', 'Ellis rattache son projet au lait qui manque.', read('There isn’t any milk at home, so I’m going to the shop before lunch.')),
      writing('Demander poliment', 'Use “could” to ask someone to lend you a pen.', ['Could you lend me a pen', 'Could you lend me a pen please', 'Could you please lend me a pen', 'Please could you lend me a pen'], '« Could you » est suivi de la base « lend ».'),
      writing('Parler d’un projet', 'Use “going to”: we / cook dinner / tonight.', ['We are going to cook dinner tonight', "We're going to cook dinner tonight"], 'Avec « we », on utilise « are going to ».'),
    ],
  },
  B1: {
    multipleChoice: [
      choice('Suivre une chronologie', 'What happened first?', ['They ate lunch.', 'They missed the bus.', 'They walked to the gallery.'], 'They missed the bus.', 'Le bus manqué est le premier événement du récit.', read('We missed the bus, so we walked to the gallery. We got there just before lunch.')),
      choice('Distinguer un avis', 'Which reply expresses an opinion and gives a reason?', ['In my opinion, it worked because everyone had time to speak.', 'The meeting started at ten.', 'I will call the team tomorrow.'], 'In my opinion, it worked because everyone had time to speak.', 'L’avis est suivi d’une justification.'),
      choice('Écouter une réaction', 'What surprised Robin?', ['The price was higher than expected.', 'The walk was easier than expected.', 'The guide cancelled.'], 'The walk was easier than expected.', 'Robin s’attendait à une montée difficile.', listen('I thought the hill would be difficult, but I reached the top easily. I was pleasantly surprised.')),
    ],
    writing: [
      writing('Raconter un fait passé', 'Write using the simple past: yesterday / she / buy / a new bike.', ['Yesterday she bought a new bike', 'She bought a new bike yesterday'], '« Bought » situe l’achat dans le passé.'),
      writing('Justifier un avis', 'Join with “because”: I prefer cycling. It is cheaper.', ['I prefer cycling because it is cheaper', "I prefer cycling because it's cheaper", "Because it's cheaper I prefer cycling", 'Because it is cheaper I prefer cycling'], '« Because » relie la préférence à sa raison.'),
    ],
    checkpoint: [
      choice('Comprendre un imprévu', 'How did Jordan get home?', ['By bus', 'On foot', 'By taxi'], 'On foot', 'Jordan a continué à pied après l’annulation du bus.', read('The last bus was cancelled. A taxi was too expensive, so I decided to walk home.')),
      choice('Écouter les étapes d’un récit', 'When did Morgan realise the bag was missing?', ['At home', 'On the train', 'At the station'], 'On the train', 'Morgan s’en est rendu compte après être monté dans le train.', listen('I bought my ticket at the station and got on the train. Then I realised I’d left my bag at home.')),
      choice('Dégager une réaction et sa cause', 'Why did the writer feel relieved?', ['The suitcase was found.', 'The trip was cancelled.', 'The hotel changed the booking.'], 'The suitcase was found.', 'L’appel confirme que la valise a été retrouvée.', read('At first I was worried because my suitcase was missing. The airline called that evening to say they had found it. What a relief!')),
      choice('Illustrer une opinion', 'Which statement gives an example of saving time?', ['I spend less time commuting when I work from home.', 'I prefer working from home.', 'Some people enjoy the office.'], 'I spend less time commuting when I work from home.', 'La diminution du temps de trajet illustre l’idée générale.'),
      writing('Écrire un événement au passé', 'Write using the simple past: last night / I / forget / my password.', ['Last night I forgot my password', 'I forgot my password last night'], '« Forgot » est le prétérit de « forget ».'),
      writing('Relier un avis à sa raison', 'Join with “because”: I disagree. The plan is too expensive.', ['I disagree because the plan is too expensive', 'Because the plan is too expensive I disagree'], '« Because » relie l’avis à sa justification.'),
    ],
  },
  B2: {
    multipleChoice: [
      choice('Identifier un compromis', 'Which part of the order would arrive on Friday?', ['All of it', 'Half of it', 'None of it'], 'Half of it', 'La proposition fractionne la livraison en deux parties.', read('We can send half the order by Friday, provided that you can take the rest on Tuesday.')),
      choice('Interpréter une concession', 'Which sentence recognises an objection before defending the plan?', ['I understand the cost concern, but the savings will offset it.', 'The cost is high and the budget is fixed.', 'I would like to know when we can start.'], 'I understand the cost concern, but the savings will offset it.', 'Les économies attendues servent de réponse à l’objection sur le coût.'),
      choice('Écouter une comparaison', 'What advantage does the speaker give for remote training?', ['Lower travel costs', 'More direct feedback', 'A shorter course'], 'Lower travel costs', 'L’absence de déplacements est avancée en faveur de la formation à distance.', listen('Meeting in person gives us more direct feedback. Online sessions, on the other hand, would save us the cost of travel.')),
    ],
    writing: [
      writing('Formuler une condition', 'Use “provided that”: We can proceed. You send the figures by noon.', ['We can proceed provided that you send the figures by noon', 'Provided that you send the figures by noon we can proceed'], 'La condition précise ce qui doit se produire avant de poursuivre.'),
      writing('Faire une concession explicite', 'Use “despite”: The cost is high. The proposal is worth considering. Start with “Despite the high cost”.', ['Despite the high cost the proposal is worth considering', 'Despite the high cost this proposal is worth considering'], 'Après « despite » on peut employer un groupe nominal.'),
    ],
    checkpoint: [
      choice('Comparer des avantages', 'Which trade-off does option B involve?', ['It is faster but has a higher upfront cost.', 'It is cheaper but much slower.', 'It is slower and costs the same.'], 'It is faster but has a higher upfront cost.', 'Les deux critères sont le délai et la dépense initiale.', read('A costs less initially and takes six weeks. B can be delivered in three weeks but needs a larger initial payment.')),
      choice('Écouter la réserve principale', 'What concern would make the speaker reject the plan?', ['The lack of trained staff', 'The delivery date', 'The size of the room'], 'The lack of trained staff', 'Le délai convient. La disponibilité du personnel compétent conditionne l’accord.', listen('We can work with that delivery date. What worries me is whether anyone will be trained to use the equipment when it arrives.')),
      choice('Répondre à une objection', 'Which response directly addresses the concern about staff availability?', ['We can train two people before the installation.', 'I think the equipment looks good.', 'The room is available on Monday.'], 'We can train two people before the installation.', 'La formation anticipée répond au risque lié au personnel.'),
      choice('Comprendre un argument dans son contexte', 'What evidence supports a trial?', ['Interest increased in a small pilot.', 'All locations already use the system.', 'Staff unanimously rejected the idea.'], 'Interest increased in a small pilot.', 'Le pilote apporte un élément qui soutient un nouvel essai.', read('Only one site tested the system, but customer interest there doubled. I suggest a trial at two other sites before we commit.')),
      writing('Poser une condition', 'Join with “provided that”: I’ll approve the budget. You explain the increase.', ["I'll approve the budget provided that you explain the increase", 'I will approve the budget provided that you explain the increase', "Provided that you explain the increase I'll approve the budget", 'Provided that you explain the increase I will approve the budget'], '« Provided that » introduit une condition à l’accord.'),
      writing('Construire un contraste', 'Use “whereas”: A is cheaper. B is faster.', ['A is cheaper whereas B is faster', 'B is faster whereas A is cheaper', 'Whereas A is cheaper B is faster', 'Whereas B is faster A is cheaper'], '« Whereas » met en regard deux éléments de la comparaison.'),
    ],
  },
  C1: {
    multipleChoice: [
      choice('Distinguer hypothèse et constat', 'Which conclusion is supported?', ['The result is promising but does not prove a long-term effect.', 'The intervention solves the problem permanently.', 'The effect is the same in all regions.'], 'The result is promising but does not prove a long-term effect.', 'L’étude porte uniquement sur les premières semaines et une seule région.', read('In one region, early attendance rose during the first three weeks. Longer-term data are not yet available.')),
      choice('Adapter le registre', 'Which opening raises a reservation diplomatically?', ['I take your point, but I have one concern.', 'You are entirely mistaken.', 'There is no possible justification.'], 'I take your point, but I have one concern.', 'La formulation reconnaît le point de vue de l’autre avant d’introduire une réserve.'),
      choice('Écouter une implication', 'What does the speaker want before making a wider commitment?', ['An independent review', 'A longer contract', 'A larger communications budget'], 'An independent review', 'Le financement est présenté comme envisageable après examen par un tiers.', listen('I’m not ruling out further funding. I would, however, want someone outside the project to review the findings before we commit.')),
    ],
    writing: [
      writing('Nuancer l’interprétation', 'Complete with one word meaning “caused”: The increase may have ___ from seasonal demand.', ['resulted', 'arisen', 'stemmed', 'come'], '« Result from », « arise from » et « stem from » expriment une cause possible.'),
      writing('Formuler une réserve', 'Use “casts doubt on”: The new evidence makes me doubt the conclusion.', ['The new evidence casts doubt on the conclusion'], 'Cette formule exprime un doute sur la solidité de la conclusion.'),
    ],
    checkpoint: [
      choice('Interpréter deux sources', 'What should the panel conclude from the two reports?', ['Usage increased, but the cause is uncertain.', 'The redesign alone caused the increase.', 'Usage was unchanged.'], 'Usage increased, but the cause is uncertain.', 'Une hausse est observée alors que deux changements concomitants peuvent l’expliquer.', read('Report A: usage rose by 12% after the redesign. Report B: the same period coincided with extended opening hours.')),
      choice('Écouter un avis implicite', 'What is the speaker really proposing?', ['A limited trial under stated conditions', 'Immediate full implementation', 'Abandoning the proposal'], 'A limited trial under stated conditions', 'Le soutien est lié à une durée limitée et à la mesure des effets.', listen('I can endorse the idea in principle. In practice, I would start with three sites and agree in advance how we’ll measure the outcome.')),
      choice('Hiérarchiser les risques', 'Which risk requires action before launch?', ['The missing consent process', 'A possible decline in survey participation', 'An outdated visual style'], 'The missing consent process', 'Le texte présente le consentement comme un préalable, puis signale un risque à suivre.', read('Launch depends on a working consent process. Falling survey participation would be worth monitoring after launch.')),
      choice('Adopter un ton proportionné', 'Which recommendation reflects limited evidence?', ['Start with a small pilot and review the results before expanding.', 'The evidence makes a full rollout inevitable.', 'Uncertainty makes any test pointless.'], 'Start with a small pilot and review the results before expanding.', 'La recommandation reconnaît l’incertitude et précise une action réversible.'),
      writing('Nuancer une recommandation', 'Complete with one expression: ___, we recommend option B. (Signal that you have considered both sides.)', ['On balance', 'All things considered', 'Taking everything into account', 'Overall'], 'L’expression annonce un jugement après examen des éléments.'),
      writing('Distinguer résultat et certitude', 'Use “remains uncertain”: We don’t yet know whether the benefits will last.', ['Whether the benefits will last remains uncertain', 'It remains uncertain whether the benefits will last'], '« Remains uncertain » marque la limite de la conclusion.'),
    ],
  },
}

const titles: Record<AssessmentKind, string> = {
  multipleChoice: 'Comprendre en contexte', writing: 'Écrit guidé', checkpoint: 'Questions du bilan',
}

function assessmentsFor(level: Level): Record<AssessmentKind, Assessment> {
  const create = (kind: AssessmentKind): Assessment => ({
    id: `${level}-${kind}`, kind, level, title: titles[kind], questions: content[level][kind],
  })
  return { multipleChoice: create('multipleChoice'), writing: create('writing'), checkpoint: create('checkpoint') }
}

export const levelAssessments = {
  A1: assessmentsFor('A1'), A2: assessmentsFor('A2'), B1: assessmentsFor('B1'),
  B2: assessmentsFor('B2'), C1: assessmentsFor('C1'),
}
