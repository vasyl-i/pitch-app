import type { LocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: LocaleShape<typeof en> = {
  reminders: [
    { title: 'Nemáš čas na celé cvičení?', body: 'Pět minut dnes pro tvůj hlas stačí.' },
    { title: 'Slyšíš ten rozdíl? 👂', body: 'Vrať se k dnešnímu tréninku intonace a uvidíš, jak ti to jde.' },
    { title: 'O tón blíž 🎵', body: 'Zlepšuj intonaci po malých krůčcích.' },
    { title: 'Tvá hlasová posilovna volá 🎤', body: 'Chceš rychlý trénink? Další tón už čeká.' },
    { title: 'Hlas roste cvičením. 🎶', body: 'Malý trénink. Smysluplný krok.' },
    { title: 'Ať jsou ty tóny tvoje.', body: 'Pět minut. Jedno malé vítězství.' },
    { title: 'Další průlom začíná jedním tónem.', body: 'Nech uši zvědavé. 👂' },
    { title: 'Najdeš svůj tón?', body: 'Tvůj hlas si dnes pět minut zaslouží.' },
  ],
  catchUp: [
    { title: 'Trocha hudby před koncem dne 🌙', body: 'Dopřej pět minut sobě a svému hlasu.' },
    { title: 'Každý návrat se počítá 🩵', body: 'Zameškaný den? Nevadí. Navážeme tam, kde to skončilo.' },
  ],
  screen: {
    title: 'Vše máš přečteno',
    body: 'Zatím nic nového. Připomínky a novinky se objeví tady.',
  },
  channel: {
    name: 'Připomínky cvičení',
    description: 'Denní připomínky cvičení',
  },
};
