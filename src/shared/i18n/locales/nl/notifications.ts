import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Geen tijd voor een hele oefening?', body: 'Vijf minuten is genoeg om er vandaag voor je stem te zijn.' },
    { title: 'Hoor je het verschil? 👂', body: 'Kom terug voor de toonworkout van vandaag en zie hoe het gaat.' },
    { title: 'Één noot dichterbij 🎵', body: 'Bouw je toonzuiverheid op, één kleine oefening per keer.' },
    { title: 'Je stemgym roept 🎤', body: 'Zin in een snelle workout? Je volgende noot wacht al.' },
    { title: 'Je stem groeit met oefening. 🎶', body: 'Een kleine workout. Een grote stap.' },
    { title: 'Laten we die noten van jou maken.', body: 'Vijf minuten. Eén kleine winst.' },
    { title: 'Je volgende doorbraak begint met één noot.', body: 'Houd je oren nieuwsgierig. 👂' },
    { title: 'Klaar om je toon te vinden?', body: 'Je stem verdient vandaag vijf minuten.' },
  ],
  catchUp: [
    { title: 'Nog wat muziek voor de dag voorbij is 🌙', body: 'Neem vijf minuten voor jezelf en je stem.' },
    { title: 'Elke terugkeer telt 🩵', body: 'Een dag gemist? Geen zorgen. We gaan verder waar je bleef.' },
  ],
  screen: {
    title: 'Je bent helemaal bij',
    body: 'Nu niets nieuws. Herinneringen en updates verschijnen hier.',
  },
  channel: {
    name: 'Oefenherinneringen',
    description: 'Dagelijkse oefenherinneringen',
  },
};
