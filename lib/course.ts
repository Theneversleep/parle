import { levelGoals, type Level } from './catalog.ts'
import { beginnerUnits } from './course-units-beginner.ts'
import { advancedUnits } from './course-units-advanced.ts'
import type { ComprehensionContent, LessonContent, UnitContent } from './course-unit-content.ts'
import { levelAssessments, type Question } from './curriculum.ts'
import { answerMatches } from './learning.ts'

type ResponsePrompt = Omit<Extract<Question, { kind: 'writing' }>, 'kind'>
type SpokenQuestion = ResponsePrompt & { kind: 'speaking' }
type WordOrderQuestion = ResponsePrompt & { kind: 'order'; words: readonly string[] }
export type CourseQuestion = (Question | SpokenQuestion | WordOrderQuestion) & { promptLanguage?: 'fr' }
export type CourseLesson = {
  kind: 'lesson'
  id: string
  slug: string
  unitSlug: string
  level: Level
  title: string
  review: boolean
  sourceUrl?: string
  questions: readonly CourseQuestion[]
}

export type CourseUnit = {
  slug: string
  title: string
  goal: string
  lessons: readonly CourseLesson[]
}

const firstUnits = {
  A1: { slug: 'premiers-echanges', title: 'Les premiers échanges' },
  A2: { slug: 'demandes-et-projets', title: 'Demandes et projets' },
  B1: { slug: 'recits-et-opinions', title: 'Récits et opinions' },
  B2: { slug: 'compromis-et-arguments', title: 'Compromis et arguments' },
  C1: { slug: 'nuance-et-synthese', title: 'Nuance et synthèse' },
} as const

const themes = {
  A1: {
    titles: ['Faire connaissance', 'Parler de ta journée'],
    audio: ['Where is Maya from?', 'Oxford', 'London', 'Bath', 'Hi, I’m Maya. I’m from Oxford. Nice to meet you!', '« I’m from Oxford » indique la ville d’origine.'],
    read: ['When does Amir eat dinner?', 'In the evening', 'In the morning', 'At lunchtime', 'I’m Amir. I eat dinner in the evening, after work.', '« In the evening » signifie « le soir ».'],
    phrases: ['Hi, I’m Maya. I’m from Oxford.', 'I start work in the morning.'],
    tips: ['« I’m from » sert à dire d’où tu viens.', 'Utilise « in the morning » pour dire « le matin ».'],
    order: ['Je suis de Paris.', 'I', 'am', 'from', 'Paris.'],
  },
  A2: {
    titles: ['Faire une demande polie', 'Préparer une sortie'],
    audio: ['What does the customer ask for?', 'A glass of water', 'A cup of tea', 'The menu', 'Excuse me. Could I have a glass of water, please?', '« Could I have » introduit une demande polie.'],
    read: ['Where should they meet?', 'At the library', 'At the park', 'At the cinema', 'Let’s meet at the library on Saturday. We can walk to the park afterward.', 'La bibliothèque est le point de rendez-vous.'],
    phrases: ['Could I have the menu, please?', 'I’m going to meet a friend on Saturday.'],
    tips: ['« Could I have » permet de demander quelque chose.', '« Going to » annonce un projet prévu.'],
    order: ['Pourrais-je avoir un verre d’eau, s’il vous plaît ?', 'Could I', 'have', 'a glass of water,', 'please?'],
  },
  B1: {
    titles: ['Raconter un imprévu', 'Donner un avis et le justifier'],
    audio: ['Why did they change their plans?', 'The museum was closed.', 'They lost their tickets.', 'It started to rain.', 'We went to the museum, but it was closed. So we had lunch in the market instead.', 'Le musée fermé est l’imprévu qui explique le changement.'],
    read: ['Why does Alex prefer the earlier train?', 'It gives them time to find the building.', 'It costs less.', 'It leaves from a closer station.', 'I’d take the earlier train because it gives us time to find the building before the meeting.', 'Après « because », Alex donne la raison de son choix.'],
    phrases: ['We missed the bus, so we decided to walk.', 'I prefer cycling because it saves money.'],
    tips: ['« So » relie l’événement à sa conséquence.', '« Because » relie ton avis à sa raison.'],
    order: ['On a raté le bus, alors on a marché.', 'We missed', 'the bus,', 'so', 'we walked.'],
  },
  B2: {
    titles: ['Proposer un compromis', 'Défendre une option'],
    audio: ['What would make early delivery possible?', 'Receiving the order before noon', 'Adding a delivery fee', 'Reducing the size of the order', 'We can deliver on Thursday, provided that we receive your order before noon.', '« Provided that » introduit la condition de livraison.'],
    read: ['Why does Priya favour the remote option?', 'It saves travel time.', 'It provides more personal feedback.', 'It takes less time to prepare.', 'In-person coaching offers more individual feedback. Even so, I favour remote training because it cuts travel time for everyone.', 'Priya reconnaît un avantage du présentiel et justifie son choix par le temps de trajet.'],
    phrases: ['We can agree, provided that the price stays the same.', 'Although the plan costs more, it would save time.'],
    tips: ['« Provided that » présente une condition à remplir.', '« Although » sert à reconnaître une concession.'],
    order: ['Nous pouvons accepter, à condition que le prix reste le même.', 'We can agree,', 'provided that', 'the price', 'stays the same.'],
  },
  C1: {
    titles: ['Nuancer un désaccord', 'Synthétiser et recommander'],
    audio: ['What is the speaker reluctant to do?', 'Apply the result to every branch', 'Review the initial figures', 'Run another small pilot', 'The results look promising. Even so, I would hesitate to apply them to every branch on the strength of such a small pilot.', 'La réserve concerne la généralisation des résultats, vu la taille du pilote.'],
    read: ['Which next step does the memo favour?', 'Test in a second region before expanding.', 'Expand to all regions immediately.', 'Suspend the programme indefinitely.', 'Demand has risen in the pilot region. As its demographics are unusual, we recommend a second trial in a more representative region before any rollout.', 'La deuxième phase vérifie si le résultat se retrouve dans un autre contexte.'],
    phrases: ['The findings are promising, though the evidence remains limited.', 'On balance, I would extend the trial before recommending a rollout.'],
    tips: ['« Though » introduit la réserve qui nuance le constat.', '« On balance » annonce une recommandation après examen des arguments.'],
    order: ['Tout bien considéré, je prolongerais l’essai avant de recommander un déploiement.', 'On balance,', 'I would extend', 'the trial', 'before recommending a rollout.'],
  },
} as const

function comprehension(data: typeof themes[Level]['audio'] | typeof themes[Level]['read'], mode: 'listen' | 'read'): Question {
  const [prompt, answer, distractor, other, text, explanation] = data
  return {
    kind: 'choice', topic: mode === 'listen' ? 'Comprendre à l’oral' : 'Comprendre un texte', prompt,
    options: mode === 'listen' ? [distractor, answer, other] : [other, distractor, answer],
    answers: [answer], explanation, stimulus: { mode, text },
  }
}

function createLesson(level: Level, unitSlug: string, slug: string, title: string, questions: readonly CourseQuestion[], review = false): CourseLesson {
  return { kind: 'lesson', id: `${level}-lecon-${slug}`, level, unitSlug, slug, title, questions, review }
}

function firstUnit(level: Level): CourseUnit {
  const theme = themes[level]
  const { slug, title } = firstUnits[level]
  const { multipleChoice, writing } = levelAssessments[level]
  const speaking = (index: 0 | 1): SpokenQuestion => ({
    kind: 'speaking', topic: 'Dire la phrase', prompt: theme.phrases[index], answers: [theme.phrases[index]], explanation: theme.tips[index],
  })
  const listening = comprehension(theme.audio, 'listen')
  const reading = comprehension(theme.read, 'read')
  const [sentence, first, second, third, fourth] = theme.order
  const order: WordOrderQuestion = {
    kind: 'order', topic: 'Construire une phrase', prompt: sentence, words: [third, first, fourth, second],
    answers: [[first, second, third, fourth].join(' ')], explanation: theme.tips[level === 'C1' ? 1 : 0],
  }
  return { slug, title, goal: levelGoals[level].detail, lessons: [
    createLesson(level, slug, 'decouvrir', theme.titles[0], [multipleChoice.questions[level === 'B1' ? 0 : 1], listening, writing.questions[0], speaking(0)]),
    createLesson(level, slug, 'appliquer', theme.titles[1], [reading, multipleChoice.questions[2], writing.questions[1], speaking(1)]),
    createLesson(level, slug, 'reviser', 'Mélanger les acquis', [multipleChoice.questions[0], order, listening, writing.questions[1], speaking(1)], true),
  ] }
}

function choiceFor({ text, prompt, options, correct, tip }: ComprehensionContent, mode: 'read' | 'listen'): Question {
  return { kind: 'choice', topic: mode === 'listen' ? 'Comprendre à l’oral' : 'Comprendre un texte', prompt,
    options, answers: [options[correct]], explanation: tip, stimulus: { mode, text } }
}

function lessonQuestions({ read, listen, write, speak }: LessonContent) {
  return [
    choiceFor(read, 'read'),
    choiceFor(listen, 'listen'),
    { kind: 'writing', topic: 'Écrire en anglais', prompt: write.prompt, promptLanguage: 'fr', answers: write.answers, explanation: write.tip },
    { kind: 'speaking', topic: 'Dire la phrase', prompt: speak.phrase, answers: [speak.phrase], explanation: speak.tip },
  ] as const satisfies readonly CourseQuestion[]
}

const additionalUnits = { ...beginnerUnits, ...advancedUnits }

function buildUnit(level: Level, { slug, title, goal, lessons: [first, second] }: UnitContent): CourseUnit {
  const firstQuestions = lessonQuestions(first)
  const secondQuestions = lessonQuestions(second)
  return { slug, title, goal, lessons: [
    createLesson(level, slug, `${slug}-1`, first.title, firstQuestions),
    createLesson(level, slug, `${slug}-2`, second.title, secondQuestions),
    createLesson(level, slug, `${slug}-revision`, 'Réviser l’unité', [firstQuestions[0], secondQuestions[1], firstQuestions[2], secondQuestions[2], secondQuestions[3]], true),
  ] }
}

function unitsFor(level: Level) {
  return [firstUnit(level), ...additionalUnits[level].map(unit => buildUnit(level, unit))]
}

export const courseUnits = { A1: unitsFor('A1'), A2: unitsFor('A2'), B1: unitsFor('B1'), B2: unitsFor('B2'), C1: unitsFor('C1') }
export const courseLessons = Object.fromEntries(
  Object.entries(courseUnits).map(([level, units]) => [level, units.flatMap(unit => unit.lessons)]),
) as Record<Level, CourseLesson[]>

type LessonAttempt = {
  index: number
  mistakes: number[]
  score: number
  feedback: 'correct' | 'incorrect' | 'skipped' | null
}

export function startLesson(): LessonAttempt {
  return { index: 0, mistakes: [], score: 0, feedback: null }
}

export function lessonQuestion(lesson: CourseLesson, attempt: LessonAttempt): CourseQuestion | undefined {
  const total = lesson.questions.length
  const questionIndex = attempt.index < total ? attempt.index : attempt.mistakes[attempt.index - total]
  return lesson.questions[questionIndex]
}

export function checkLessonAnswer(lesson: CourseLesson, attempt: LessonAttempt, answer: string | null): LessonAttempt {
  const question = lessonQuestion(lesson, attempt)
  if (!question || attempt.feedback) return attempt
  if (answer === null) return question.kind === 'speaking' ? { ...attempt, feedback: 'skipped' } : attempt
  if (!answer.trim()) return attempt
  const correct = answerMatches(question, answer.trim())
  const firstTry = attempt.index < lesson.questions.length
  return {
    ...attempt,
    score: attempt.score + Number(firstTry && correct),
    mistakes: firstTry && !correct ? [...attempt.mistakes, attempt.index] : attempt.mistakes,
    feedback: correct ? 'correct' : 'incorrect',
  }
}

export function continueLesson(attempt: LessonAttempt): LessonAttempt {
  return attempt.feedback ? { ...attempt, index: attempt.index + 1, feedback: null } : attempt
}
