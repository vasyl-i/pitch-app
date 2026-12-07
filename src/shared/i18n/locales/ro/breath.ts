import type { FewLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: FewLocaleShape<typeof en> = {
  section: 'Controlul respirației',
  sectionTagline: 'Construiește aerul constant pe care stă fiecare notă.',
  title: '„sss” lung',
  subtitle: 'O singură respirație, cât poți de mult',
  rowDescription: 'Șuieră pe o respirație cât poți de mult',
  best: 'Cel mai bun: {{seconds}} s',
  intro: {
    heading: 'O respirație, un „sss” lung',
    body: 'Trage aer adânc, apoi dă-l afară ca un „sssss” constant și încet, cât poți de mult. Cronometrul pornește odată cu șuierul și se oprește când se termină.',
    goal: 'Aproximativ 30 de secunde e un rezultat bun.',
    start: 'Start',
  },
  calibrating: 'Stai în liniște o clipă…',
  waiting: 'Inspiră, apoi începe „sss”',
  hissing: 'Menține-l constant',
  cantHear: 'Încă nu te auzim. Ține telefonul puțin mai aproape.',
  tooNoisy: 'E prea zgomotos ca să auzim șuierul. Caută un loc mai liniștit și încearcă din nou.',
  interrupted: 'Pauză scurtă — se reia…',
  couldNotStart: 'Nu s-a putut porni ascultarea',
  seconds: '{{value}} s',
  result: {
    heading: 'Timpul tău',
    newBest: 'Record nou!',
    bestSoFar: 'Recordul tău: {{seconds}} s',
    recent: 'Încercări recente',
    tryAgain: 'Încearcă din nou',
    done: 'Gata',
  },
};
