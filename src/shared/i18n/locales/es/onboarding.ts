import type { ManyLocaleShape } from '../../types';
import type { onboarding as en } from '../en/onboarding';

export const onboarding: ManyLocaleShape<typeof en> = {
  welcome: {
    title: 'Mejora tu afinación',
    subtitle: 'Entrena tu oído. Acierta las notas.\nMira tu progreso real.',
    cta: 'Empezar',
  },
  rangeStart: {
    title: 'Descubramos tu\nregistro vocal',
    subtitle: 'Así personalizamos cada ejercicio\ny cuidamos tu voz.',
  },
  results: {
    title: '¡Encontraste tu registro!',
    subtitle: 'Desde ahora, cada ejercicio se ajustará a tu voz.',
    startOver: 'Empezar de nuevo',
    save: 'Guardar y continuar',
  },
  why: {
    title: 'Por qué importa tu registro',
    fitsTitle: 'Adapta cada ejercicio a tu voz',
    fitsBody: 'Las melodías y ejercicios se mueven al registro que de verdad te resulta cómodo.',
    strainTitle: 'Evita que fuerces',
    strainBody: 'Nunca te llevamos a notas que puedan dañarte: la comodidad vale más que impresionar.',
    growsTitle: 'Crece contigo',
    growsBody: 'Cuando tu registro mejore, lo notaremos y te propondremos actualizarlo: seguirás practicando en tu límite.',
  },
  goals: {
    title: '¿Qué te gustaría\nmejorar?',
    subtitle: 'Elige todo lo que quieras',
    singInTuneDetail: 'Mantén la afinación al cantar canciones.',
    hitNotesDetail: 'Oye con más claridad notas e intervalos.',
    feelConfidentDetail: 'Confía en tu voz y canta con más libertad.',
  },
  level: {
    title: '¿Cuánta experiencia tienes cantando?',
    subtitle: 'Elige la opción que más se parezca a ti y prepararemos los ejercicios más útiles.',
    newbieTitle: 'Estoy empezando a cantar',
    newbieDetail: 'Acabo de empezar.',
    risingStarTitle: 'Llevo un tiempo cantando',
    risingStarDetail: 'Sé lo básico y tengo algo de experiencia.',
    headlinerTitle: 'Soy cantante con experiencia',
    headlinerDetail: 'Llevo años cantando.',
    unsureTitle: 'No lo tengo claro',
    unsureDetail: '¡Haz un entrenamiento rápido y lo averiguamos!',
    startFirst: 'Empezar tu primer ejercicio',
    updateNote: '¡Añadimos ejercicios nuevos! Cuéntanos tu nivel y crearemos un plan nuevo con ellos.',
  },
  reminder: {
    title: 'Recordatorio diario',
    subtitle: 'Recibe avisos para avanzar\nmás rápido.',
    setTime: 'Elegir hora del recordatorio',
  },
};
