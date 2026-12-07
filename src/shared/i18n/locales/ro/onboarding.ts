import type { FewLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: FewLocaleShape<typeof en> = {
  welcome: {
    title: 'Cântă mai afinat',
    subtitle: 'Antrenează-ți urechea. Nimerește notele.\nVezi progres real.',
    cta: 'Începe',
  },
  rangeStart: {
    title: 'Hai să-ți descoperim\nregistrul vocal',
    subtitle: 'Ne ajută să personalizăm fiecare exercițiu\nși să-ți protejăm vocea.',
  },
  results: {
    title: 'Ți-ai găsit registrul!',
    subtitle: 'De acum, fiecare exercițiu se potrivește vocii tale.',
    startOver: 'De la capăt',
    save: 'Salvează și continuă',
  },
  why: {
    title: 'De ce contează registrul',
    fitsTitle: 'Potrivește fiecare exercițiu vocii tale',
    fitsBody: 'Melodiile și exercițiile se mută în zona care ți se potrivește cu adevărat.',
    strainTitle: 'Te ferește de efort',
    strainBody: 'Nu te împingem niciodată spre note care te-ar putea răni — confortul bate impresia.',
    growsTitle: 'Crește odată cu tine',
    growsBody: 'Când registrul tău se lărgește, observăm și îți propunem să-l actualizezi — vei exersa mereu la marginea posibilităților tale.',
  },
  goals: {
    title: 'Ce ai vrea să\nîmbunătățești?',
    subtitle: 'Alege tot ce se potrivește',
    singInTuneDetail: 'Rămâi în ton când cânți piese.',
    hitNotesDetail: 'Auzi mai clar notele și intervalele.',
    feelConfidentDetail: 'Ai încredere în voce și cântă mai liber.',
  },
  level: {
    title: 'Câtă experiență ai la cântat?',
    subtitle: 'Alege varianta care te descrie cel mai bine și îți pregătim cele mai eficiente exerciții.',
    newbieTitle: 'Sunt la început de tot',
    newbieDetail: 'Abia încep.',
    risingStarTitle: 'Cânt de ceva vreme',
    risingStarDetail: 'Știu bazele și am ceva experiență.',
    headlinerTitle: 'Am multă experiență',
    headlinerDetail: 'Cânt de ani de zile.',
    unsureTitle: 'Nu știu sigur',
    unsureDetail: 'Fă un antrenament scurt și afli!',
    startFirst: 'Începe primul exercițiu',
    updateNote: 'Am adăugat exerciții noi! Spune-ne nivelul tău și îți construim un plan nou cu ele.',
  },
  reminder: {
    title: 'Reminder zilnic',
    subtitle: 'Primește notificări ca să-ți\ngrăbești progresul.',
    setTime: 'Setează ora reminderului',
  },
};
