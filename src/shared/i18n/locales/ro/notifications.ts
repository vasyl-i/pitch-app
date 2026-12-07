import type { FewLocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: FewLocaleShape<typeof en> = {
  reminders: [
    { title: 'N-ai timp de o exersare întreagă?', body: 'Cinci minute ajung ca să fii prezent pentru vocea ta azi.' },
    { title: 'Auzi diferența? 👂', body: 'Revino la antrenamentul de azi și vezi cum te descurci.' },
    { title: 'O notă mai aproape 🎵', body: 'Construiește-ți intonația, o mică exersare pe rând.' },
    { title: 'Sala ta de vocal te strigă 🎤', body: 'Gata pentru un antrenament scurt? Următoarea notă te așteaptă.' },
    { title: 'Vocea ta crește cu exersarea. 🎶', body: 'Un antrenament mic. Un pas important.' },
    { title: 'Hai să facem notele ale tale.', body: 'Cinci minute. O mică reușită.' },
    { title: 'Următoarea ta descoperire începe cu o notă.', body: 'Păstrează-ți urechile curioase. 👂' },
    { title: 'Gata să-ți găsești tonul?', body: 'Vocea ta merită cinci minute azi.' },
  ],
  catchUp: [
    { title: 'Puțină muzică înainte să se termine ziua 🌙', body: 'Ia cinci minute pentru tine și pentru vocea ta.' },
    { title: 'Orice revenire contează 🩵', body: 'Ai ratat o zi? Nicio grijă. Continuăm de unde am rămas.' },
  ],
  screen: {
    title: 'Ai văzut tot',
    body: 'Nimic nou acum. Remindere de exersare și noutăți vor apărea aici.',
  },
  channel: {
    name: 'Remindere de exersare',
    description: 'Remindere zilnice de exersare',
  },
};
