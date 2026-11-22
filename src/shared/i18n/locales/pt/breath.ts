import type { PtLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: PtLocaleShape<typeof en> = {
  section: 'Controlo da respiração',
  sectionTagline: 'Crie o ar constante em que assenta cada nota.',
  title: '«sss» longo',
  subtitle: 'Uma respiração, tão longa quanto conseguir',
  rowDescription: 'Sibile numa só respiração, pelo tempo que conseguir',
  best: 'Melhor: {{seconds}} s',
  intro: {
    heading: 'Uma respiração, um «sss» longo',
    body: 'Inspire fundo e depois expire um «sssss» constante e suave, pelo tempo que conseguir. O cronómetro começa com o seu sibilo e para quando ele terminar.',
    goal: 'Cerca de 30 segundos é um bom resultado.',
    start: 'Começar',
  },
  calibrating: 'Fique em silêncio por um momento…',
  waiting: 'Inspire e comece o seu «sss»',
  hissing: 'Mantenha-o constante',
  cantHear: 'Ainda não o ouvimos. Segure o telemóvel um pouco mais perto.',
  tooNoisy: 'Há demasiado ruído para ouvir o seu sibilo. Procure um sítio mais calmo e tente de novo.',
  interrupted: 'Pausa breve — a retomar…',
  couldNotStart: 'Não foi possível começar a ouvir',
  seconds: '{{value}} s',
  result: {
    heading: 'O seu tempo',
    newBest: 'Novo recorde!',
    bestSoFar: 'O seu melhor: {{seconds}} s',
    recent: 'Tentativas recentes',
    tryAgain: 'Tentar de novo',
    done: 'Concluído',
  },
};
