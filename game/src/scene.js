// The painted bakery: one night-time scene drawn with canvas shapes and
// gradients — a moonlit window, the pantry door, the dough table where Marla
// stands, and the great cold oven. Nothing is loaded from a file; the whole
// picture is painted here, every frame.
import { FLOOR_Y, HOTSPOTS, PALETTE, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';

/** Rounded-rectangle path, for doors, loaves and panels. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The whole scene, in order: wall, window, pantry, shelves, table, Marla, oven, floor, lamps. */
export function paintBakery(ctx, state) {
  paintWall(ctx);
  paintWindow(ctx, state);
  paintPantry(ctx, state);
  paintShelves(ctx);
  paintDoughTable(ctx, state);
  drawMarla(ctx, state);
  paintOven(ctx, state);
  paintFloor(ctx);
  paintLamps(ctx, state);
  paintHotspotGlints(ctx, state);
  paintVignette(ctx);
}

function paintWall(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE_WIDTH, FLOOR_Y);
  // Wainscot line where wall meets floor.
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(0, FLOOR_Y - 6, STAGE_WIDTH, 6);
}

function paintFloor(ctx) {
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_HEIGHT);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, STAGE_WIDTH, STAGE_HEIGHT - FLOOR_Y);
  // Plank seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 34; y < STAGE_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_WIDTH, y);
    ctx.stroke();
  }
  // Warm pool of light under the oven when it burns.
  ctx.fillStyle = 'rgba(255,179,71,0.10)';
  ctx.fillRect(860, FLOOR_Y, 380, STAGE_HEIGHT - FLOOR_Y);
}

function paintWindow(ctx, state) {
  // Arched window frame.
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(60, 300);
  ctx.lineTo(60, 130);
  ctx.quadraticCurveTo(160, 50, 260, 130);
  ctx.lineTo(260, 300);
  ctx.closePath();
  ctx.fill();
  // Night sky inside.
  const sky = ctx.createLinearGradient(0, 70, 0, 300);
  sky.addColorStop(0, '#0d1530');
  sky.addColorStop(1, '#2c3a6e');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.moveTo(74, 296);
  ctx.lineTo(74, 136);
  ctx.quadraticCurveTo(160, 66, 246, 136);
  ctx.lineTo(246, 296);
  ctx.closePath();
  ctx.fill();
  // Stars.
  ctx.fillStyle = '#fff8dd';
  const stars = [[100, 120, 2], [140, 100, 1.5], [200, 110, 2], [220, 160, 1.5], [110, 180, 1.5], [180, 200, 1.5], [230, 220, 2]];
  for (const [x, y, r] of stars) ellipse(ctx, x, y, r, r);
  // The fat moon.
  const moon = ctx.createRadialGradient(190, 150, 6, 190, 150, 46);
  moon.addColorStop(0, '#fffbe8');
  moon.addColorStop(0.7, PALETTE.moon);
  moon.addColorStop(1, 'rgba(246,236,210,0)');
  ctx.fillStyle = moon;
  ellipse(ctx, 190, 150, 46, 46);
  ctx.fillStyle = 'rgba(200,180,140,0.5)';
  ellipse(ctx, 180, 140, 6, 5);
  ellipse(ctx, 202, 162, 4, 4);
  // Hills below the moon.
  ctx.fillStyle = '#16203c';
  ctx.beginPath();
  ctx.moveTo(74, 296);
  ctx.quadraticCurveTo(130, 250, 180, 288);
  ctx.quadraticCurveTo(220, 262, 246, 296);
  ctx.closePath();
  ctx.fill();
  // Window crossbars and sill.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(160, 66);
  ctx.lineTo(160, 296);
  ctx.moveTo(74, 190);
  ctx.lineTo(246, 190);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodLight;
  roundRect(ctx, 52, 296, 216, 16, 6);
  ctx.fill();
  // The moon-moth, fluttering by the glass.
  const mothX = 150 + Math.sin(state.moth * Math.PI * 2) * 26;
  const mothY = 210 + Math.cos(state.moth * Math.PI * 4) * 10;
  ctx.fillStyle = 'rgba(240,230,200,0.9)';
  ctx.save();
  ctx.translate(mothX, mothY);
  ctx.rotate(Math.sin(state.moth * Math.PI * 6) * 0.3);
  ellipse(ctx, -6, 0, 7, 4);
  ellipse(ctx, 6, 0, 7, 4);
  ctx.restore();
  ctx.fillStyle = '#5a4632';
  ellipse(ctx, mothX, mothY, 3, 5);
  // Moonlight shaft across the floor when the jar is full.
  if (state.jarFilled || state.ovenLit) {
    const shaft = ctx.createLinearGradient(160, 300, 320, 640);
    shaft.addColorStop(0, 'rgba(246,236,210,0.16)');
    shaft.addColorStop(1, 'rgba(246,236,210,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(120, 300);
    ctx.lineTo(210, 300);
    ctx.lineTo(360, 640);
    ctx.lineTo(180, 640);
    ctx.closePath();
    ctx.fill();
  }
}

function paintPantry(ctx, state) {
  // Door frame and door.
  ctx.fillStyle = '#3a2412';
  roundRect(ctx, 312, 192, 166, 376, 10);
  ctx.fill();
  const door = ctx.createLinearGradient(320, 200, 470, 200);
  door.addColorStop(0, '#9c6b3f');
  door.addColorStop(1, '#7a4e26');
  ctx.fillStyle = door;
  roundRect(ctx, 320, 200, 150, 360, 8);
  ctx.fill();
  // Door planks and panels.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(395, 200);
  ctx.lineTo(395, 560);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(336, 224, 118, 130);
  ctx.strokeRect(336, 390, 118, 130);
  // Brass knob and hinges.
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(322, 240, 10, 26);
  ctx.fillRect(322, 500, 10, 26);
  ctx.fillStyle = '#e8b64c';
  ellipse(ctx, 452, 380, 9, 9);
  // Open: a warm crack and jars inside.
  if (state.pantryOpen) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath();
    ctx.moveTo(395, 200);
    ctx.lineTo(470, 200);
    ctx.lineTo(470, 560);
    ctx.lineTo(395, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,138,0.25)';
    ctx.fillRect(398, 210, 66, 340);
    ctx.fillStyle = '#c98a4b';
    ellipse(ctx, 420, 300, 16, 22);
    ellipse(ctx, 448, 340, 14, 20);
    ctx.fillStyle = '#8a5a30';
    ellipse(ctx, 432, 420, 18, 12);
    // The key, back on its hook beside the door.
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(486, 300, 8, 0, Math.PI * 2);
    ctx.moveTo(486, 308);
    ctx.lineTo(486, 326);
    ctx.moveTo(486, 318);
    ctx.lineTo(494, 318);
    ctx.stroke();
  }
}

function paintShelves(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(520, 210, 280, 12);
  ctx.fillRect(520, 330, 280, 12);
  // Jars and loaves on the shelves.
  const jars = [
    [540, 168, '#b5654a', 20], [580, 164, '#7a9a5a', 24], [630, 170, '#c9a24b', 18],
    [680, 166, '#b5654a', 22], [730, 168, '#7a9a5a', 20], [770, 170, '#c9a24b', 16],
  ];
  for (const [x, y, color, w] of jars) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, 42, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x + 3, y + 4, 4, 30);
  }
  // Bread loaves on the lower shelf.
  ctx.fillStyle = '#a8642e';
  ellipse(ctx, 570, 318, 34, 14);
  ellipse(ctx, 660, 318, 38, 15);
  ellipse(ctx, 750, 318, 30, 13);
  ctx.strokeStyle = '#7a4a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(552, 312);
  ctx.lineTo(588, 312);
  ctx.moveTo(640, 312);
  ctx.lineTo(680, 312);
  ctx.stroke();
}

function paintDoughTable(ctx, state) {
  // Table legs and top.
  ctx.fillStyle = '#4a2d18';
  ctx.fillRect(536, 540, 18, 22);
  ctx.fillRect(776, 540, 18, 22);
  const top = ctx.createLinearGradient(520, 440, 520, 560);
  top.addColorStop(0, '#a9713d');
  top.addColorStop(1, '#7a4e26');
  ctx.fillStyle = top;
  roundRect(ctx, 520, 440, 290, 26, 8);
  ctx.fill();
  // Flour dusting.
  ctx.fillStyle = 'rgba(247,234,208,0.75)';
  ellipse(ctx, 600, 452, 40, 7);
  ellipse(ctx, 700, 450, 30, 6);
  // The dough, rising a little more once kneaded.
  const doughRise = state.doughKneaded ? 6 : 0;
  ctx.fillStyle = '#f0dcb8';
  ellipse(ctx, 640, 438 - doughRise, 52, 20 - doughRise / 2);
  ctx.fillStyle = '#e2c892';
  ellipse(ctx, 640, 430 - doughRise, 40, 10);
  // Rolling pin.
  ctx.fillStyle = '#8a5a30';
  roundRect(ctx, 700, 446, 70, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  ellipse(ctx, 700, 451, 4, 5);
  ellipse(ctx, 770, 451, 4, 5);
  // A second loaf waiting.
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, 760, 440, 26, 12);
}

function drawMarla(ctx, state) {
  // Marla stands behind the dough table, arms on the wood, watching Pip.
  const x = 670;
  const y = 470;
  // Shawl and round body.
  ctx.fillStyle = PALETTE.marlaPurple;
  ctx.beginPath();
  ctx.moveTo(x - 58, y);
  ctx.quadraticCurveTo(x - 62, y - 110, x, y - 118);
  ctx.quadraticCurveTo(x + 62, y - 110, x + 58, y);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 70);
  ctx.lineTo(x + 34, y - 70);
  ctx.lineTo(x + 44, y);
  ctx.lineTo(x - 44, y);
  ctx.closePath();
  ctx.fill();
  // Arms resting on the table.
  ctx.strokeStyle = '#e8b48f';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 62);
  ctx.lineTo(x - 66, y - 20);
  ctx.moveTo(x + 44, y - 62);
  ctx.lineTo(x + 66, y - 20);
  ctx.stroke();
  // Head, grey bun, warm smile.
  ctx.fillStyle = '#e8b48f';
  ellipse(ctx, x, y - 140, 34, 36);
  ctx.fillStyle = '#cfcfcf';
  ellipse(ctx, x, y - 168, 30, 16);
  ellipse(ctx, x, y - 178, 12, 10);
  // Eyes and smile.
  ctx.fillStyle = '#2c1c10';
  ellipse(ctx, x - 12, y - 142, 3, 4);
  ellipse(ctx, x + 12, y - 142, 3, 4);
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 132, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Rosy cheeks.
  ctx.fillStyle = 'rgba(220,110,110,0.5)';
  ellipse(ctx, x - 20, y - 130, 6, 4);
  ellipse(ctx, x + 20, y - 130, 6, 4);
  // A little sparkle when she has something new to say.
  if (!state.talkedToMarla) {
    drawSparkle(ctx, x + 52, y - 170, 10 + Math.sin(state.moth * 6) * 2);
  }
}

function paintOven(ctx, state) {
  const glow = state.ovenGlow;
  // Brick arch.
  ctx.fillStyle = PALETTE.brickDark;
  roundRect(ctx, 872, 172, 356, 396, 24);
  ctx.fill();
  const brick = ctx.createLinearGradient(880, 180, 1228, 180);
  brick.addColorStop(0, '#9a5538');
  brick.addColorStop(1, '#7a3e28');
  ctx.fillStyle = brick;
  roundRect(ctx, 880, 180, 340, 380, 20);
  ctx.fill();
  // Brick courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 220; y < 560; y += 40) {
    ctx.beginPath();
    ctx.moveTo(880, y);
    ctx.lineTo(1220, y);
    ctx.stroke();
  }
  // The mouth: cold dark, or roaring gold.
  ctx.fillStyle = '#1a0f0a';
  ctx.beginPath();
  ctx.moveTo(950, 520);
  ctx.lineTo(950, 420);
  ctx.quadraticCurveTo(1050, 360, 1150, 420);
  ctx.lineTo(1150, 520);
  ctx.closePath();
  ctx.fill();
  if (state.oilInOven || state.ovenLit) {
    const fire = ctx.createRadialGradient(1050, 480, 10, 1050, 480, 130);
    fire.addColorStop(0, `rgba(255,220,120,${0.25 + glow * 0.75})`);
    fire.addColorStop(0.6, `rgba(255,150,50,${0.15 + glow * 0.5})`);
    fire.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.moveTo(950, 520);
    ctx.lineTo(950, 420);
    ctx.quadraticCurveTo(1050, 360, 1150, 420);
    ctx.lineTo(1150, 520);
    ctx.closePath();
    ctx.fill();
  }
  if (state.ovenLit) {
    // Flames licking the mouth.
    ctx.fillStyle = '#ffcf5e';
    for (let i = 0; i < 5; i += 1) {
      const fx = 980 + i * 35 + Math.sin(state.moth * 8 + i) * 4;
      const fh = 46 + Math.sin(state.moth * 10 + i * 2) * 12;
      ctx.beginPath();
      ctx.moveTo(fx - 14, 520);
      ctx.quadraticCurveTo(fx, 520 - fh, fx + 14, 520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c0';
    for (let i = 0; i < 3; i += 1) {
      const fx = 1000 + i * 45;
      ctx.beginPath();
      ctx.moveTo(fx - 9, 520);
      ctx.quadraticCurveTo(fx, 520 - 30, fx + 9, 520);
      ctx.closePath();
      ctx.fill();
    }
    // Golden wash over the whole oven.
    const wash = ctx.createRadialGradient(1050, 450, 20, 1050, 450, 260);
    wash.addColorStop(0, 'rgba(255,179,71,0.22)');
    wash.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(880, 180, 340, 380);
  } else if (state.oilInOven) {
    // A slick of golden oil waiting for its spark.
    ctx.fillStyle = 'rgba(232,182,76,0.55)';
    ellipse(ctx, 1050, 512, 70, 10);
  }
  // Chimney and mantel.
  ctx.fillStyle = PALETTE.brickDark;
  ctx.fillRect(1000, 120, 100, 60);
  ctx.fillStyle = '#5d3a1e';
  roundRect(ctx, 920, 540, 260, 20, 6);
  ctx.fill();
  // A sleepy cat on the mantel, for charm.
  ctx.fillStyle = '#3a2a20';
  ellipse(ctx, 1180, 534, 26, 10);
  ellipse(ctx, 1160, 526, 10, 8);
  ellipse(ctx, 1200, 526, 10, 8);
}

function paintLamps(ctx, state) {
  // Two hanging lamps, warm pools of light over the room.
  for (const lx of [420, 900]) {
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 64);
    ctx.stroke();
    const lampGlow = ctx.createRadialGradient(lx, 84, 4, lx, 84, 120);
    lampGlow.addColorStop(0, 'rgba(255,214,138,0.35)');
    lampGlow.addColorStop(1, 'rgba(255,214,138,0)');
    ctx.fillStyle = lampGlow;
    ellipse(ctx, lx, 84, 120, 120);
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath();
    ctx.moveTo(lx - 22, 78);
    ctx.lineTo(lx + 22, 78);
    ctx.lineTo(lx + 12, 96);
    ctx.lineTo(lx - 12, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.goldSoft;
    ellipse(ctx, lx, 88, 10, 7);
  }
}

/** A soft golden sparkle over each hotspot, so the scene reads as usable. */
function paintHotspotGlints(ctx, state) {
  for (const h of HOTSPOTS) {
    const hovered = state.hoveredHotspot === h.id;
    const pulse = 0.55 + Math.sin(state.moth * 4 + h.x) * 0.2;
    ctx.strokeStyle = hovered ? 'rgba(255,217,138,0.95)' : `rgba(255,217,138,${pulse})`;
    ctx.lineWidth = hovered ? 4 : 2;
    roundRect(ctx, h.x, h.y, h.w, h.h, 14);
    ctx.stroke();
    const sx = h.x + h.w - 14;
    const sy = h.y + 14;
    drawSparkle(ctx, sx, sy, hovered ? 12 : 8);
  }
}

export function drawSparkle(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintVignette(ctx) {
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,8,20,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

/** Pip, the apprentice: tall white hat, teal apron, rosy cheeks, big eyes. */
export function drawPip(ctx, state, x, y) {
  const bob = state.walkingTo ? Math.abs(Math.sin(state.walkPhase)) * -5 : 0;
  const fy = y + bob;
  const facing = state.pipFacing;
  ctx.save();
  ctx.translate(x, fy);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 26, 6);
  // Legs.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(-12, -26, 9, 26);
  ctx.fillRect(3, -26, 9, 26);
  // Apron body.
  ctx.fillStyle = PALETTE.pipTeal;
  ctx.beginPath();
  ctx.moveTo(-20, -24);
  ctx.quadraticCurveTo(-22, -72, 0, -76);
  ctx.quadraticCurveTo(22, -72, 20, -24);
  ctx.closePath();
  ctx.fill();
  // Cream shirt sleeves and arms.
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -66);
  ctx.lineTo(-26, -38);
  ctx.moveTo(16, -66);
  ctx.lineTo(26, -38);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c49a';
  ellipse(ctx, 0, -92, 20, 21);
  // Hair tuft and tall baker's hat.
  ctx.fillStyle = '#6b4426';
  ellipse(ctx, -6 * facing, -108, 8, 5);
  ctx.fillStyle = '#fbf7ee';
  ctx.beginPath();
  ctx.moveTo(-18, -104);
  ctx.quadraticCurveTo(-24, -138, 0, -140);
  ctx.quadraticCurveTo(24, -138, 18, -104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(-19, -108, 38, 8);
  // Eyes, smile, cheeks.
  ctx.fillStyle = '#2c1c10';
  ellipse(ctx, -7 + facing * 2, -94, 2.5, 3.5);
  ellipse(ctx, 7 + facing * 2, -94, 2.5, 3.5);
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(facing * 2, -86, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,110,110,0.55)';
  ellipse(ctx, -13, -86, 4, 3);
  ellipse(ctx, 13, -86, 4, 3);
  ctx.restore();
}
