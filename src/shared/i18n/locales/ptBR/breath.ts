import type { ManyLocaleShape } from '../../types';
import type { breath as en } from '../en/breath';

export const breath: ManyLocaleShape<typeof en> = {
  section: 'Controle da respiração',
  sectionTagline: 'Crie o ar constante em que se apoia cada nota.',
  title: '«sss» longo',
  subtitle: 'Uma respiração, o mais longa que puder',
  rowDescription: 'Sibile em uma só respiração, pelo tempo que conseguir',
  best: 'Melhor: {{seconds}} s',
  intro: {
    heading: 'Uma respiração, um «sss» longo',
    body: 'Inspire fundo e depois solte um «sssss» constante e suave, pelo tempo que conseguir. O cronômetro começa com o seu sibilo e para quando ele termina.',
    goal: 'Cerca de 30 segundos é um bom resultado.',
    start: 'Começar',
  },
  calibrating: 'Fique em silêncio por um instante…',
  waiting: 'Inspire e comece seu «sss»',
  hissing: 'Mantenha constante',
  cantHear: 'Ainda não estamos ouvindo você. Segure o celular um pouco mais perto.',
  tooNoisy: 'Tem barulho demais para ouvir seu sibilo. Procure um lugar mais calmo e tente de novo.',
  interrupted: 'Pausa breve — retomando…',
  couldNotStart: 'Não foi possível começar a ouvir',
  seconds: '{{value}} s',
  result: {
    heading: 'Seu tempo',
    newBest: 'Novo recorde!',
    bestSoFar: 'Seu melhor: {{seconds}} s',
    recent: 'Tentativas recentes',
    tryAgain: 'Tentar de novo',
    done: 'Concluído',
  },
};
