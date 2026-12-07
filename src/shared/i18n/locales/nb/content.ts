import type { ContentOverlay } from '../../types';

/**
 * Norwegian Bokmål for domain content whose English lives inline in the data files
 * (see `localizeContent`). Keyed `<group>.<id>.<field>`; a missing entry
 * falls back to the English source, and the i18n test checks
 * every id is covered.
 */
export const nbContent: ContentOverlay = {
  // entities/exercise/library.ts (also the melody entries of the learning catalog);
  // songs keep their original title, so they only carry `source`
  exercise: {
    twinkle: {
      source: 'Tradisjonell · fri bruk',
    },
    'mary-lamb': {
      source: 'Tradisjonell · fri bruk',
    },
    'frere-jacques': {
      source: 'Tradisjonell · fri bruk',
    },
    'london-bridge': {
      source: 'Tradisjonell · fri bruk',
    },
    'old-macdonald': {
      source: 'Tradisjonell · fri bruk',
    },
    'baa-baa-black-sheep': {
      source: 'Tradisjonell · fri bruk',
    },
    'yankee-doodle': {
      source: 'Tradisjonell · fri bruk',
    },
    'happy-birthday': {
      source: 'Tradisjonell · fri bruk',
    },
    'three-blind-mice': {
      source: 'Tradisjonell · fri bruk',
    },
    'ode-to-joy': {
      source: 'Beethoven · fri bruk',
    },
    'c-major-scale': {
      title: 'C-durskala',
      source: 'Oppvarming · solfège',
    },
    'major-arpeggio': {
      title: 'Durarpeggio',
      source: 'Oppvarming · treklang',
    },
    'e-minor-scale': {
      title: 'E-mollskala',
      source: 'Oppvarming · naturlig moll',
    },
    'minor-arpeggio': {
      title: 'Mollarpeggio',
      source: 'Oppvarming · treklang',
    },
    'd-dorian-mode': {
      title: 'D dorisk',
      source: 'Modus · moll med forhøyd sekst',
      hint: 'Dorisk er en mollskala med en lys sekst — hør løftet på B.',
    },
    'c-lydian-mode': {
      title: 'C lydisk',
      source: 'Modus · dur med forhøyd kvart',
      hint: 'Den forhøyde kvarten (F#) er hele karakteren — ikke gli ned til F.',
    },
    'g-mixolydian-mode': {
      title: 'G mixolydisk',
      source: 'Modus · dur med senket septim',
      hint: 'Septimen er naturlig — den skal føles uavklart, ikke som om den vil opp.',
    },
    'major-seventh-arpeggio': {
      title: 'Durarpeggio med septim',
      source: 'Jazz · Cmaj7',
      hint: 'Septimen (B) ligger en halvtone under oktaven — sikt like under Do.',
    },
    'minor-seventh-arpeggio': {
      title: 'Mollarpeggio med septim',
      source: 'Jazz · Am7',
    },
    'major-ninth-arpeggio': {
      title: 'Durarpeggio med none',
      source: 'Jazz · utvidet akkord · Cmaj9',
      hint: 'Fem toner opp før du snur — spar på pusten til D.',
    },
    'chromatic-climb': {
      title: 'Kromatisk stigning',
      source: 'Kromatikk · halvtoner',
      hint: 'Halvtoner er lettest å synge for store. Tenk smått.',
    },
    'chromatic-neighbours': {
      title: 'Kromatiske naboer',
      source: 'Kromatikk · over og under',
      hint: 'Forlat tonen og kom rett tilbake — tilbakevendingen må sitte.',
    },
    'agility-triplets': {
      title: 'Hurtige trioler',
      source: 'Smidighet · stigende sekvens',
      hint: 'Fart kommer av avspenning, ikke anstrengelse. Hold kjeven rolig.',
    },
    'melisma-descent': {
      title: 'Fallende melisme',
      source: 'Melisme · én stavelse, mange toner',
      hint: 'Alt dette er ett «Aa». Ikke artikuler på nytt — la tonehøyden gjøre jobben.',
    },
    'riff-turnaround': {
      title: 'Pentatonisk riff',
      source: 'Riff · R&B-turnaround',
    },
    'belt-power-fifths': {
      title: 'Kraftkvinter',
      source: 'Belt · vedvarende høyt register',
      hint: 'Støtt fra ribbeina, ikke halsen. Stopp hvis noe kjennes stramt.',
    },
    'mix-voice-ladder': {
      title: 'Mix-stige',
      source: 'Mix · gjennom overgangen',
      hint: 'Klatre gjennom bruddet uten giring — samme klang over og under.',
    },
    'harmony-thirds': {
      title: 'Terser over',
      source: 'Harmoni · syng overstemmen',
      hint: 'Du synger harmonistemmen; kompet holder melodien under.',
    },
    'lip-trill-five': {
      title: 'Leppetrill, fem toner',
      source: 'Oppvarming · leppetrill',
      hint: 'La leppene flagre løst, som en motorbåt, og bær melodien på den lyden. Hold luften jevn og kjeven avslappet.',
    },
    'humming-five': {
      title: 'Nynning, fem toner',
      source: 'Oppvarming · nynning',
      hint: 'Lukkede lepper, tennene fra hverandre. Nynn mykt og kjenn en summing rundt lepper og nese. Hold det stille, du trenger ikke presse.',
    },
    'lip-trill-slide': {
      title: 'Leppetrill-glid',
      source: 'Oppvarming · leppetrill',
      hint: 'Gli jevnt opp til den høyeste tonen og ned igjen på en leppetrill, som en langsom sirene. La tonehøyden gli uten trinn.',
    },
    'ng-siren': {
      title: 'Sirene på «ng»',
      source: 'Oppvarming · sirene',
      hint: 'Hold «ng» fra slutten av «sing» og gli en oktav opp og ned, som en stille sirene. Hold det lett helt til toppen.',
    },
    'straw-thirds': {
      title: 'Sugerørsterser',
      source: 'Oppvarming · sugerør',
      hint: 'Syng gjennom et sugerør, eller runde leppene som om du hadde ett. Den smale åpningen gjør jobben, så hold lyden liten og lett.',
    },
    'one-long-note': {
      title: 'Én lang tone',
      source: 'Pust · holdt tone',
      hint: 'Pust lavt, ned i magen, og hold så én behagelig tone. Hold den like jevn som en rett linje, fra første øyeblikk til siste.',
    },
    'long-note-steps': {
      title: 'Tre lange toner',
      source: 'Pust · holdte toner',
      hint: 'Ta et rolig pust før hver tone. Treff tonen med en gang og hold den jevn til slutten.',
    },
    'vowel-chain': {
      title: 'Vokalkjede',
      source: 'Pust · én tone, fem vokaler',
      hint: 'Én tone, fem vokaler, ett pust. Bytt vokal bare med tunge og lepper, og hold tonehøyden akkurat der den er.',
    },
    'long-fifth': {
      title: 'Lang kvint',
      source: 'Pust · sprang og hold',
      hint: 'Gå opp til den høyeste tonen og hold den. Bruk samme rolige volum på begge tonene, og la ikke den lange sige ned.',
    },
    'slow-phrase': {
      title: 'Frase på ett pust',
      source: 'Pust · langsom frase på fem toner',
      hint: 'Syng hele frasen på ett pust. Bruk luften jevnt, så siste tone er like stø som den første.',
    },
    'cool-down-sigh': {
      title: 'Fallende sukk',
      source: 'Nedkjøling · nedover',
      hint: 'Syng mykt nedover på «uu», som et avslappet sukk. La hver tone være litt stillere enn den forrige.',
    },
    'cool-down-hum': {
      title: 'Nynneglid ned',
      source: 'Nedkjøling · nynning',
      hint: 'Nynn mykt og gli ned fra den høyeste tonen til den laveste. Hold skuldrene og kjeven løse.',
    },
    'cool-down-trill': {
      title: 'Leppetrill ned',
      source: 'Nedkjøling · leppetrill',
      hint: 'En stille leppetrill ned skalaen til slutt. Da får stemmen lande etter det tyngste arbeidet.',
    },
    'major-five-note': {
      title: 'Durskala med fem toner',
      source: 'Oppvarming · fem toner',
    },
    'minor-five-note': {
      title: 'Mollskala med fem toner',
      source: 'Oppvarming · fem toner',
    },
    'major-triad-short': {
      title: 'Durtreklang',
      source: 'Oppvarming · treklang',
    },
    'minor-triad-short': {
      title: 'Molltreklang',
      source: 'Oppvarming · treklang',
    },
    'fifth-jump': {
      title: 'Kvintsprang',
      source: 'Oppvarming · sprang',
    },
    'octave-jump': {
      title: 'Oktavsprang',
      source: 'Oppvarming · sprang',
      hint: 'Hør den øverste tonen i hodet før du forlater den nederste.',
    },
    'major-pentatonic-scale': {
      title: 'Pentatonisk durskala',
      source: 'Oppvarming · femtoneskala',
    },
    'minor-pentatonic-scale': {
      title: 'Pentatonisk mollskala',
      source: 'Oppvarming · femtoneskala',
    },
    'major-scale-thirds': {
      title: 'Durskala i terser',
      source: 'Oppvarming · brutte terser',
      hint: 'Hvert par hopper over en tone. Hold de små trinnene mellom parene like rene som sprangene.',
    },
    'minor-scale-thirds': {
      title: 'Mollskala i terser',
      source: 'Oppvarming · brutte terser',
    },
    'harmonic-minor-scale': {
      title: 'A harmonisk moll',
      source: 'Skala · moll med forhøyd septim',
      hint: 'Det store trinnet mellom sekst og forhøyd septim gir skalaen farge. Syng det frimodig.',
    },
    'harmonic-minor-thirds': {
      title: 'Harmonisk moll i terser',
      source: 'Skala · brutte terser',
    },
    'melodic-minor-scale': {
      title: 'A melodisk moll',
      source: 'Skala · moll med forhøyd sekst og septim',
    },
    'blues-scale': {
      title: 'Bluesskala i A',
      source: 'Skala · pentatonisk moll med blåtone',
      hint: 'Blåtonen ligger mellom kvarten og kvinten. Len deg inn i den, og gå videre.',
    },
    'whole-tone-scale': {
      title: 'Heltoneskala',
      source: 'Skala · bare helttoner',
      hint: 'Alle trinn er like store, og det finnes ingen hviletone å støtte seg på. Tell hvert ett.',
    },
    'major-pentatonic-thirds': {
      title: 'Pentatoniske hopp',
      source: 'Skala · pentatonisk mønster',
    },
    'minor-pentatonic-thirds': {
      title: 'Pentatoniske mollhopp',
      source: 'Skala · pentatonisk mønster',
    },
    'e-phrygian-mode': {
      title: 'E frygisk',
      source: 'Modus · moll med senket sekund',
      hint: 'Det aller første trinnet er en halvtone. Hold det lite.',
    },
    'b-locrian-mode': {
      title: 'B lokrisk',
      source: 'Modus · senket sekund og kvint',
    },
    'd-dorian-thirds': {
      title: 'Dorisk i terser',
      source: 'Modus · brutte terser',
    },
    'g-mixolydian-thirds': {
      title: 'Mixolydisk i terser',
      source: 'Modus · brutte terser',
    },
    'dominant-seventh-arpeggio': {
      title: 'Dominantseptim-arpeggio',
      source: 'Jazz · G7',
    },
    'half-diminished-arpeggio': {
      title: 'Halvforminsket arpeggio',
      source: 'Jazz · Bm7♭5',
    },
    'diminished-seventh-arpeggio': {
      title: 'Forminsket septim-arpeggio',
      source: 'Jazz · Bdim7',
    },
    'major-sixth-arpeggio': {
      title: 'Durarpeggio med sekst',
      source: 'Jazz · C6',
    },
    'minor-sixth-arpeggio': {
      title: 'Mollarpeggio med sekst',
      source: 'Jazz · Am6',
    },
    'minor-ninth-arpeggio': {
      title: 'Mollarpeggio med none',
      source: 'Jazz · Am9',
    },
    'dominant-ninth-arpeggio': {
      title: 'Dominantnone-arpeggio',
      source: 'Jazz · G9',
    },
    'interval-up-minor-second': {
      title: 'Liten sekund opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-minor-second': {
      title: 'Liten sekund ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-major-second': {
      title: 'Stor sekund opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-major-second': {
      title: 'Stor sekund ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-minor-third': {
      title: 'Liten ters opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-minor-third': {
      title: 'Liten ters ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-major-third': {
      title: 'Stor ters opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-major-third': {
      title: 'Stor ters ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-perfect-fourth': {
      title: 'Ren kvart opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-perfect-fourth': {
      title: 'Ren kvart ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-tritone': {
      title: 'Tritonus opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-tritone': {
      title: 'Tritonus ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-perfect-fifth': {
      title: 'Ren kvint opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-perfect-fifth': {
      title: 'Ren kvint ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-minor-sixth': {
      title: 'Liten sekst opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-minor-sixth': {
      title: 'Liten sekst ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-major-sixth': {
      title: 'Stor sekst opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-major-sixth': {
      title: 'Stor sekst ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-minor-seventh': {
      title: 'Liten septim opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-minor-seventh': {
      title: 'Liten septim ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-major-seventh': {
      title: 'Stor septim opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-major-seventh': {
      title: 'Stor septim ned',
      source: 'Intervaller · nedover',
    },
    'interval-up-octave': {
      title: 'Oktav opp',
      source: 'Intervaller · oppover',
    },
    'interval-down-octave': {
      title: 'Oktav ned',
      source: 'Intervaller · nedover',
    },
    'five-note-run': {
      title: 'Løp på fem toner',
      source: 'Smidighet · rask skala',
      hint: 'Lett og raskt. Tenk på løpet som én bevegelse, ikke ni separate toner.',
    },
    'pentatonic-run': {
      title: 'Pentatonisk løp',
      source: 'Smidighet · riffform',
    },
    'turn-figure': {
      title: 'Dobbeltslag',
      source: 'Smidighet · ornament',
      hint: 'Et dobbeltslag sirkler rundt hovedtonen: over, på, under, på. Hold alle fire jevne.',
    },
    'chromatic-descent': {
      title: 'Kromatisk nedstigning',
      source: 'Kromatikk · halvtoner ned',
      hint: 'På vei ned har halvtonene en tendens til å krympe, og linjen ender for høyt. Ta hver og en helt ut.',
    },
    'belt-octave-call': {
      title: 'Oktavrop',
      source: 'Belt · sprang til holdt tone',
      hint: 'Rop den øverste tonen som til en person på andre siden av gaten, støttet fra ribbeina. Stopp hvis halsen strammer seg.',
    },
    'harmony-sixths': {
      title: 'Sekster over',
      source: 'Harmoni · syng overstemmen',
      hint: 'Du synger en sekst over melodien. Hold din egen linje mens den andre beveger seg.',
    },
    'harmony-thirds-below': {
      title: 'Terser under',
      source: 'Harmoni · syng understemmen',
      hint: 'Understemmen er vanskeligere å høre enn overstemmen. Fortsett å lytte til deg selv.',
    },
  },

  // entities/exercise/categories.ts
  exerciseCategory: {
    warmup: { label: 'Skalaer, arpeggioer og oppvarming', tagline: 'Dur- og mollskalaer, treklanger og myke omfangsåpnere.' },
    melody: { label: 'Melodier', tagline: 'Hele melodier for å øve tonetreff og rytme sammen.' },
    modes: { label: 'Modus', tagline: 'Dorisk, lydisk og mixolydisk — fargene utenfor dur og moll.' },
    jazz: { label: 'Jazz og utvidede akkorder', tagline: 'Septimer, noner og arpeggioene som får jazzlinjer til å sitte.' },
    chromatic: { label: 'Kromatiske øvelser', tagline: 'Halvtonepresisjon — de vanskeligste intervallene å treffe rent.' },
    agility: { label: 'Smidighet, løp og melismer', tagline: 'Raske passasjer, riff og løp som bygger en smidig stemme.' },
    belt: { label: 'Belt og mixstemme', tagline: 'Kraft i det høye registeret og en myk vei gjennom bruddet.' },
    harmony: { label: 'Harmoni', tagline: 'Hold din linje mens en annen stemme beveger seg mot den.' },
    sovt: { label: 'Leppetriller og nynning', tagline: 'Myke lyder som vekker stemmen uten anstrengelse.' },
    sustain: { label: 'Lange toner og pust', tagline: 'Hold en tone stødig og få ett pust til å vare.' },
    cooldown: { label: 'Nedkjøling', tagline: 'Myke, fallende lyder for å avslutte avslappet.' },
    scales: { label: 'Avanserte skalaer', tagline: 'Harmonisk og melodisk moll, blues, heltone og pentatoniske mønstre.' },
    intervals: { label: 'Intervaller', tagline: 'Alle intervaller fra halvtone til oktav, opp og ned.' },
  },

  // features/ear-training/model/definitions.ts + the ear drills of the learning catalog
  earExercise: {
    'note-echo': { title: 'Ekko av tonen', tagline: 'Hør en tone og syng den tilbake i din egen oktav.' },
    'chord-tones': { title: 'Akkordtoner', tagline: 'Hør en akkord og syng hver tone i den.' },
    'melody-echo': { title: 'Ekko av melodien', tagline: 'Hør en kort frase og syng den rett tilbake.' },
    'pitch-memory': { title: 'Tonehukommelse', tagline: 'Hør én tone, hold den i hodet og syng den etter tidtakeren.' },
    'echo-interval': { title: 'Ekko av intervallet', tagline: 'Hør to toner sammen og syng samme intervall tilbake.' },
    'sing-interval': { title: 'Syng intervallet', tagline: 'Hør et intervall og syng måltonen fra hukommelsen.' },
    'finish-melody': { title: 'Fullfør melodien', tagline: 'Frasen stopper én tone for tidlig — syng tonen som løser den opp.' },
    'major-minor': { title: 'Dur eller moll?', tagline: 'Hør en akkord og si om den er dur eller moll. Bare lytting — ingen sang.' },
    'odd-one-out': { title: 'Finn den ulike', tagline: 'Tre lyder — to er like, én er annerledes. Hvilken?' },
  },

  // features/subscription/model/plans.ts
  plan: {
    weekly: { name: 'Ukentlig' },
    monthly: { name: 'Månedlig' },
    yearly: { name: 'Årlig' },
  },

  // features/subscription/model/benefits.ts (keyed by PremiumFeature)
  premiumBenefit: {
    'ai-session-feedback': {
      title: 'Personlig tilbakemelding',
      detail: 'Etter hver økt: hva som fungerte, hva som ikke gjorde det, og hvorfor — aldri generell ros.',
    },
    'adaptive-lessons': {
      title: 'Daglige tilpassede leksjoner',
      detail: 'En leksjon som bygges på nytt hver morgen ut fra din egen ferdighetsprofil, og utvikler seg når du blir bedre.',
    },
    'smart-recommendations': {
      title: 'Personlige øvingsplaner',
      detail: 'Øvelser valgt ut fra historikken din, med forklaring på hvorfor hver ble valgt.',
    },
    'weak-spot-training': {
      title: 'Trening på svake punkter',
      detail: 'Øvelser laget av nøyaktig de intervallene, tonene og overgangene du stadig bommer på.',
    },
    'attempt-comparison': {
      title: 'Sammenligning av prestasjon',
      detail: 'Se hvordan du synger med guiden og på egen hånd — treff, stabilitet og rytme.',
    },
    'advanced-library': {
      title: 'Avanserte øvelser',
      detail: 'Modus, jazzarpeggioer, kromatikk, løp, belt og mixstemme.',
    },
    'unlimited-instrumental-uploads': {
      title: 'Ubegrenset med instrumentaler',
      detail: 'Last opp så mange komp du vil — gratis dekker de 3 første.',
    },
  },

  // features/learning/lib/skillTree.ts
  skillTree: {
    'pitch-1': { title: 'Ekko av tonen' },
    'pitch-2': { title: 'Ren skala' },
    'pitch-3': { title: 'Kort tonehukommelse' },
    'pitch-4': { title: 'Lang tonehukommelse' },
    'intervals-1': { title: 'Gjenkjenn intervallet' },
    'intervals-1b': { title: 'Ekko av intervallet' },
    'intervals-2': { title: 'Syng enkle intervaller' },
    'intervals-3': { title: 'Større intervaller' },
    'intervals-4': { title: 'Alle intervaller, begge veier' },
    'chords-1': { title: 'Dur eller moll?' },
    'chords-2': { title: 'Gjenkjenn akkorden' },
    'chords-3': { title: 'Syng akkordtoner' },
    'chords-4': { title: 'Sammensatte akkorder' },
    'melody-2': { title: 'Ekko av korte fraser' },
    'melody-3': { title: 'Syng en hel sang' },
    'melody-4': { title: 'Ekko av lange fraser' },
    'rhythm-1': { title: 'Jevn, enkel sang' },
    'rhythm-2': { title: 'Lengre fraser i takt' },
    'rhythm-3': { title: 'Blandede notelengder' },
    'tonality-1': { title: 'Gjenkjenn skalaen' },
    'tonality-2': { title: 'Fullfør melodien' },
    'tonality-3': { title: 'Mollfarger' },
    'voice-1': { title: 'Durarpeggio' },
    'voice-2': { title: 'Mollskala, stødig' },
    'voice-3': { title: 'Mollarpeggio' },
    'memory-1': { title: 'Husk én tone' },
    'memory-2': { title: 'Husk en frase' },
    'memory-3': { title: 'Ett minutt hukommelse' },
    'memory-4': { title: 'Lange fraser fra hukommelsen' },
    'sight-1': { title: 'Skala fra notelinjene' },
    'sight-2': { title: 'Første sang fra noter' },
    'sight-3': { title: 'Les en klassiker' },
    'sight-4': { title: 'Lengre lesninger' },
    'perform-1': { title: 'Puss på et stykke' },
    'perform-2': { title: 'Behersk intervallene' },
    'perform-3': { title: 'Full akkordkontroll' },
  },
};
