import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Ingen tid för en hel övning?', body: 'Fem minuter räcker för att visa upp dig för din röst idag.' },
    { title: 'Hör du skillnaden? 👂', body: 'Kom tillbaka till dagens tonträning och se hur det går.' },
    { title: 'En ton närmare 🎵', body: 'Bygg din träffsäkerhet, en liten övning i taget.' },
    { title: 'Ditt röstgym ringer 🎤', body: 'Redo för ett snabbt pass? Din nästa ton väntar.' },
    { title: 'Din röst växer med övning. 🎶', body: 'Ett litet pass. Ett viktigt steg.' },
    { title: 'Nu gör vi tonerna till dina.', body: 'Fem minuter. En liten framgång.' },
    { title: 'Ditt nästa genombrott börjar med en ton.', body: 'Håll öronen nyfikna. 👂' },
    { title: 'Redo att hitta din ton?', body: 'Din röst förtjänar fem minuter idag.' },
  ],
  catchUp: [
    { title: 'Lite musik innan dagen är slut 🌙', body: 'Ta fem minuter för dig själv och din röst.' },
    { title: 'Varje comeback räknas 🩵', body: 'Missade du en dag? Ingen fara. Vi tar upp tråden där du slutade.' },
  ],
  screen: {
    title: 'Du är helt i fas',
    body: 'Inget nytt just nu. Övningspåminnelser och nyheter visas här.',
  },
  channel: {
    name: 'Övningspåminnelser',
    description: 'Dagliga övningspåminnelser',
  },
};
