import type { ManyLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: ManyLocaleShape<typeof en> = {
  reminders: [
    { title: 'Niente tempo per una pratica completa?', body: 'Cinque minuti bastano per prenderti cura della tua voce oggi.' },
    { title: 'Senti la differenza? 👂', body: 'Torna al workout d’intonazione di oggi e guarda come vai.' },
    { title: 'Una nota più vicina 🎵', body: 'Migliora la tua intonazione, una piccola pratica alla volta.' },
    { title: 'La tua palestra vocale ti chiama 🎤', body: 'Un workout veloce? La prossima nota ti aspetta.' },
    { title: 'La tua voce cresce con la pratica. 🎶', body: 'Un piccolo workout. Un passo che conta.' },
    { title: 'Facciamo nostre queste note.', body: 'Cinque minuti. Una piccola vittoria.' },
    { title: 'La prossima svolta parte da una nota.', body: 'Tieni l’orecchio curioso. 👂' },
    { title: 'Vuoi trovare la tua intonazione?', body: 'La tua voce merita cinque minuti oggi.' },
  ],
  catchUp: [
    { title: 'Un po’ di musica prima che finisca la giornata 🌙', body: 'Prenditi cinque minuti per te e la tua voce.' },
    { title: 'Ogni ritorno conta 🩵', body: 'Hai saltato un giorno? Nessun problema. Riprendiamo da dove avevi lasciato.' },
  ],
  screen: {
    title: 'Sei in pari con tutto',
    body: 'Niente di nuovo per ora. Promemoria di pratica e novità appariranno qui.',
  },
  channel: {
    name: 'Promemoria di pratica',
    description: 'Promemoria giornalieri di pratica',
  },
};
