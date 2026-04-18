import React from 'react';
import Svg, { G, Ellipse, Rect, Path, Circle, Polyline, Text as SvgText } from 'react-native-svg';
import { COL, LC } from './lessonTheme';

export function OrganShape({ name, cx, cy, sc = 1, op = 0.88 }) {
  const col = COL[name] || '#888';

  const shapes = {
    'Usta': (
      <G>
        <Ellipse rx={18 * sc} ry={9 * sc} fill={col} opacity={op} />
        <Path d={`M${-13*sc},0 Q${-7*sc},${-4*sc} 0,${-3*sc} Q${7*sc},${-4*sc} ${13*sc},0`}
          fill="none" stroke={col} strokeWidth={2 * sc} opacity={Math.min(1, op + 0.1)} />
        <Path d={`M${-13*sc},0 Q${-7*sc},${5*sc} 0,${4*sc} Q${7*sc},${5*sc} ${13*sc},0`}
          fill="none" stroke={col} strokeWidth={2 * sc} opacity={Math.min(1, op + 0.1)} />
      </G>
    ),
    'Przełyk': (
      <G>
        <Rect x={-4 * sc} y={-20 * sc} width={8 * sc} height={40 * sc} rx={4 * sc} fill={col} opacity={op} />
        <Ellipse cy={-12 * sc} rx={5 * sc} ry={1.5 * sc} fill="none" stroke={col} strokeWidth={sc} opacity={op * 0.55} />
        <Ellipse cy={0} rx={5 * sc} ry={1.5 * sc} fill="none" stroke={col} strokeWidth={sc} opacity={op * 0.55} />
        <Ellipse cy={12 * sc} rx={5 * sc} ry={1.5 * sc} fill="none" stroke={col} strokeWidth={sc} opacity={op * 0.55} />
      </G>
    ),
    'Żołądek': (
      <G>
        <Path d={`M${-3*sc},${-18*sc} Q${-18*sc},${-14*sc} ${-20*sc},0 Q${-22*sc},${14*sc} ${-10*sc},${20*sc} Q0,${25*sc} ${10*sc},${18*sc} Q${20*sc},${10*sc} ${18*sc},${-3*sc} Q${16*sc},${-14*sc} ${7*sc},${-18*sc} Q${3*sc},${-20*sc} ${-3*sc},${-18*sc}Z`}
          fill={col} opacity={op} />
      </G>
    ),
    'Jelito cienkie': (
      <G>
        <Path d={`M${-14*sc},${-14*sc} Q${-7*sc},${-18*sc} 0,${-12*sc} Q${8*sc},${-7*sc} ${5*sc},0 Q${2*sc},${7*sc} ${-6*sc},${5*sc} Q${-14*sc},${3*sc} ${-12*sc},${11*sc} Q${-10*sc},${18*sc} ${-2*sc},${16*sc} Q${6*sc},${14*sc} ${10*sc},${9*sc}`}
          fill="none" stroke={col} strokeWidth={3.5 * sc} strokeLinecap="round" opacity={op} />
      </G>
    ),
    'Jelito grube': (
      <G>
        <Path d={`M${-20*sc},${-14*sc} L${-20*sc},${12*sc} Q${-20*sc},${20*sc} ${-12*sc},${20*sc} L${12*sc},${20*sc} Q${20*sc},${20*sc} ${20*sc},${12*sc} L${20*sc},${-14*sc}`}
          fill="none" stroke={col} strokeWidth={5.5 * sc} strokeLinecap="round" opacity={op} />
      </G>
    ),
  };

  return (
    <G transform={`translate(${cx},${cy})`}>
      {shapes[name] || null}
    </G>
  );
}

export function OrganHero({ name, size = 170 }) {
  const col = COL[name] || '#888';
  const sc = (size / 50) * 0.52;
  return (
    <Svg width={size} height={size} viewBox="0 0 50 50">
      <Circle cx={25} cy={25} r={24} fill={col + '18'} />
      <OrganShape name={name} cx={25} cy={25} sc={sc} />
    </Svg>
  );
}

export function OIco({ name, size = 32 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 50 50">
      <Circle cx={25} cy={25} r={24} fill={COL[name] + '18' || '#88818'} />
      <OrganShape name={name} cx={25} cy={25} sc={0.52} />
    </Svg>
  );
}

export function BodySvg({ organs, hl, placed, dt, onTap }) {
  const pos = {
    'Usta': { x: 100, y: 38 }, 'Przełyk': { x: 100, y: 88 },
    'Żołądek': { x: 80, y: 148 }, 'Jelito cienkie': { x: 100, y: 205 },
    'Jelito grube': { x: 100, y: 258 },
  };
  return (
    <Svg width="100%" height={300} viewBox="0 0 200 295">
      <Ellipse cx={100} cy={26} rx={22} ry={22} fill="rgba(240,230,208,0.025)" />
      <Rect x={75} y={46} width={50} height={120} rx={16} fill="rgba(240,230,208,0.015)" />
      {organs.map(n => {
        const p = pos[n]; if (!p) return null;
        const col = COL[n] || '#888';
        const isHl = hl === n, isPl = placed && placed.includes(n), isDt = dt === n;
        const sc = 0.95;
        return (
          <G key={n} onPress={() => onTap && onTap(n)}>
            {isHl && <Circle cx={p.x} cy={p.y} r={22 * sc} fill={LC.green} opacity={0.15} />}
            {isDt && <Circle cx={p.x} cy={p.y} r={22 * sc} fill="none" stroke={LC.blue} strokeWidth={2} strokeDasharray="5 3" opacity={0.5} />}
            {isPl && <Circle cx={p.x} cy={p.y} r={22 * sc} fill="none" stroke={col} strokeWidth={2} opacity={0.6} />}
            <OrganShape name={n} cx={p.x} cy={p.y} sc={sc} op={isHl ? 0.95 : isPl ? 0.7 : isDt ? 0.3 : 0.4} />
            {(isHl || isPl) && (
              <SvgText x={p.x} y={p.y + 26 * sc} textAnchor="middle"
                fill={isHl ? LC.green : LC.bone} fontSize={7} fontWeight="700">
                {n}
              </SvgText>
            )}
          </G>
        );
      })}
    </Svg>
  );
}
