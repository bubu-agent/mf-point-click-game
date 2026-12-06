// What the player sees on top of the painted scene: the dialogue bar, the
// inventory strip with its two objects, hover labels, and the title and win
// screens. All of it is drawn on the same canvas, so a screenshot shows the
// whole game at a glance.
import { HOTSPOTS, ITEMS, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { inventoryItems, visibleDialogueText } from './state.js';
import { drawPip, paintBakery, roundRect } from './scene.js';

/** Inventory strip geometry, shared with input.js hit-testing. */
export function inventoryStripGeometry() {
  const slot = 64;
  const gap = 14;
  const width = slot * 2 + gap + 24;
  const x = (STAGE_WIDTH - width) / 2;
  const y = STAGE_HEIGHT - 76;
  return { x, y, slot, gap, width, height: slot + 12 };
}

export function inventorySlotRect(index) {
  const g = inventoryStripGeometry();
  return { x: g.x + 12 + index * (g.slot + g.gap), y: g.y + 6, w: g.slot, h: g.slot };
}

/** Draw one frame: scene, Pip, hover label, dialogue, inventory, overlays. */
export function drawGame(ctx, state, now) {
  paintBakery(ctx, state);
  drawPip(ctx, state, state.pipX, state.pipY);
  drawDialogueBar(ctx, state, now);
  drawHoverLabel(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  if (state.screen === 'win') drawWinScreen(ctx, state);
}

function drawHoverLabel(ctx, state) {
  if (state.screen !== 'play' || !state.hoveredHotspot) return;
  const h = HOTSPOTS.find((spot) => spot.id === state.hoveredHotspot);
  if (!h) return;
  const label = state.selectedItem
    ? `Use ${ITEMS[state.selectedItem].name} on ${h.label}`
    : h.hint;
  ctx.font = '600 17px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), STAGE_WIDTH - w - 8);
  const y = Math.max(h.y - 40, 8);
  ctx.fillStyle = 'rgba(20,16,28,0.88)';
  roundRect(ctx, x, y, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 16);
}

function drawDialogueBar(ctx, state, now) {
  const d = state.dialogue;
  if (!d || state.screen === 'title') return;
  // The bar sits at the top, so Pip, Marla and the whole scene stay visible
  // below it — a bottom bar would hide Pip behind it whenever anyone speaks.
  const barX = 90;
  const barY = 12;
  const barW = STAGE_WIDTH - 180;
  const barH = 104;
  ctx.fillStyle = 'rgba(18,14,28,0.92)';
  roundRect(ctx, barX, barY, barW, barH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.font = '700 17px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, barX + 24, barY + 30);
  // The line, wrapped, typewriter-revealed.
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f7ead0';
  const text = visibleDialogueText(state, now);
  const lines = wrapText(ctx, text, barW - 48);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, barX + 24, barY + 60 + i * 26);
  });
  // "Click to continue" hint once the line is fully typed.
  if (state.typedChars >= d.text.length) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = 'rgba(247,234,208,0.65)';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', barX + barW - 18, barY + barH - 12);
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawInventoryStrip(ctx, state) {
  const g = inventoryStripGeometry();
  ctx.fillStyle = 'rgba(18,14,28,0.88)';
  roundRect(ctx, g.x, g.y, g.width, g.height, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.7)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const items = inventoryItems(state);
  items.forEach((item, i) => {
    const r = inventorySlotRect(i);
    const selected = state.selectedItem === item.id;
    const hovered = state.hoveredItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255,179,71,0.35)' : hovered ? 'rgba(255,217,138,0.18)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb347' : 'rgba(255,217,138,0.45)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, item.id, r.x + r.w / 2, r.y + r.h / 2 - 6);
    ctx.font = '600 11px Georgia, serif';
    ctx.fillStyle = '#f7ead0';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 6);
  });
  // "Inventory" caption to the left of the strip, and the selected hint.
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.65)';
  ctx.textAlign = 'right';
  ctx.fillText('Pockets:', g.x - 12, g.y + g.height / 2 + 5);
  if (state.selectedItem) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(`Holding ${ITEMS[state.selectedItem].name} — click a hotspot to use it`, g.x + g.width + 12, g.y + g.height / 2 + 5);
  }
}

/** The little painted icons for each carried object. */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  switch (id) {
    case 'brass-key':
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-6, -4, 8, 0, Math.PI * 2);
      ctx.moveTo(2, 2);
      ctx.lineTo(14, 14);
      ctx.moveTo(10, 8);
      ctx.lineTo(14, 6);
      ctx.stroke();
      break;
    case 'moonlight-jar':
      ctx.fillStyle = 'rgba(220,230,255,0.35)';
      roundRect(ctx, -11, -14, 22, 28, 6);
      ctx.fill();
      ctx.strokeStyle = '#cdd8f0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(-8, -18, 16, 5);
      break;
    case 'glowing-jar':
      ctx.fillStyle = 'rgba(255,240,180,0.9)';
      roundRect(ctx, -11, -14, 22, 28, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fffbe8';
      ellipse(ctx, 0, 0, 5, 6);
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(-8, -18, 16, 5);
      break;
    case 'sunseed-oil':
      ctx.fillStyle = 'rgba(232,182,76,0.9)';
      ctx.beginPath();
      ctx.moveTo(-7, -14);
      ctx.quadraticCurveTo(-14, 2, -11, 12);
      ctx.lineTo(11, 12);
      ctx.quadraticCurveTo(14, 2, 7, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1e';
      ctx.fillRect(-4, -18, 8, 6);
      break;
    case 'empty-bottle':
      ctx.fillStyle = 'rgba(200,180,150,0.35)';
      ctx.beginPath();
      ctx.moveTo(-6, -14);
      ctx.quadraticCurveTo(-12, 2, -10, 12);
      ctx.lineTo(10, 12);
      ctx.quadraticCurveTo(12, 2, 6, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9b896';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#5d3a1e';
      ctx.fillRect(-4, -18, 8, 6);
      break;
    case 'empty-jar':
      ctx.fillStyle = 'rgba(220,230,255,0.25)';
      roundRect(ctx, -11, -14, 22, 28, 6);
      ctx.fill();
      ctx.strokeStyle = '#cdd8f0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(-8, -18, 16, 5);
      break;
    default:
      break;
  }
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTitleScreen(ctx, state) {
  ctx.fillStyle = 'rgba(12,10,24,0.55)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = 'rgba(18,14,28,0.94)';
  roundRect(ctx, 290, 150, 700, 330, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('Pip & the Moonlight', 640, 232);
  ctx.fillText('Bakery', 640, 284);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A tiny point & click tale', 640, 326);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The oven has gone cold, and dawn is coming.', 640, 372);
  ctx.fillText('Help Pip light it before the festival loaf is due.', 640, 400);
  const blink = 0.6 + Math.sin(state.moth * 5) * 0.4;
  ctx.fillStyle = `rgba(255,217,138,${blink})`;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Click anywhere to begin', 640, 452);
}

function drawWinScreen(ctx, state) {
  // A banner across the top, so the blazing oven, Marla and Pip stay visible
  // below it instead of hiding behind a panel.
  ctx.fillStyle = 'rgba(12,10,24,0.45)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.fillStyle = 'rgba(24,16,8,0.94)';
  roundRect(ctx, 290, 130, 700, 210, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('The oven roars to life!', 640, 192);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Moonlight caught the oil, the oven is warm,', 640, 234);
  ctx.fillText('and the festival loaf is saved.', 640, 262);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.8)';
  ctx.fillText(`Solved in ${state.steps} steps — Pip, master of moonlight.`, 640, 298);
  const blink = 0.6 + Math.sin(state.moth * 5) * 0.4;
  ctx.fillStyle = `rgba(255,217,138,${blink})`;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 326);
}
