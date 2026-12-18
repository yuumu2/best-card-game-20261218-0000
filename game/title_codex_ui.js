import { panel, write } from './card_renderer.js';
import { control, drawStats } from './hud_renderer.js';
import { lamps, starterLamps } from './lamp_lenses.js';
import { suits, suitRole } from './suit_tokens.js';
import { playerBlueprints } from './cards_player.js';
import { foeBlueprints } from './cards_foe.js';
import { foes } from './foe_roster.js';
import { seals } from './convergence_seals.js';
import { effectLine } from './optical_primitives.js';
import { census } from './content_census.js';

export function drawTitle(ctx, state) {
  write(ctx, 'REFRACT', 640, 56, { face: 'Georgia', size: 91, align: 'center', color: '#fff0cc' });
  write(ctx, 'BEND, SPLIT & HIJACK LIGHT', 640, 110, { size: 17, align: 'center', color: '#b6eaff' });
  panel(ctx, 100, 573, 1080, 118, '#101b2c', '#465970');
  write(ctx, 'SOURCE LAMP', 119, 587, { size: 12, color: '#a5bacd' });
  write(ctx, '36 FOES ACROSS THREE ACTS', 1153, 587, { size: 12, align: 'right', color: '#a5bacd' });
  ['I  •  THE KILN','II  •  THE GALLERY','III  •  THE MERIDIAN'].forEach((label, i) => {
    panel(ctx, 688 + i * 158, 605, 150, 45, '#18263a', '#3d536c', 4);
    write(ctx, label, 763 + i * 158, 628, { size: 12, color: '#c8def0', align: 'center' });
  });
  drawStats(ctx, state, 1152, 671);
}

export function titleControls(parent, state, actions) {
  control(parent, 'START RUN', 457, 123, 167, 36, actions.start, { primary: true });
  control(parent, `CODEX: ${census.forms} FORMS`, 635, 123, 188, 36, actions.codex);
  starterLamps.forEach((lamp, i) => {
    const suit = suits[lamp.suit];
    const button = control(parent, `${suit.glyph} ${lamp.name.toUpperCase()} / ${lamp.lumens} LM`, 118 + i * 187, 605, 178, 45, () => actions.lamp(lamp));
    button.classList.add('lamp-chip');
    button.style.borderColor = state.lamp === lamp ? suit.color : '#42556a';
    button.style.color = suit.color;
    button.setAttribute('aria-pressed', String(state.lamp === lamp));
  });
}

export function openCodex(root, close) {
  root.hidden = false;
  const header = document.createElement('header');
  const heading = document.createElement('h2');
  heading.textContent = 'Optical Codex';
  const done = document.createElement('button');
  done.textContent = 'CLOSE';
  done.onclick = close;
  header.append(heading, done);
  const nav = document.createElement('nav');
  const article = document.createElement('article');
  const describe = ({ name, suit, tier, cracked, ports, tolerance, ...effect }) => ({ name: `${name} · ${cracked ? 'Cracked' : ['','I','II','III'][tier]}`, suit,
    line: `${effectLine({ ports, ...effect })} · ${ports.join('/')} · TOL ${tolerance}` });
  const pages = {
    'PLAYER · 240': playerBlueprints.flatMap(({ forms }) => forms.map(describe)),
    'FOE · 96': foeBlueprints.flatMap(({ forms }) => forms.map((form, i) => ({ ...describe(form), name: `${form.name} · ${i ? 'Crowned' : 'Standard'}` }))),
    'LAMPS · 12': lamps.map((lamp) => ({ ...lamp, line: `${lamp.lumens} lumens · ${lamp.flux} Flux` })),
    'SEALS · 7': seals.map((seal) => ({ ...seal, line: `${seal.suits.join(' / ') || 'Any crossing'} · +${seal.lumens} lumens${seal.guard ? ` · +${seal.guard} Guard` : ''}${seal.kiln ? ` · +${seal.kiln} Kiln` : ''}${seal.flux ? ` · +${seal.flux} Flux` : ''}` })),
    'ROSTER · 36': foes.map((foe) => ({ ...foe, line: `Act ${foe.act} · ${foe.rank} · ${foe.hp} HP · ${foe.passive.detail}` })),
  };
  function show(items) {
    article.replaceChildren(...items.map(({ name, suit, line }) => {
      const entry = document.createElement('section');
      entry.className = 'entry';
      const title = document.createElement('strong');
      const token = suits[suit];
      if (token) {
        entry.style.setProperty('--accent', token.color);
        entry.title = suitRole[suit];
      }
      title.textContent = `${token ? `${token.glyph} ` : ''}${name}`;
      const copy = document.createElement('p');
      copy.textContent = line;
      entry.append(title, copy);
      return entry;
    }));
  }
  for (const [label, items] of Object.entries(pages)) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(!nav.children.length));
    button.onclick = () => {
      for (const tab of nav.children) tab.setAttribute('aria-pressed', String(tab === button));
      show(items);
    };
    nav.append(button);
  }
  root.replaceChildren(header, nav, article);
  show(Object.values(pages)[0]);
  done.focus();
}
