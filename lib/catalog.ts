export const levels = ['A1', 'A2', 'B1', 'B2', 'C1'] as const
export type Level = (typeof levels)[number]

export const levelLabels: Record<Level, string> = {
  A1: 'Débutant', A2: 'Élémentaire', B1: 'Intermédiaire', B2: 'Intermédiaire avancé', C1: 'Avancé',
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
    followUps: string[]
  }
}

export const free: Activity = {
  id: 'free', title: 'Conversation libre', kind: 'free',
  detail: 'Choisis un sujet et commence à parler.', objective: 'Tenir une conversation en anglais.',
  opening: 'Hi! What would you like to talk about today?',
  phrases: ['Could you say that again?', 'Let me think for a second.', 'How do you say… in English?'],
}

const everydayScenarios: Activity[] = [
  {
    id: 'restaurant', title: 'Au restaurant', kind: 'scenario', domain: 'Vie quotidienne',
    detail: 'Passe une commande, pose une question sur le menu et demande l’addition.',
    objective: 'Commander un plat et demander l’addition.',
    opening: 'Good evening. Are you ready to order?',
    phrases: ['I’d like the salmon, please.', 'Still or sparkling water?', 'Could we have the bill, please?'],
  },
  {
    id: 'travel', title: 'À l’hôtel', kind: 'scenario', domain: 'Déplacements',
    detail: 'Confirmer une réservation, demander une chambre calme et vérifier les horaires.',
    objective: 'Confirmer une réservation, préciser tes préférences et demander l’heure du départ.',
    opening: 'Welcome. Do you have a reservation with us?',
    phrases: ['I have a reservation under…', 'Would it be possible to have a quiet room?', 'What time is check-out?'],
  },
]

const teamUpdate = {
  id: 'interview' as const, title: 'Point d’équipe', kind: 'scenario', domain: 'Travail',
  detail: 'Résumer l’avancement d’un dossier et proposer une date de livraison réaliste.',
  objective: 'Résumer ton avancement, signaler un obstacle et convenir d’une date.',
  opening: 'How is the project going? Could you give us a quick update?',
  phrases: ['We’re on track to wrap this up by Thursday.', 'The main blocker is…', 'Could we move the deadline?'],
  roleplay: {
    coach: 'Play a teammate leading a project check-in. Ask about progress, offer help with the blocker, then agree on a realistic deadline.',
    steps: ['Résumer l’avancement', 'Expliquer ce qui bloque', 'Proposer une date'],
    phraseCaptions: ['Dire que le délai est tenable', 'Expliquer ce qui bloque', 'Négocier le délai'],
    followUps: ['What is the main thing you need help with?', 'What delivery date would you suggest?'],
  },
} satisfies Activity

export const scenarios = [...everydayScenarios, teamUpdate]

export const professionalScenarios = [
  teamUpdate,
  {
    id: 'job-interview' as const, title: 'Entretien d’embauche', kind: 'scenario', domain: 'Travail',
    detail: 'Présente ton parcours, illustre une compétence par un exemple et pose une question sur le poste.',
    objective: 'Présenter ton expérience et expliquer ta contribution à un projet.',
    opening: 'Thanks for coming in. Could you tell me a little about your professional background?',
    phrases: ['In my last role, I was responsible for…', 'One example that comes to mind is…', 'What would success look like in this role?'],
    roleplay: {
      coach: 'Play a friendly hiring manager. Ask for a short introduction, then for a work example with a specific action and result. Invite a question about the role. Let the learner use an invented background.',
      steps: ['Présenter ton parcours', 'Décrire une action et son résultat', 'Poser une question sur le poste'],
      phraseCaptions: ['Décrire tes responsabilités', 'Introduire un exemple', 'Clarifier les attentes du poste'],
      followUps: ['Could you give me a specific example of a project you worked on?', 'What was the result of your work?', 'What would you like to know about the role?'],
    },
  },
  {
    id: 'client-call' as const, title: 'Appel client', kind: 'scenario', domain: 'Travail',
    detail: 'Clarifie une demande, reformule le besoin et confirme la prochaine étape.',
    objective: 'Comprendre le besoin du client et convenir d’un suivi précis.',
    opening: 'Hi, thanks for taking my call. We need to make a few changes to our order. Can you help?',
    phrases: ['Could you walk me through what needs to change?', 'Just to make sure I understood, you’d like…', 'I’ll send you an update by tomorrow afternoon.'],
    roleplay: {
      coach: 'Play a client who needs to change an existing order before Friday. Share the details as the learner asks for them, confirm or clarify their summary, and agree on a specific follow-up.',
      steps: ['Poser une question de clarification', 'Reformuler la demande', 'Confirmer la prochaine étape'],
      phraseCaptions: ['Demander des précisions', 'Vérifier ta compréhension', 'Confirmer une échéance'],
      followUps: ['We need ten more units, and we still need the order by Friday. Is that possible?', 'Could you repeat the details so I know we’re on the same page?', 'When should I expect an update?'],
    },
  },
] satisfies Activity[]

export const lessons: Activity[] = [
  {
    id: 'introductions', title: 'Se présenter', kind: 'lesson', domain: 'Premiers échanges',
    detail: 'Présente-toi, puis apprends à relancer la conversation.',
    objective: 'Dire d’où tu viens et poser une question pour faire connaissance.',
    opening: 'Let’s introduce ourselves. You can start with “I’m…”',
    phrases: ['I’m Sam, and I’m from London.', 'I work as a designer.', 'What do you do?'],
    prompts: ['Introduce yourself in two sentences.', 'Ask me a question to get to know me.'],
    pronunciation: 'I work as a designer, and I live near the city centre.',
  },
  {
    id: 'questions', title: 'Demander poliment avec « Would »', kind: 'lesson', domain: 'Conversation',
    detail: 'Remplace les demandes directes par des formulations polies.',
    objective: 'Remplacer l’impératif direct par des tournures polies.',
    opening: 'How would you politely ask for a glass of tap water?',
    phrases: ['I’d like…', 'Could I have…?', 'Would you mind…?'],
    prompts: ['Ask politely for a glass of tap water.', 'Ask politely if you can move to another table.'],
    pronunciation: 'I’d like the salmon, please.',
  },
  {
    id: 'past', title: 'Raconter au passé', kind: 'lesson', domain: 'Grammaire en contexte',
    detail: 'Raconte ce qui s’est passé et dans quel ordre.',
    objective: 'Raconter une expérience avec des verbes au passé et deux repères de temps.',
    opening: 'Let’s talk about something you did recently. Start with “Yesterday, I…”',
    phrases: ['Yesterday, I went for a walk.', 'After that, we made dinner.', 'It was a great day.'],
    prompts: ['Tell me what you did yesterday.', 'Add what happened next and how you felt.'],
    pronunciation: 'Last weekend, we went for a walk and made dinner together.',
  },
]

export const activities: Activity[] = [free, ...everydayScenarios, ...professionalScenarios, ...lessons]
