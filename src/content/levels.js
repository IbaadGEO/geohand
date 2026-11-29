// Difficulty levels. Relative depth and detail only: no exam board or course is followed.
// The ids are kept from the first names (saved progress and sent questions use them); only the labels show.
export const LEVELS = [
  { id: 'starter', label: 'Beginner', who: 'New to this? Start here.' },
  { id: 'alevel', label: 'Normal', who: 'The main layers, explained simply.' },
  { id: 'undergrad', label: 'Intermediate', who: 'More layers, with measurements and sources.' },
  { id: 'postgrad', label: 'Advanced', who: 'Open questions scientists still debate.' },
];
export const LEVEL_IDS = LEVELS.map((l) => l.id);
