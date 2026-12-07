import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Ikke tid til en hel økt?', body: 'Fem minutter er nok til å vise opp for stemmen din i dag.' },
    { title: 'Hører du forskjellen? 👂', body: 'Kom tilbake til dagens tonetrening og se hvordan det går.' },
    { title: 'En tone nærmere 🎵', body: 'Bygg tonetreffet ditt, én liten øving om gangen.' },
    { title: 'Stemmetreningen kaller 🎤', body: 'Klar for en rask økt? Neste tone venter.' },
    { title: 'Stemmen vokser med øving. 🎶', body: 'En liten økt. Et viktig steg.' },
    { title: 'La oss gjøre tonene til dine.', body: 'Fem minutter. En liten seier.' },
    { title: 'Neste gjennombrudd starter med én tone.', body: 'Hold ørene nysgjerrige. 👂' },
    { title: 'Klar for å finne tonen din?', body: 'Stemmen din fortjener fem minutter i dag.' },
  ],
  catchUp: [
    { title: 'Litt musikk før dagen er over 🌙', body: 'Ta fem minutter for deg selv og stemmen din.' },
    { title: 'Hver comeback teller 🩵', body: 'Gikk du glipp av en dag? Ingen fare. Vi tar opp tråden der du slapp.' },
  ],
  screen: {
    title: 'Du er oppdatert',
    body: 'Ingenting nytt akkurat nå. Påminnelser og oppdateringer dukker opp her.',
  },
  channel: {
    name: 'Øvingspåminnelser',
    description: 'Daglige øvingspåminnelser',
  },
};
