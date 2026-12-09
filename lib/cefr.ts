import type { Level } from './catalog.ts'

const companion = 'https://rm.coe.int/cadre-europeen-de-reference-pour-les-langues-apprendre-enseigner-evalu/1680a526ab.pdf'
export const cefrSelfAssessment = 'https://www.coe.int/fr/web/common-european-framework-reference-languages/table-2-cefr-3.3-common-reference-levels-self-assessment-grid'

type Descriptor = { summary: string; scale: string; url: string }
const descriptor = (scale: string, page: number, summary: string): Descriptor => ({ scale, url: `${companion}#page=${page}`, summary })
const oral = (page: number, summary: string) => descriptor(page === 67 ? 'Monologue suivi : argumenter' : 'Production orale et description de l’expérience', page, summary)
const written = (page: number, summary: string) => descriptor(page === 72 ? 'Rapports et essais' : 'Production écrite générale', page, summary)

export const cefrLevels = {
  A1: {
    oral: oral(65, 'Me présenter et donner quelques renseignements sur mon quotidien avec des phrases simples.'),
    written: written(70, 'Écrire quelques phrases courtes pour donner des informations sur moi ou mon entourage.'),
    notions: ['Identité, lieu de vie et goûts', 'Verbe be et présent simple', 'Questions courtes et heures'],
  },
  A2: {
    oral: oral(65, 'Décrire une routine, un projet ou une préférence en enchaînant quelques phrases simples.'),
    written: written(69, 'Relier des phrases simples pour informer ou inviter et expliquer une raison.'),
    notions: ['Invitations, demandes et projets', 'Connecteurs simples : and, but, because', 'Informations pratiques : heure, lieu et quantité'],
  },
  B1: {
    oral: oral(65, 'Raconter une expérience familière dans un ordre clair et expliquer ma réaction.'),
    written: written(69, 'Relier des idées dans un texte suivi sur un sujet familier, avec une raison ou un exemple.'),
    notions: ['Chronologie et temps du récit', 'Expériences, réactions et sentiments', 'Avis, raisons et exemples'],
  },
  B2: {
    oral: oral(67, 'Défendre un point de vue en organisant mes arguments et en comparant plusieurs options.'),
    written: written(72, 'Rédiger un texte argumenté qui pèse les avantages et les limites de plusieurs options.'),
    notions: ['Arguments, exemples et contre-arguments', 'Comparaison, concession et conséquences', 'Adaptation du registre au destinataire'],
  },
  C1: {
    oral: oral(64, 'Présenter une question complexe, intégrer des points secondaires et conclure avec nuance.'),
    written: written(69, 'Rédiger un texte structuré sur une question complexe et adapter son registre au lecteur.'),
    notions: ['Organisation d’un raisonnement complexe', 'Faits, incertitudes et réserves', 'Synthèse, recommandation et registre'],
  },
} satisfies Record<Level, { oral: Descriptor; written: Descriptor; notions: readonly string[] }>

export const productionModes = ['writing', 'speaking'] as const
export type ProductionMode = (typeof productionModes)[number]
export const productionCriteria = ['task', 'structure', 'language'] as const
type Criterion = (typeof productionCriteria)[number]
export const productionCriterionLabels: Record<Criterion, string> = { task: 'Tâche accomplie', structure: 'Organisation', language: 'Anglais adapté' }
export type ProductionReview = Record<Criterion, { met: boolean; feedback: string }>

type TaskDetail = { title: string; prompt: string; length: string; criteria: Record<Criterion, string> }
export type ProductionTask = TaskDetail & { id: string; level: Level; mode: ProductionMode; descriptor: Descriptor }
const task = (title: string, prompt: string, length: string, content: string, structure: string, language: string): TaskDetail =>
  ({ title, prompt, length, criteria: { task: content, structure, language } })

const tasks: Record<Level, Record<ProductionMode, TaskDetail>> = {
  A1: {
    writing: task('Écrire un premier message', 'You have a new English-speaking classmate. Write a short message to say hello. Say where you live and mention one thing you like. You can invent the details.', '3 à 5 phrases simples',
      'Le message contient un salut, un lieu et un goût ou un centre d’intérêt.',
      'Les renseignements sont faciles à repérer. Des phrases courtes ou séparées suffisent.',
      'Les mots courants et les phrases simples rendent le message compréhensible malgré d’éventuelles erreurs.'),
    speaking: task('Se présenter à l’oral', 'Introduce yourself to a new group. Give a first name, say where you live, and name an activity you do or like. You can invent the details.', 'Environ 20 à 40 secondes',
      'La réponse donne un prénom, un lieu et une activité ou un centre d’intérêt.',
      'Les trois informations sont données en petites phrases compréhensibles. Les relier est facultatif.',
      'Les mots et expressions de base permettent de comprendre les renseignements personnels.'),
  },
  A2: {
    writing: task('Proposer une sortie', 'Write to a friend to invite them to a weekend activity. Say when and where to meet, explain why you chose the activity, and ask them to reply.', 'Environ 40 à 60 mots',
      'Le message invite clairement la personne, indique l’heure et le lieu, donne une raison et demande une réponse.',
      'Les informations suivent un ordre simple et certaines idées sont reliées.',
      'Le vocabulaire courant et le ton amical rendent l’invitation compréhensible malgré les erreurs de base.'),
    speaking: task('Décrire un projet de week-end', 'Tell a friend what you plan to do this weekend. Describe two activities, explain one reason for your plans, and mention one thing that might change.', 'Environ 30 à 60 secondes',
      'La réponse présente deux activités, une raison et un changement possible.',
      'Les quelques idées s’enchaînent de façon à comprendre ce qui est prévu et à quel moment.',
      'Des expressions courantes rendent les projets et préférences compréhensibles malgré les petites erreurs.'),
  },
  B1: {
    writing: task('Raconter une expérience à un ami', 'Write an email about a journey or class that went differently from what you expected. Describe the situation, explain what happened, and say how you felt and why.', 'Environ 80 à 120 mots',
      'Le courriel présente la situation, raconte le fait principal et explique une réaction personnelle.',
      'Les événements et la réaction forment un récit suivi, dont on comprend la chronologie.',
      'Les expressions de temps et le vocabulaire du récit rendent les détails clairs malgré quelques erreurs.'),
    speaking: task('Raconter un imprévu', 'Tell a colleague about a small problem during a trip or an event. Explain what you expected, what happened next, and what you did. End by saying how you felt and why.', 'Environ 1 minute à 1 minute 30',
      'Le récit précise ce qui était prévu, ce qui s’est produit, la décision prise et la raison de la réaction.',
      'Les événements suivent un ordre clair et sont reliés entre eux.',
      'Le vocabulaire du récit et les connecteurs permettent de comprendre les faits et les sentiments.'),
  },
  B2: {
    writing: task('Comparer deux options dans un rapport', 'A community centre has funding for one project. Option 1 offers evening classes but serves fewer people. Option 2 extends opening hours but adds staffing costs. Write a short report for the centre manager. Weigh both options, use a practical example, and justify a recommendation.', 'Environ 130 à 180 mots',
      'Le rapport pèse les deux options, donne un exemple pertinent et justifie une recommandation.',
      'Les points importants suivent un ordre logique et sont expliqués à l’aide de détails.',
      'Le vocabulaire permet d’évaluer les options et le ton convient à un rapport professionnel.'),
    speaking: task('Défendre une décision d’équipe', 'Your team must choose between an in-person workshop and a series of short online sessions. Compare one advantage and one drawback of each, defend your choice with an example, and respond to a likely objection.', 'Environ 1 minute 30 à 2 minutes',
      'La réponse compare les deux options, justifie le choix par un exemple et traite une objection.',
      'Les arguments suivent un ordre logique et la position principale se dégage clairement.',
      'La formulation permet de comparer, nuancer et justifier la décision avec des expressions variées.'),
  },
  C1: {
    writing: task('Rédiger une recommandation nuancée', 'Write a briefing for an editorial board considering an AI tool to summarise reader feedback. A small pilot reduced reading time by 25%, but contributors with regional accents reported frequent errors in transcriptions. Legal staff have not yet cleared external processing. Distinguish findings from uncertainties, weigh the operational and inclusion implications, and recommend a proportionate next step.', 'Environ 180 à 250 mots',
      'La note sépare les constats des incertitudes, examine les effets sur le travail et l’inclusion, puis propose une suite proportionnée.',
      'Les points principaux ressortent, un enjeu secondaire est développé et la conclusion est motivée.',
      'Le vocabulaire est précis, le registre convient au comité et les affirmations incertaines sont nuancées.'),
    speaking: task('Présenter une décision sous incertitude', 'Brief a panel on whether a city library should extend evening opening hours. A survey shows strong interest from shift workers, but the sample mainly reflects existing users. Staff warn that late shifts may leave less support at busy daytime hours. Explain the main trade-off, connect it to a secondary concern, and end with a qualified recommendation and a way to test it.', 'Environ 1 minute 30 à 2 minutes',
      'L’exposé explique le compromis, la limite du sondage, un effet secondaire et une recommandation nuancée avec un moyen de la vérifier.',
      'Les détails sont intégrés dans un raisonnement clair qui mène à une conclusion.',
      'L’exposé distingue les faits des déductions et conserve un registre précis et nuancé pour le comité.'),
  },
}

export function productionForLevel(level: Level): Record<ProductionMode, ProductionTask> {
  const descriptor = cefrLevels[level]
  return {
    writing: { ...tasks[level].writing, id: `${level}-production-writing`, level, mode: 'writing', descriptor: descriptor.written },
    speaking: { ...tasks[level].speaking, id: `${level}-production-speaking`, level, mode: 'speaking', descriptor: descriptor.oral },
  }
}
