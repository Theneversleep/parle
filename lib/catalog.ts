export const levels = ['A1', 'A2', 'B1', 'B2', 'C1'] as const
export type Level = (typeof levels)[number]

export const levelLabels: Record<Level, string> = {
  A1: 'Débutant', A2: 'Élémentaire', B1: 'Intermédiaire', B2: 'Intermédiaire avancé', C1: 'Avancé',
}

export const levelGoals: Record<Level, { title: string; detail: string }> = {
  A1: { title: 'Faire tes premiers échanges', detail: 'Présente-toi, parle de ta routine et réponds à des questions simples.' },
  A2: { title: 'Te débrouiller au quotidien', detail: 'Formule une demande, parle de tes projets et précise ce dont tu as besoin.' },
  B1: { title: 'Tenir une conversation', detail: 'Raconte une expérience, donne ton avis et appuie-le par un exemple.' },
  B2: { title: 'Défendre tes idées', detail: 'Compare des options, réponds à une objection et trouve un compromis.' },
  C1: { title: 'T’exprimer avec nuance', detail: 'Exprime des réserves avec tact et formule des recommandations précises.' },
}

export const questions = [
  'What’s your name, and where are you from?',
  'What do you usually do on a weekday?',
  'Tell me something you did last weekend and how you felt about it.',
  'Do you think learning online is as effective as learning in person? Explain why.',
] as const

export type Activity = {
  id: string
  title: string
  kind: 'free' | 'scenario' | 'lesson'
  detail: string
  objective: string
  opening: string
  phrases: string[]
  prompts?: [string, string]
  pronunciation?: string
  domain?: string
  roleplay?: {
    coach: string
    steps: string[]
    phraseCaptions: string[]
  }
}

export type Lesson = Activity & {
  kind: 'lesson'
  level: Level
  prompts: [string, string]
  pronunciation: string
}

export type Scenario = Activity & {
  kind: 'scenario'
  levels: readonly Level[]
}

export const free: Activity = {
  id: 'free', title: 'Conversation libre', kind: 'free',
  detail: 'Discute en anglais à ton rythme. Si tu bloques, le coach t’aide en français à trouver les mots.',
  objective: 'Gagner en fluidité en racontant, en réagissant et en reformulant tes idées.',
  opening: 'Hi, I’m Parlé. What has been on your mind today? Take your time.',
  phrases: ['Could you say that again?', 'Let me think for a second.', 'How do you say… in English?'],
}

export const scenarios = [
  {
    id: 'restaurant' as const, title: 'Au restaurant', kind: 'scenario', domain: 'Vie quotidienne', levels: ['A1', 'A2', 'B1'],
    detail: 'Passe une commande, pose une question sur le menu et demande l’addition.',
    objective: 'Commander un plat et demander l’addition.',
    opening: 'Good evening. Are you ready to order?',
    phrases: ['I’d like the salmon, please.', 'Still or sparkling water?', 'Could we have the bill, please?'],
  },
  {
    id: 'travel' as const, title: 'À l’hôtel', kind: 'scenario', domain: 'Déplacements', levels: ['A2', 'B1'],
    detail: 'Confirmer une réservation, demander une chambre calme et vérifier les horaires.',
    objective: 'Confirmer une réservation, préciser tes préférences et demander l’heure du départ.',
    opening: 'Welcome. Do you have a reservation with us?',
    phrases: ['I have a reservation under…', 'Would it be possible to have a quiet room?', 'What time is check-out?'],
  },
  {
    id: 'booking-dispute' as const, title: 'Un problème de réservation', kind: 'scenario', domain: 'Déplacements', levels: ['B2', 'C1'],
    detail: 'Explique l’écart entre ta réservation et la prestation, puis négocie une solution.',
    objective: 'Présenter des faits précis, faire une demande et évaluer une proposition.',
    opening: 'I understand there is a problem with your room. Could you tell me what happened?',
    phrases: ['The confirmation states that breakfast is included.', 'I understand the situation, but…', 'Would a partial refund be an option?'],
    roleplay: {
      coach: 'Play a hotel manager. The traveller was charged for an advertised included breakfast. Ask what their confirmation says and offer one realistic remedy. Invite a counterproposal if it does not meet their needs.',
      steps: ['Décrire le problème avec précision', 'Demander une solution concrète', 'Proposer un compromis'],
      phraseCaptions: ['Citer une confirmation', 'Exprimer une réserve', 'Négocier un remboursement'],
    },
  },
] satisfies Scenario[]

const teamUpdate = {
  id: 'interview' as const, title: 'Point d’équipe', kind: 'scenario', domain: 'Travail', levels: ['A2', 'B1', 'B2'],
  detail: 'Résumer l’avancement d’un dossier et proposer une date de livraison réaliste.',
  objective: 'Résumer ton avancement, signaler un obstacle et convenir d’une date.',
  opening: 'How is the project going? Could you give us a quick update?',
  phrases: ['We’re on track to wrap this up by Thursday.', 'The main blocker is…', 'Could we move the deadline?'],
  roleplay: {
    coach: 'Play a teammate leading a project check-in. Ask about progress, offer help with the blocker, then agree on a realistic deadline.',
    steps: ['Résumer l’avancement', 'Expliquer ce qui bloque', 'Proposer une date'],
    phraseCaptions: ['Dire que le délai est tenable', 'Expliquer ce qui bloque', 'Négocier le délai'],
  },
} satisfies Scenario

export const professionalScenarios = [
  {
    id: 'first-day' as const, title: 'Premier jour au travail', kind: 'scenario', domain: 'Travail', levels: ['A1', 'A2'],
    detail: 'Présente-toi à un collègue et demande où se déroule la première réunion.',
    objective: 'Dire ton nom et ton rôle, puis poser une question pratique.',
    opening: 'Hi, welcome to the team. I’m Alex. What’s your name?',
    phrases: ['Hi, I’m new here.', 'I work in…', 'Where is the meeting room?'],
    roleplay: {
      coach: 'Play a welcoming colleague. Use short phrases and ask one question at a time about the learner’s name and role. Let them ask where the first meeting is.',
      steps: ['Saluer un collègue', 'Dire ton rôle', 'Demander où a lieu la réunion'],
      phraseCaptions: ['Dire que tu viens d’arriver', 'Présenter ton service', 'Demander un lieu'],
    },
  },
  teamUpdate,
  {
    id: 'job-interview' as const, title: 'Entretien d’embauche', kind: 'scenario', domain: 'Travail', levels: ['B1', 'B2', 'C1'],
    detail: 'Présente ton parcours, illustre une compétence par un exemple et pose une question sur le poste.',
    objective: 'Présenter ton expérience et expliquer ta contribution à un projet.',
    opening: 'Thanks for coming in. Could you tell me a little about your professional background?',
    phrases: ['In my last role, I was responsible for…', 'One example that comes to mind is…', 'What would success look like in this role?'],
    roleplay: {
      coach: 'Play a friendly hiring manager. Ask for a short introduction, then for a work example with a specific action and result. Invite a question about the role. Let the learner use an invented background.',
      steps: ['Présenter ton parcours', 'Décrire une action et son résultat', 'Poser une question sur le poste'],
      phraseCaptions: ['Décrire tes responsabilités', 'Introduire un exemple', 'Clarifier les attentes du poste'],
    },
  },
  {
    id: 'client-call' as const, title: 'Appel client', kind: 'scenario', domain: 'Travail', levels: ['A2', 'B1', 'B2'],
    detail: 'Clarifie une demande, reformule le besoin et confirme la prochaine étape.',
    objective: 'Comprendre le besoin du client et convenir d’un suivi précis.',
    opening: 'Hi, thanks for taking my call. We need to make a few changes to our order. Can you help?',
    phrases: ['Could you walk me through what needs to change?', 'Just to make sure I understood, you’d like…', 'I’ll send you an update by tomorrow afternoon.'],
    roleplay: {
      coach: 'Play a client who needs to change an existing order before Friday. Share the details as the learner asks for them, confirm or clarify their summary, and agree on a specific follow-up.',
      steps: ['Poser une question de clarification', 'Reformuler la demande', 'Confirmer la prochaine étape'],
      phraseCaptions: ['Demander des précisions', 'Vérifier ta compréhension', 'Confirmer une échéance'],
    },
  },
  {
    id: 'contract-negotiation' as const, title: 'Négocier une proposition', kind: 'scenario', domain: 'Travail', levels: ['B2', 'C1'],
    detail: 'Réponds aux réserves d’un partenaire et conclus sur les conditions d’un accord.',
    objective: 'Argumenter avec tact, proposer une concession conditionnelle et récapituler.',
    opening: 'The proposal is promising, but we’d need a shorter timeline. What flexibility do you have?',
    phrases: ['I see where you’re coming from.', 'We could agree to that, provided that…', 'Shall we recap what we’ve agreed?'],
    roleplay: {
      coach: 'Play a business partner. Ask for a faster delivery, listen to conditions and negotiate a concrete trade-off. Ask the learner to summarise the agreement.',
      steps: ['Préciser les contraintes', 'Offrir une concession conditionnelle', 'Récapituler l’accord'],
      phraseCaptions: ['Reconnaître le point de vue', 'Poser une condition', 'Confirmer l’accord'],
    },
  },
] satisfies Scenario[]

export const lessons: Lesson[] = [
  {
    id: 'introductions', title: 'Se présenter', kind: 'lesson', level: 'A1', domain: 'Premiers échanges',
    detail: 'Donne quelques informations simples sur toi et échange une question pour faire connaissance.',
    objective: 'Donner un prénom et une information sur soi, puis poser une question simple.',
    opening: 'Let’s introduce ourselves. You can start with “I’m…”',
    phrases: ['I’m Sam, and I’m from London.', 'I work as a designer.', 'What do you do?'],
    prompts: ['Introduce yourself in two sentences.', 'Ask me a question to get to know me.'],
    pronunciation: 'I work as a designer, and I live near the city centre.',
  },
  {
    id: 'daily-routine', title: 'Décrire ta journée', kind: 'lesson', level: 'A1', domain: 'Présent simple',
    detail: 'Décris ton matin en quelques phrases courtes et indique l’heure d’une activité.',
    objective: 'Donner deux informations compréhensibles sur son quotidien et réagir à une question simple.',
    opening: 'What time do you get up on weekdays?',
    phrases: ['I get up at seven.', 'I go to work at nine.', 'What time do you have lunch?'],
    prompts: ['Tell me when you get up and what you do next.', 'Ask me what I do in the evening.'],
    pronunciation: 'I get up at seven and have breakfast at home.',
  },
  {
    id: 'questions', title: 'Faire une demande au café', kind: 'lesson', level: 'A2', domain: 'Échange du quotidien',
    detail: 'Demande quelque chose au serveur, puis accepte ou refuse une solution avec une raison simple.',
    objective: 'Faire une demande dans un échange courant et répondre à une proposition.',
    opening: 'Hello! What can I get you?',
    phrases: ['I’d like…', 'Could I have…?', 'Would you mind…?'],
    prompts: ['Ask for a drink in your own words. Play a server and offer an alternative.', 'Say whether the alternative works for you and give a simple reason.'],
    pronunciation: 'I’d like the salmon, please.',
  },
  {
    id: 'making-plans', title: 'Parler de tes projets', kind: 'lesson', level: 'A2', domain: 'Futur proche',
    detail: 'Décris un projet en quelques phrases, puis propose un lieu et un horaire.',
    objective: 'Enchaîner quelques phrases sur un projet et convenir d’un rendez-vous.',
    opening: 'What are you going to do this weekend?',
    phrases: ['I’m going to visit a friend.', 'Are you free on Saturday?', 'How about meeting at ten?'],
    prompts: ['Tell me what you are going to do this weekend.', 'Suggest a time and a place to meet.'],
    pronunciation: 'I’m going to meet a friend at ten on Saturday.',
  },
  {
    id: 'past', title: 'Raconter au passé', kind: 'lesson', level: 'B1', domain: 'Grammaire en contexte',
    detail: 'Raconte un imprévu dans l’ordre et explique ta réaction.',
    objective: 'Relater une expérience familière de façon suivie et exprimer sa réaction.',
    opening: 'Let’s talk about something you did recently. Start with “Yesterday, I…”',
    phrases: ['Yesterday, I went for a walk.', 'After that, we made dinner.', 'It was a great day.'],
    prompts: ['Describe what you expected and the unexpected thing that happened.', 'Explain what you did next and why you reacted as you did.'],
    pronunciation: 'Last weekend, we went for a walk and made dinner together.',
  },
  {
    id: 'giving-opinions', title: 'Donner ton avis', kind: 'lesson', level: 'B1', domain: 'Argumentation',
    detail: 'Exprime une préférence, explique ta raison et donne un exemple concret.',
    objective: 'Défendre une préférence avec une raison et un exemple.',
    opening: 'Do you prefer working from home or working in an office?',
    phrases: ['In my opinion, it depends on the task.', 'The main reason is that…', 'For example, when I…'],
    prompts: ['Tell me which option you prefer and why.', 'Give an example from your own experience.'],
    pronunciation: 'I prefer working from home because I can focus better.',
  },
  {
    id: 'defending-a-proposal', title: 'Défendre une proposition', kind: 'lesson', level: 'B2', domain: 'Argumentation',
    detail: 'Compare deux idées pour ton équipe, illustre ta préférence et réponds à une objection.',
    objective: 'Développer une argumentation claire avec un exemple et répondre à une réserve.',
    opening: 'If our team could fund only one improvement this month, what would you recommend?',
    phrases: ['The main advantage would be…', 'I can see the concern about cost.', 'Even so, the long-term benefits outweigh the cost.'],
    prompts: ['Compare two improvements. State which you favour and give a relevant example.', 'Respond to a specific concern about cost or timing and clarify the trade-off.'],
    pronunciation: 'Even so, the long-term benefits outweigh the cost.',
  },
  {
    id: 'finding-a-compromise', title: 'Trouver un compromis', kind: 'lesson', level: 'B2', domain: 'Négociation',
    detail: 'Compare deux options, propose un compromis et vérifie que chacun comprend l’accord.',
    objective: 'Proposer un compromis conditionnel et en confirmer les détails.',
    opening: 'We need this by Friday, but I understand your team is busy. What could work for both of us?',
    phrases: ['We could deliver part of it on Friday.', 'That could work, provided that…', 'Let me check that we agree on the dates.'],
    prompts: ['Explain your constraint and suggest a compromise.', 'Confirm the dates and what each person will do.'],
    pronunciation: 'That could work, provided that we agree on the dates today.',
  },
  {
    id: 'nuanced-disagreement', title: 'Nuancer un désaccord', kind: 'lesson', level: 'C1', domain: 'Registre et nuance',
    detail: 'Reconnais un argument, nuance ton désaccord et propose un autre point de vue.',
    objective: 'Développer un désaccord nuancé en tenant compte du raisonnement de l’autre.',
    opening: 'I think we should make the change immediately. Do you see things the same way?',
    phrases: ['I take your point about the timing.', 'My main reservation is that…', 'A more cautious approach might be to…'],
    prompts: ['Acknowledge the argument and explain your reservation with a concrete reason.', 'Respond to a counterargument, then explain the conditions that would make an alternative preferable.'],
    pronunciation: 'I take your point, but a more cautious approach might be preferable.',
  },
  {
    id: 'synthesising-options', title: 'Synthétiser et recommander', kind: 'lesson', level: 'C1', domain: 'Synthèse',
    detail: 'Résume deux options, distingue un fait d’une hypothèse et formule une recommandation nuancée.',
    objective: 'Structurer une synthèse de plusieurs éléments et formuler une conclusion adaptée aux incertitudes.',
    opening: 'One option is cheaper, the other is faster, and our budget may change next month. How would you summarise the choice?',
    phrases: ['The evidence suggests that…', 'What remains uncertain is…', 'On balance, I would recommend…'],
    prompts: ['Summarise the trade-off and identify the uncertainty.', 'Recommend an option and say what could change your mind.'],
    pronunciation: 'On balance, I would recommend waiting until the budget is confirmed.',
  },
]

export function lessonsForLevel(level: Level) {
  return lessons.filter(lesson => lesson.level === level)
}

export function scenariosForLevel<T extends Scenario>(catalog: readonly T[], level: Level) {
  return catalog.filter(scenario => scenario.levels.includes(level))
}

export const activities: Activity[] = [free, ...scenarios, ...professionalScenarios, ...lessons]
