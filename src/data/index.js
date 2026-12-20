import { foundationsLessons } from './lessons/foundations.js';
import { addressingLessons } from './lessons/addressing.js';
import { transportLessons } from './lessons/transport.js';
import { appLessons } from './lessons/apps.js';

export const chapters = [
  { id: 'foundations', title: 'Foundations', icon: 'compass', lessons: foundationsLessons },
  { id: 'link', title: 'The Link Layer', icon: 'link', lessons: addressingLessons.slice(0, 2) },
  { id: 'network', title: 'The Network Layer', icon: 'network', lessons: addressingLessons.slice(2) },
  { id: 'transport', title: 'The Transport Layer', icon: 'send', lessons: transportLessons },
  { id: 'application', title: 'The Application Layer', icon: 'globe', lessons: appLessons.slice(0, 2) },
  { id: 'capstone', title: 'Capstone', icon: 'flag', lessons: appLessons.slice(2) }
];

export const lessons = chapters.flatMap((chapter) => chapter.lessons);
export const totalSteps = lessons.reduce((sum, lesson) => sum + lesson.steps.length, 0);

export function getLesson(id) { return lessons.find((lesson) => lesson.id === id); }
export function getLessonIndex(id) { return lessons.findIndex((lesson) => lesson.id === id); }
export function getChapter(lessonId) {
  return chapters.find((chapter) => chapter.lessons.some((lesson) => lesson.id === lessonId));
}
export function nextLesson(id) {
  const i = getLessonIndex(id);
  return i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null;
}
export function prevLesson(id) {
  const i = getLessonIndex(id);
  return i > 0 ? lessons[i - 1] : null;
}
export const kindLabels = {
  concept: 'Concept', how: 'How it works', depth: 'Under the hood', example: 'Example',
  tradeoff: 'Trade-off', problem: 'Problem', recap: 'Recap'
};