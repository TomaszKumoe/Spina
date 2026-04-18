export const darkColors = {
  bg:       '#0F0508',
  bg1:      '#1C0A14',
  bg2:      '#2A0D1C',
  surface:  '#1e1118',
  surface2: '#2a1820',
  border:   '#3a2030',
  text:     '#F0E6D0',
  muted:    '#7a6070',
  bone:     '#E8D5B5',
  green:    '#00cc55',
  greenLt:  '#3DDB7A',
  red:      '#cc2200',
  amber:    '#FFAA44',
  blue:     '#4a9ee8',
  gold:     '#ffcc00',
  purple:   '#b060ff',
};

export const lightColors = {
  bg:       '#FDF6EE',
  bg1:      '#F5ECE0',
  bg2:      '#EDE0D4',
  surface:  '#FFFFFF',
  surface2: '#F5EAE0',
  border:   '#E4D0C4',
  text:     '#1A0810',
  muted:    '#9A7888',
  bone:     '#5A3040',
  green:    '#009940',
  greenLt:  '#00BB55',
  red:      '#cc2200',
  amber:    '#C07800',
  blue:     '#1A6EB8',
  gold:     '#AA8000',
  purple:   '#7030CF',
};

// Domyślny eksport – używany przez stary import `import { C } from '../theme/colors'`
// (zostaje ciemny, żeby niezmienione ekrany nie wysypały stylesheetu)
export const C = darkColors;
