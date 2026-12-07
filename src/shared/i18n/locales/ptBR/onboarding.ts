import type { ManyLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: ManyLocaleShape<typeof en> = {
  welcome: {
    title: 'Melhore sua afinação',
    subtitle: 'Treine o ouvido. Acerte as notas.\nVeja progresso de verdade.',
    cta: 'Começar',
  },
  rangeStart: {
    title: 'Vamos descobrir a sua\nextensão vocal',
    subtitle: 'Isso nos ajuda a personalizar cada exercício\ne a proteger a sua voz.',
  },
  results: {
    title: 'Você encontrou sua extensão!',
    subtitle: 'A partir de agora, cada exercício vai se adaptar à sua voz.',
    startOver: 'Recomeçar',
    save: 'Salvar e continuar',
  },
  why: {
    title: 'Por que a extensão importa',
    fitsTitle: 'Adapta cada exercício à sua voz',
    fitsBody: 'Melodias e exercícios passam para o registro que é realmente confortável para você.',
    strainTitle: 'Evita o esforço excessivo',
    strainBody: 'Nunca levamos você a notas que possam machucar — o conforto vale mais do que impressionar.',
    growsTitle: 'Cresce com você',
    growsBody: 'Conforme sua extensão melhora, vamos notar e sugerir atualizá-la — você vai continuar praticando no limite do que consegue.',
  },
  goals: {
    title: 'O que você gostaria\nde melhorar?',
    subtitle: 'Escolha todas as opções que se aplicam',
    singInTuneDetail: 'Mantenha a afinação enquanto canta músicas.',
    hitNotesDetail: 'Ouça as notas e os intervalos com mais clareza.',
    feelConfidentDetail: 'Confie na sua voz e cante com mais liberdade.',
  },
  level: {
    title: 'Quanta experiência você tem cantando?',
    subtitle: 'Escolha a opção que melhor descreve você, e preparamos os exercícios mais eficazes para você.',
    newbieTitle: 'Sou iniciante no canto',
    newbieDetail: 'Estou só começando.',
    risingStarTitle: 'Canto há algum tempo',
    risingStarDetail: 'Conheço o básico e tenho alguma experiência.',
    headlinerTitle: 'Sou um cantor experiente',
    headlinerDetail: 'Canto há muitos anos.',
    unsureTitle: 'Não tenho certeza',
    unsureDetail: 'Faça um treino rápido e descubra!',
    startFirst: 'Comece seu primeiro exercício',
    updateNote: 'Adicionamos novos exercícios! Conte seu nível e criamos um plano novo com eles.',
  },
  reminder: {
    title: 'Lembrete diário',
    subtitle: 'Receba notificações para acelerar o seu\nprogresso.',
    setTime: 'Definir hora do lembrete',
  },
};
