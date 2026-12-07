import type { SimpleLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: SimpleLocaleShape<typeof en> = {
  reminders: [
    { title: 'Ikke tid til en hel træning?', body: 'Fem minutter er nok til at møde op for din stemme i dag.' },
    { title: 'Kan du høre forskellen? 👂', body: 'Kom tilbage til dagens tonetræning, og se, hvordan det går.' },
    { title: 'Én tone tættere på 🎵', body: 'Styrk din tonepræcision, én lille træning ad gangen.' },
    { title: 'Dit stemmefitness kalder 🎤', body: 'Klar til en hurtig træning? Din næste tone venter.' },
    { title: 'Din stemme vokser med træning. 🎶', body: 'En lille træning. Et vigtigt skridt.' },
    { title: 'Lad os gøre tonerne til dine.', body: 'Fem minutter. Én lille sejr.' },
    { title: 'Dit næste gennembrud begynder med én tone.', body: 'Hold ørerne nysgerrige. 👂' },
    { title: 'Klar til at finde din tone?', body: 'Din stemme fortjener fem minutter i dag.' },
  ],
  catchUp: [
    { title: 'Lidt musik, før dagen er slut 🌙', body: 'Tag fem minutter til dig selv og din stemme.' },
    { title: 'Hvert comeback tæller 🩵', body: 'Sprunget en dag over? Ingen fare. Lad os tage fat, hvor du slap.' },
  ],
  screen: {
    title: 'Du er helt opdateret',
    body: 'Intet nyt lige nu. Påmindelser om træning og opdateringer dukker op her.',
  },
  channel: {
    name: 'Påmindelser om træning',
    description: 'Daglige påmindelser om træning',
  },
};
