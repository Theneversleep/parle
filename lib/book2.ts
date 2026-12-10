import type { Level } from './catalog.ts'
import type { CourseLesson, CourseQuestion } from './course.ts'

type Phrase = { fr: string; en: string }
export type Book2Lesson = CourseLesson & { number: number; sourceUrl: string; description: string }

function makeLesson(number: number, slug: string, level: Level, title: string, description: string, phrases: readonly [Phrase, Phrase, Phrase, Phrase]): Book2Lesson {
  const [translate, order, listen, repeat] = phrases
  const questions: CourseQuestion[] = [
    { kind: 'writing', topic: 'Traduction', prompt: `Traduis en anglais : « ${translate.fr} »`, promptLanguage: 'fr', answers: [translate.en], explanation: translate.en },
    { kind: 'order', topic: 'Ordre des mots', prompt: `Remets la phrase dans l’ordre : « ${order.fr} »`, promptLanguage: 'fr', words: order.en.split(' ').reverse(), answers: [order.en], explanation: order.en },
    { kind: 'writing', topic: 'Compréhension orale', prompt: 'Écris la phrase que tu entends en anglais.', promptLanguage: 'fr', stimulus: { mode: 'listen', text: listen.en }, answers: [listen.en], explanation: `${listen.fr} · ${listen.en}` },
    { kind: 'speaking', topic: 'Pratique orale', prompt: repeat.en, answers: [repeat.en], explanation: repeat.fr },
  ]
  const page = String(number + 2).padStart(3, '0')
  return {
    kind: 'lesson', id: `book2-${slug}`, slug, unitSlug: 'book2', level, title, description, number,
    review: false, questions, sourceUrl: `https://www.goethe-verlag.com/book2/FR/FREN/FREN${page}.HTM`,
  }
}

// Textes français/anglais du guide book2 français → anglais UK, Goethe Verlag GmbH.
// Les activités de traduction, de dictée, d'ordre des mots et de répétition sont des exercices Parlé.
export const book2Lessons: Book2Lesson[] = [
  makeLesson(3, 'faire-connaissance', 'A1', 'Faire connaissance', 'Saluer, poser une question et proposer de se revoir.', [
    { fr: 'Comment ça va ?', en: 'How are you?' },
    { fr: 'Est-ce que vous vous plaisez ici ?', en: 'Do you like it here?' },
    { fr: 'Pourrions-nous nous voir demain ?', en: 'Shall we see each other tomorrow?' },
    { fr: 'À bientôt !', en: 'See you soon!' },
  ]),
  makeLesson(12, 'boissons', 'A1', 'Les boissons', 'Parler de ce que tu bois et poser une question simple.', [
    { fr: 'Je bois du thé.', en: 'I drink tea.' },
    { fr: 'Je bois de l’eau minérale.', en: 'I drink mineral water.' },
    { fr: 'Bois-tu du café avec du sucre ?', en: 'Do you drink coffee with sugar?' },
    { fr: 'Le bébé aime le lait.', en: 'The baby likes milk.' },
  ]),
  makeLesson(27, 'arrivee-hotel', 'A2', 'Arriver à l’hôtel', 'Réserver une chambre et demander les horaires.', [
    { fr: 'Avez-vous une chambre libre ?', en: 'Do you have a vacant room?' },
    { fr: 'J’ai réservé une chambre.', en: 'I have booked a room.' },
    { fr: 'J’ai besoin d’une chambre simple.', en: 'I need a single room.' },
    { fr: 'À quelle heure est servi le petit déjeuner ?', en: 'What time do you serve breakfast?' },
  ]),
  makeLesson(29, 'restaurant', 'A2', 'Au restaurant', 'Demander une table, choisir une boisson et signaler un oubli.', [
    { fr: 'Est-ce que cette table est libre ?', en: 'Is this table taken?' },
    { fr: 'Je désirerais la carte.', en: 'I would like the menu, please.' },
    { fr: 'J’aimerais un café.', en: 'I’d like a coffee.' },
    { fr: 'Je n’ai pas de fourchette.', en: 'I’m missing a fork.' },
  ]),
]
