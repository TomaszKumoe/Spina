import { ALL5 } from './lessonTheme';

export const BASE_L1A = [
  { t: 'IDENTIFY', w: 'Usta' },
  { t: 'TAP', p: 'Znajdź usta na ciele', tgt: 'Usta', o: ALL5 },
  { t: 'IDENTIFY', w: 'Przełyk' },
  { t: 'FUNC1', p: 'Co robią usta?', org: 'Usta', ok: 'Żują i rozdrabniają jedzenie', no: ['Przenoszą jedzenie w dół', 'Rozkładają kwasem'] },
  { t: 'WRITE', p: 'Napisz nazwę tego organu', org: 'Usta', answer: 'Usta' },
  { t: 'TAP', p: 'Znajdź przełyk na ciele', tgt: 'Przełyk', o: ALL5 },
  { t: 'ORD', p: 'Ułóż drogę jedzenia', items: ['Usta', 'Przełyk'], ok: ['Usta', 'Przełyk'] },
  { t: 'ELIM', p: 'Który organ NIE przenosi jedzenia?', ok: 'Usta', no: ['Przełyk'], why: 'Usta żują — ale nie przenoszą. Przenosi przełyk.' },
  { t: 'MATCH', p: 'Połącz obraz z nazwą', pairs: ['Usta', 'Przełyk'] },
  { t: 'FUNC1', p: 'Co gdyby przełyk nie działał?', ok: 'Jedzenie nie trafi do żołądka', no: ['Nie mógłbyś żuć', 'Krew się zatrzyma'], why: 'Przełyk transportuje jedzenie w dół. Bez niego — zostaje w gardle.' },
];

export const BASE_L1B = [
  { t: 'IDENTIFY', w: 'Żołądek' },
  { t: 'TAP', p: 'Znajdź żołądek na ciele', tgt: 'Żołądek', o: ALL5 },
  { t: 'FUNC1', p: 'Co robi żołądek?', org: 'Żołądek', ok: 'Rozkłada jedzenie kwasem', no: ['Żuje jedzenie', 'Przenosi w dół'] },
  { t: 'WRITE', p: 'Napisz nazwę tego organu', org: 'Przełyk', answer: 'Przełyk' },
  { t: 'ORD', p: 'Ułóż drogę jedzenia', items: ['Żołądek', 'Usta', 'Przełyk'], ok: ['Usta', 'Przełyk', 'Żołądek'] },
  { t: 'ELIM', p: 'Który NIE rozkłada jedzenia?', ok: 'Przełyk', no: ['Żołądek'], why: 'Przełyk tylko przenosi. Rozkłada żołądek.' },
  { t: 'FUNC3', p: 'Połącz organ z funkcją', data: [{ o: 'Usta', f: 'Żują jedzenie' }, { o: 'Przełyk', f: 'Przenosi w dół' }, { o: 'Żołądek', f: 'Rozkłada kwasem' }] },
  { t: 'FUNC1', p: 'Co gdyby żołądek nie miał kwasu?', ok: 'Jedzenie nie zostanie rozłożone', no: ['Nie mógłbyś jeść', 'Kości się złamią'], why: 'Bez kwasu żołądek nie trawi. Składniki nie trafią do ciała.' },
  { t: 'WRITE', p: 'Napisz nazwę tego organu', org: 'Żołądek', answer: 'Żołądek' },
];
