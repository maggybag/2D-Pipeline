import type { CaptionStyle, EpisodeData, SceneItem, ThemePalette, WeatherEffect } from '../types/story';
import { THEME_PALETTES } from '../data/presets';
import { drawCharacter } from './drawCharacter';

export const STAGE_W = 1280;
export const STAGE_H = 720;

interface RenderFrameOptions {
  episode: EpisodeData;
  scene: SceneItem;
  sceneProgress: number; // 0..1 within current scene
  globalTime: number;
  talkAmount: number;
  hideCaption?: boolean;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawSky(ctx: CanvasRenderingContext2D, p: ThemePalette) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H * 0.78);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  wall: string,
  p: ThemePalette,
  lightsOn = true,
  holidayLights = false,
  t = 0
) {
  ctx.save();
  // Main facade
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);

  // Roof triangle
  ctx.fillStyle = p.houseRoof;
  ctx.beginPath();
  ctx.moveTo(x - 18, y);
  ctx.lineTo(x + w / 2, y - h * 0.44);
  ctx.lineTo(x + w + 18, y);
  ctx.closePath();
  ctx.fill();

  // Snow cap on roof if winter dusk
  if (p.id === 'winter-dusk') {
    ctx.fillStyle = '#E8EEF8';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 2);
    ctx.lineTo(x + w / 2, y - h * 0.44);
    ctx.lineTo(x + w + 14, y - 2);
    ctx.lineTo(x + w - 4, y - 2);
    ctx.lineTo(x + w / 2, y - h * 0.36);
    ctx.lineTo(x + 4, y - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Holiday string lights
  if (holidayLights) {
    const colors = ['#F45B84', '#F8BE24', '#38BDF8', '#4ADE80'];
    for (let i = 0; i <= 10; i++) {
      const lx = x - 8 + ((w + 16) * i) / 10;
      const ly = y + 4 + Math.sin(i * 1.4) * 4;
      const twinkle = 0.65 + 0.35 * Math.sin(t * 5 + i);
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Warm windows
  const cols = w > 210 ? 3 : 2;
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 1 && c === Math.floor(cols / 2)) continue; // front door space
      const wx = x + 22 + c * ((w - 44) / Math.max(1, cols - 0.3));
      const wy = y + 26 + r * (h * 0.42);
      ctx.fillStyle = lightsOn ? p.windowGlow : '#525A70';
      roundRectPath(ctx, wx, wy, 44, 48, 3);
      ctx.fill();
      // Window frame
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 22, wy);
      ctx.lineTo(wx + 22, wy + 48);
      ctx.moveTo(wx, wy + 24);
      ctx.lineTo(wx + 44, wy + 24);
      ctx.stroke();
    }
  }

  // Door
  ctx.fillStyle = '#5D3C34';
  roundRectPath(ctx, x + w / 2 - 20, y + h - 66, 40, 66, 4);
  ctx.fill();
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 42, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 50, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSchoolBus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  p: ThemePalette,
  t: number,
  facingRight = true
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingRight ? scale : -scale, scale);

  // Subtle engine bounce
  const bounce = Math.sin(t * 20) * 2;
  ctx.translate(0, bounce);

  // Ground shadow
  ctx.fillStyle = 'rgba(15,20,32,0.34)';
  ctx.beginPath();
  ctx.ellipse(260, 210, 290, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Headlight glow beam
  const beam = ctx.createLinearGradient(540, 148, 860, 180);
  beam.addColorStop(0, 'rgba(255,244,180,0.52)');
  beam.addColorStop(1, 'rgba(255,244,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(540, 134);
  ctx.lineTo(860, 92);
  ctx.lineTo(860, 232);
  ctx.lineTo(540, 168);
  ctx.closePath();
  ctx.fill();

  // Bus main body
  ctx.fillStyle = p.busBody;
  roundRectPath(ctx, 0, 0, 470, 186, 16);
  ctx.fill();

  // Hood
  ctx.fillStyle = p.busBody;
  roundRectPath(ctx, 446, 76, 102, 110, 18);
  ctx.fill();
  ctx.fillStyle = p.busTrim;
  ctx.fillRect(0, 112, 542, 10);
  ctx.fillRect(0, 146, 542, 6);

  // Roof snow dusting
  if (p.id === 'winter-dusk') {
    ctx.fillStyle = '#F1F5F9';
    roundRectPath(ctx, 18, -8, 434, 14, 7);
    ctx.fill();
  }

  // Flashing red warning light
  const flash = Math.sin(t * 14) > 0;
  ctx.fillStyle = flash ? '#FF3B5C' : '#991B1B';
  ctx.beginPath();
  ctx.arc(432, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  if (flash) {
    const rGlow = ctx.createRadialGradient(432, -4, 2, 432, -4, 48);
    rGlow.addColorStop(0, 'rgba(255,59,92,0.55)');
    rGlow.addColorStop(1, 'rgba(255,59,92,0)');
    ctx.fillStyle = rGlow;
    ctx.beginPath();
    ctx.arc(432, -4, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Windows with passenger silhouettes
  for (let i = 0; i < 6; i++) {
    const wx = 26 + i * 66;
    ctx.fillStyle = '#CBE3F5';
    roundRectPath(ctx, wx, 24, 54, 64, 6);
    ctx.fill();
    // Little beanie kids silhouettes inside
    if (i > 0 && i < 5) {
      const colors = ['#F45B84', '#38BDF8', '#A855F7', '#F97316'];
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(wx + 27, 68, 12, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#E8B898' : '#A87452';
      ctx.beginPath();
      ctx.arc(wx + 27, 56, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors[(i + 1) % colors.length];
      ctx.beginPath();
      ctx.arc(wx + 27, 52, 9, Math.PI, 0);
      ctx.fill();
    }
    ctx.strokeStyle = '#1F2430';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Bus door glass
  ctx.fillStyle = '#2A3342';
  roundRectPath(ctx, 424, 24, 34, 152, 4);
  ctx.fill();
  ctx.fillStyle = '#A8C6E0';
  roundRectPath(ctx, 429, 32, 24, 62, 3);
  ctx.fill();

  // Bus number
  ctx.fillStyle = '#1E2430';
  ctx.font = 'bold 28px "Bricolage Grotesque", sans-serif';
  ctx.fillText('12', 178, 140);

  // Stop sign arm
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(38, 122, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Bumper & headlight
  ctx.fillStyle = '#1E2430';
  roundRectPath(ctx, 514, 156, 38, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(542, 134, 10, 0, Math.PI * 2);
  ctx.fill();

  // Spinning wheels
  const drawWheel = (cx: number) => {
    ctx.save();
    ctx.translate(cx, 186);
    ctx.fillStyle = '#181B22';
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(t * 14);
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawWheel(122);
  drawWheel(466);

  ctx.restore();
}

function drawWeather(
  ctx: CanvasRenderingContext2D,
  weather: WeatherEffect,
  t: number
) {
  if (weather === 'none') return;
  ctx.save();
  const count = weather === 'snow' ? 58 : 28;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.3;
    const x = ((seed * 17.1 + t * (weather === 'snow' ? 36 + (i % 5) * 10 : 18)) % (STAGE_W + 40)) - 20;
    const y = ((seed * 11.7 + t * (weather === 'snow' ? 78 + (i % 6) * 20 : 48 + (i % 4) * 14)) % (STAGE_H + 40)) - 20;

    if (weather === 'snow') {
      ctx.fillStyle = `rgba(255,255,255,${0.45 + (i % 4) * 0.14})`;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 4) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (weather === 'sparkles') {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i));
      ctx.globalAlpha = pulse;
      ctx.fillStyle = i % 2 === 0 ? '#FDE68A' : '#FFFFFF';
      const s = 4 + (i % 3) * 3;
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.3, y - s * 0.3);
      ctx.lineTo(x + s, y);
      ctx.lineTo(x + s * 0.3, y + s * 0.3);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.3, y + s * 0.3);
      ctx.lineTo(x - s, y);
      ctx.lineTo(x - s * 0.3, y - s * 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (weather === 'hearts') {
      const fy = STAGE_H - ((seed * 9 + t * 68) % STAGE_H);
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = i % 2 === 0 ? '#F45B84' : '#FB7185';
      ctx.save();
      ctx.translate(x, fy);
      ctx.scale(0.85, 0.85);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-12, -4, -14, -16, 0, -8);
      ctx.bezierCurveTo(14, -16, 12, -4, 0, 6);
      ctx.fill();
      ctx.restore();
    } else if (weather === 'confetti') {
      const cols = ['#F8BE24', '#F45B84', '#38BDF8', '#4ADE80', '#A855F7'];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 3 + i);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawComicPop(
  ctx: CanvasRenderingContext2D,
  text: string,
  progress: number,
  t: number
) {
  if (!text.trim()) return;
  const popScale = progress < 0.14 ? (progress / 0.14) * 1.15 : 1 + Math.sin(t * 14) * 0.03;
  ctx.save();
  ctx.translate(STAGE_W * 0.78, STAGE_H * 0.2);
  ctx.rotate(0.11);
  ctx.scale(popScale, popScale);

  // Burst star polygon
  ctx.fillStyle = '#F8BE24';
  ctx.strokeStyle = '#181A22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 96 : 68;
    const a = (Math.PI * i) / spikes;
    const px = Math.cos(a) * r * 1.25;
    const py = Math.sin(a) * r * 0.65;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#181A22';
  ctx.fillText(text.toUpperCase(), 2, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#181A22';
  ctx.lineWidth = 4;
  ctx.strokeText(text.toUpperCase(), 0, 0);
  ctx.fillText(text.toUpperCase(), 0, 0);
  ctx.restore();
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  progress: number,
  style: CaptionStyle,
  accent: string
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  // Show natural window of up to 7 words at a time so captions stay punchy & readable
  const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length * 1.04));
  const chunkSize = 7;
  const chunkIdx = Math.floor(activeWordIdx / chunkSize);
  const start = chunkIdx * chunkSize;
  const chunk = words.slice(start, start + chunkSize);
  const localActive = activeWordIdx - start;

  ctx.save();
  ctx.textBaseline = 'middle';

  if (style === 'pill-karaoke') {
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    const spacing = 11;
    const widths = chunk.map((w) => ctx.measureText(w).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chunk.length - 1);
    const pillW = Math.min(STAGE_W - 120, Math.max(260, totalW + 64));
    const pillH = 68;
    const px = (STAGE_W - pillW) / 2;
    const py = STAGE_H - 96;

    // Soft drop shadow
    ctx.fillStyle = 'rgba(12,15,24,0.38)';
    roundRectPath(ctx, px, py + 5, pillW, pillH, 34);
    ctx.fill();

    // Crisp white pill matching the viral storytime aesthetic
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, px, py, pillW, pillH, 34);
    ctx.fill();

    let cursorX = STAGE_W / 2 - totalW / 2;
    for (let i = 0; i < chunk.length; i++) {
      const isCurrent = i === localActive;
      const isSpoken = i < localActive;
      ctx.font = isCurrent
        ? '800 33px "Plus Jakarta Sans", sans-serif'
        : '600 31px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = isCurrent ? '#111827' : isSpoken ? '#374151' : '#9CA3AF';
      ctx.textAlign = 'left';
      ctx.fillText(chunk[i], cursorX, py + pillH / 2 + 1);
      cursorX += widths[i] + spacing;
    }
  } else if (style === 'pop-outline') {
    ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
    const spacing = 14;
    const widths = chunk.map((w) => ctx.measureText(w).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + spacing * (chunk.length - 1);
    let cursorX = STAGE_W / 2 - totalW / 2;
    const cy = STAGE_H - 76;
    for (let i = 0; i < chunk.length; i++) {
      const isCurrent = i === localActive;
      ctx.textAlign = 'left';
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0F172A';
      ctx.strokeText(chunk[i], cursorX, cy);
      ctx.fillStyle = isCurrent ? '#FACC15' : '#FFFFFF';
      ctx.fillText(chunk[i], cursorX, cy);
      cursorX += widths[i] + spacing;
    }
  } else if (style === 'comic-burst') {
    ctx.font = '800 33px "Bricolage Grotesque", sans-serif';
    const line = chunk.join(' ');
    const w = Math.min(STAGE_W - 140, ctx.measureText(line).width + 64);
    ctx.translate(STAGE_W / 2, STAGE_H - 68);
    ctx.rotate(-0.014);
    ctx.fillStyle = '#0F172A';
    roundRectPath(ctx, -w / 2 + 6, -28, w, 64, 14);
    ctx.fill();
    ctx.fillStyle = accent;
    roundRectPath(ctx, -w / 2, -34, w, 64, 14);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(line, 0, -1);
  } else {
    // cinema-minimal
    const scrim = ctx.createLinearGradient(0, STAGE_H - 150, 0, STAGE_H);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, STAGE_H - 150, STAGE_W, 150);
    ctx.font = '600 31px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.fillText(chunk.join(' '), STAGE_W / 2, STAGE_H - 54);
  }

  ctx.restore();
}

function drawBusChaseScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, sceneProgress, globalTime, talkAmount } = opts;
  drawSky(ctx, p);

  // Far suburban houses silhouette
  drawHouse(ctx, 40, 265, 220, 195, p.houseWallB, p, true, false, globalTime);
  drawHouse(ctx, 320, 290, 190, 170, p.houseWallA, p, true, true, globalTime);
  drawHouse(ctx, 980, 260, 240, 200, p.houseWallB, p, true, false, globalTime);

  // Street snow ground + road
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, 452, STAGE_W, 268);
  ctx.fillStyle = p.road;
  ctx.fillRect(0, 520, STAGE_W, 200);
  // Dashed yellow lane line scrolling smoothly
  ctx.fillStyle = '#FACC15';
  const offset = (globalTime * 420) % 120;
  for (let lx = -120; lx < STAGE_W + 120; lx += 120) {
    ctx.fillRect(lx - offset, 610, 68, 8);
  }

  // Streetlamp glow
  ctx.fillStyle = '#252936';
  ctx.fillRect(195, 160, 10, 320);
  const lampGlow = ctx.createRadialGradient(200, 168, 8, 200, 168, 160);
  lampGlow.addColorStop(0, 'rgba(255,232,163,0.75)');
  lampGlow.addColorStop(1, 'rgba(255,232,163,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(200, 168, 160, 0, Math.PI * 2);
  ctx.fill();

  // School bus speeding off to the right!
  const busX = 430 + sceneProgress * 280;
  drawSchoolBus(ctx, busX, 315, 0.96, p, globalTime, true);

  // Flying homework papers tumbling through the air
  for (let i = 0; i < 6; i++) {
    ctx.save();
    const px = 260 + i * 38 + Math.sin(globalTime * 3 + i * 2) * 26;
    const py = 240 - i * 18 + Math.cos(globalTime * 2.5 + i) * 34;
    ctx.translate(px, py);
    ctx.rotate(globalTime * 2 + i);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-16, -22, 32, 44);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(10, -10);
    ctx.moveTo(-10, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(-10, 10);
    ctx.lineTo(10, 10);
    ctx.stroke();
    ctx.restore();
  }

  // Chaotic sister sprinting frantically!
  const runnerX = 280 + sceneProgress * 75;
  drawCharacter(ctx, {
    character: episode.cast.sister,
    x: runnerX,
    y: 410,
    scale: 1.05,
    emotion: scene.emotion,
    pose: 'run',
    time: globalTime,
    talkAmount,
    fullBody: true,
    toothbrush: true,
  });

  // Snow dust puffs behind feet
  for (let d = 0; d < 4; d++) {
    ctx.fillStyle = `rgba(255,255,255,${0.32 - d * 0.06})`;
    ctx.beginPath();
    ctx.arc(runnerX - 48 - d * 30, 560 - d * 6, 16 + d * 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBusInteriorScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, globalTime, talkAmount } = opts;

  // Bus cream interior wall
  ctx.fillStyle = '#E8DFC8';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Back window framing the snowy street
  ctx.save();
  roundRectPath(ctx, 290, 62, 700, 360, 16);
  ctx.clip();
  drawSky(ctx, p);
  ctx.fillStyle = p.ground;
  ctx.fillRect(290, 290, 700, 140);
  drawHouse(ctx, 320, 180, 140, 120, p.houseWallB, p, true, true, globalTime);
  drawHouse(ctx, 810, 175, 145, 125, p.houseWallA, p, true, false, globalTime);
  // Tiny waving sister left behind in the window!
  drawCharacter(ctx, {
    character: episode.cast.sister,
    x: 640,
    y: 300,
    scale: 0.42,
    emotion: 'panicked',
    pose: 'hands-up',
    time: globalTime,
    fullBody: true,
  });
  ctx.restore();

  // Emergency door frame + red label
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  roundRectPath(ctx, 290, 62, 700, 360, 16);
  ctx.stroke();

  ctx.fillStyle = '#B91C1C';
  ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMERGENCY DOOR', STAGE_W / 2, 42);

  // Side windows
  [54, 1026].forEach((wx) => {
    ctx.fillStyle = p.skyMid;
    roundRectPath(ctx, wx, 92, 198, 290, 12);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 8;
    ctx.stroke();
  });

  // Green vinyl school bus seats row
  ctx.fillStyle = '#2B7D56';
  roundRectPath(ctx, 64, 412, 370, 260, 24);
  ctx.fill();
  roundRectPath(ctx, 846, 412, 370, 260, 24);
  ctx.fill();
  ctx.fillStyle = '#226344';
  roundRectPath(ctx, 434, 468, 412, 260, 24);
  ctx.fill();

  // Host sitting calmly sipping iced coffee!
  drawCharacter(ctx, {
    character: episode.cast.host,
    x: STAGE_W / 2,
    y: 446,
    scale: 1.55,
    emotion: scene.emotion,
    pose: 'coffee',
    time: globalTime,
    talkAmount,
  });

  // Cute foreground seat backrest bar
  ctx.fillStyle = '#1E543A';
  ctx.fillRect(0, 560, STAGE_W, 180);
}

function drawNeighborhoodScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { globalTime } = opts;
  drawSky(ctx, p);

  // Twinkling stars
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.55 * Math.abs(Math.sin(globalTime * 2 + i))})`;
    ctx.beginPath();
    ctx.arc((i * 157) % STAGE_W, 30 + ((i * 83) % 210), 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft snow ground + street
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, 468, STAGE_W, 252);
  ctx.fillStyle = p.road;
  ctx.fillRect(0, 588, STAGE_W, 132);
  ctx.fillStyle = '#FACC15';
  for (let lx = 0; lx < STAGE_W; lx += 110) {
    ctx.fillRect(lx, 652, 62, 6);
  }

  // Trio of cozy neighborhood houses
  drawHouse(ctx, 110, 270, 280, 224, p.houseWallB, p, true, false, globalTime);
  drawHouse(ctx, 470, 232, 340, 268, p.houseWallA, p, true, true, globalTime);
  drawHouse(ctx, 890, 276, 280, 218, p.houseWallB, p, true, false, globalTime);

  // Passing cute car in the foreground
  const carX = ((globalTime * 210) % (STAGE_W + 260)) - 130;
  ctx.fillStyle = '#E2E8F0';
  roundRectPath(ctx, carX, 558, 128, 36, 12);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  roundRectPath(ctx, carX + 24, 538, 74, 28, 10);
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(carX + 28, 594, 13, 0, Math.PI * 2);
  ctx.arc(carX + 100, 594, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawSplitScreenScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, globalTime, talkAmount } = opts;

  // --- LEFT SIDE: Calm & Organized Host ---
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, STAGE_W / 2, STAGE_H);
  ctx.clip();

  const lg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  lg.addColorStop(0, '#E8F4F8');
  lg.addColorStop(1, '#D3E5ED');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, STAGE_W / 2, STAGE_H);

  // Bathroom mirror frame
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 130, 82, 380, 390, 28);
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = '#DCF0F7';
  roundRectPath(ctx, 148, 100, 344, 354, 18);
  ctx.fill();

  drawCharacter(ctx, {
    character: episode.cast.host,
    x: 320,
    y: 356,
    scale: 1.32,
    emotion: 'happy',
    pose: 'brush-teeth',
    time: globalTime,
    talkAmount: talkAmount * 0.4,
  });

  // Sink vanity counter
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 494, STAGE_W / 2, 226);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 494, STAGE_W / 2, 10);

  // Clean left label
  ctx.fillStyle = '#0F172A';
  roundRectPath(ctx, 34, 30, 210, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(scene.leftLabel || 'ME · 6:32 AM', 139, 51);
  ctx.restore();

  // --- RIGHT SIDE: Pure Chaos Sister ---
  ctx.save();
  ctx.beginPath();
  ctx.rect(STAGE_W / 2, 0, STAGE_W / 2, STAGE_H);
  ctx.clip();

  const rg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  rg.addColorStop(0, '#3D3B68');
  rg.addColorStop(1, '#5F548A');
  ctx.fillStyle = rg;
  ctx.fillRect(STAGE_W / 2, 0, STAGE_W / 2, STAGE_H);

  // Bed & pillow
  ctx.fillStyle = '#C4B5FD';
  roundRectPath(ctx, 640, 430, 620, 240, 32);
  ctx.fill();
  ctx.fillStyle = '#EDE9FE';
  roundRectPath(ctx, 680, 355, 220, 96, 36);
  ctx.fill();

  drawCharacter(ctx, {
    character: episode.cast.sister,
    x: 840,
    y: 410,
    scale: 1.24,
    emotion: 'sleepy',
    pose: 'hands-up',
    time: globalTime,
  });

  // Giant ringing phone showing 6:30 -> SNOOZE!
  const shake = Math.sin(globalTime * 36) * 5;
  ctx.save();
  ctx.translate(1070 + shake, 275);
  ctx.rotate(0.08);
  ctx.fillStyle = '#0F172A';
  roundRectPath(ctx, -95, -165, 190, 330, 28);
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  roundRectPath(ctx, -82, -150, 164, 300, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 50px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('6:30', 0, -52);
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('ALARM #7', 0, -14);
  ctx.fillStyle = '#F59E0B';
  roundRectPath(ctx, -64, 34, 128, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SNOOZE', 0, 58);
  ctx.restore();

  // Right label
  ctx.fillStyle = p.accent;
  roundRectPath(ctx, STAGE_W - 266, 30, 232, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(scene.rightLabel || 'CHAOS · 7:14 AM', STAGE_W - 150, 51);
  ctx.restore();

  // Iconic TORN PAPER jagged seam down the middle!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(STAGE_W / 2 - 14, 0);
  for (let y = 0; y <= STAGE_H; y += 32) {
    const jitter = ((y * 13) % 22) - 11;
    ctx.lineTo(STAGE_W / 2 - 10 + jitter, y);
  }
  ctx.lineTo(STAGE_W / 2 + 14, STAGE_H);
  for (let y = STAGE_H; y >= 0; y -= 32) {
    const jitter = ((y * 17) % 20) - 10;
    ctx.lineTo(STAGE_W / 2 + 10 + jitter, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawChecklistIntroScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, sceneProgress, globalTime } = opts;
  // Airy pastel background
  const g = ctx.createLinearGradient(0, 0, STAGE_W, STAGE_H);
  g.addColorStop(0, '#E0EFFE');
  g.addColorStop(0.5, '#FDE8F1');
  g.addColorStop(1, '#FFF4E0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Tilted notebook sheet
  ctx.save();
  ctx.translate(STAGE_W / 2, STAGE_H / 2 - 16);
  const pop = sceneProgress < 0.16 ? 0.8 + (sceneProgress / 0.16) * 0.2 : 1;
  ctx.scale(pop, pop);
  ctx.rotate(-0.02 + Math.sin(globalTime * 2) * 0.008);

  // Card shadow
  ctx.fillStyle = 'rgba(30,41,59,0.12)';
  roundRectPath(ctx, -396, -214, 810, 446, 28);
  ctx.fill();

  // Cream ruled paper
  ctx.fillStyle = '#FFFDF9';
  roundRectPath(ctx, -405, -225, 810, 446, 26);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header tape strip
  ctx.fillStyle = p.accentSoft;
  ctx.fillRect(-405, -225, 810, 46);
  ctx.fillStyle = p.accent;
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(episode.checklistTitle || 'my morning', -372, -196);

  // Ruled horizontal lines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  for (let ly = -120; ly <= 170; ly += 84) {
    ctx.beginPath();
    ctx.moveTo(-360, ly);
    ctx.lineTo(360, ly);
    ctx.stroke();
  }

  // Animated popping checkboxes + items
  const items = episode.checklistItems;
  items.forEach((item, idx) => {
    const iy = -100 + idx * 96;
    const appear = Math.max(0, Math.min(1, (sceneProgress - idx * 0.2) * 4.5));
    // Box
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    roundRectPath(ctx, -340, iy - 32, 62, 62, 12);
    ctx.stroke();
    // Animated checkmark!
    if (appear > 0.1) {
      ctx.save();
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-328, iy - 2);
      ctx.lineTo(-310, iy + 18);
      if (appear > 0.5) {
        ctx.lineTo(-278, iy - 22);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.toUpperCase(), -246, iy + 18);
  });

  // Signature line
  ctx.fillStyle = p.accent;
  ctx.font = 'italic 600 28px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`love, ${episode.cast.host.name} ♡`, 356, 186);

  ctx.restore();
}

function drawBedroomHostScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, globalTime, talkAmount } = opts;
  // Cozy pastel bedroom backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  bg.addColorStop(0, p.roomTop);
  bg.addColorStop(1, p.roomBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Fairy string lights
  ctx.strokeStyle = 'rgba(100,80,90,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.quadraticCurveTo(STAGE_W / 2, 130, STAGE_W, 74);
  ctx.stroke();
  for (let i = 1; i < 16; i++) {
    const lx = (STAGE_W * i) / 16;
    const ly = 74 + Math.sin((i / 16) * Math.PI) * 32;
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FBCFE8';
    ctx.beginPath();
    ctx.arc(lx, ly + 8, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snowy bedroom window on the right
  ctx.fillStyle = p.skyMid;
  roundRectPath(ctx, 845, 135, 310, 290, 14);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1000, 135);
  ctx.lineTo(1000, 425);
  ctx.moveTo(845, 280);
  ctx.lineTo(1155, 280);
  ctx.stroke();
  // Cute curtains
  ctx.fillStyle = p.accentSoft;
  roundRectPath(ctx, 822, 125, 48, 320, 14);
  ctx.fill();
  roundRectPath(ctx, 1130, 125, 48, 320, 14);
  ctx.fill();

  // Chalkboard sign on left showing channel branding!
  ctx.fillStyle = '#2A3330';
  roundRectPath(ctx, 112, 185, 285, 195, 12);
  ctx.fill();
  ctx.strokeStyle = '#8B6240';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(episode.channelName, 254, 260);
  ctx.fillStyle = '#F8BE24';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(episode.channelHandle, 254, 304);

  // Desk / bed foreground
  ctx.fillStyle = '#B7A7C7';
  roundRectPath(ctx, -20, 502, STAGE_W + 40, 240, 24);
  ctx.fill();

  // Expressive talking-head host!
  const pose =
    scene.emotion === 'zen'
      ? 'zen-candle'
      : scene.emotion === 'laughing' || scene.emotion === 'panicked'
        ? 'hands-up'
        : 'wave';

  drawCharacter(ctx, {
    character: episode.cast.host,
    x: STAGE_W / 2,
    y: 416,
    scale: 1.85,
    emotion: scene.emotion,
    pose,
    time: globalTime,
    talkAmount,
  });
}

function drawPhoneCommentsScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  // Draw slightly softened bedroom studio behind the sliding phone
  drawBedroomHostScene(ctx, { ...opts, hideCaption: true }, p);
  ctx.fillStyle = 'rgba(20,16,28,0.28)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  const { episode, sceneProgress } = opts;
  const slideY = sceneProgress < 0.14 ? (1 - sceneProgress / 0.14) * 320 : 0;
  const scrollOffset = sceneProgress * 120;

  ctx.save();
  ctx.translate(STAGE_W / 2, STAGE_H / 2 - 20 + slideY);

  // Phone shadow & frame
  ctx.fillStyle = 'rgba(10,12,20,0.42)';
  roundRectPath(ctx, -172, -264, 360, 548, 44);
  ctx.fill();
  ctx.fillStyle = '#F5B5CA';
  roundRectPath(ctx, -180, -276, 360, 548, 44);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, -166, -262, 332, 520, 34);
  ctx.fill();

  // Dynamic Island notch
  ctx.fillStyle = '#0F172A';
  roundRectPath(ctx, -50, -252, 100, 22, 11);
  ctx.fill();

  // Comments header
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Comments', 0, -204);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-150, -184);
  ctx.lineTo(150, -184);
  ctx.stroke();

  // Scrolling comments list
  ctx.save();
  ctx.beginPath();
  ctx.rect(-158, -178, 316, 420);
  ctx.clip();

  const colors = ['#F45B84', '#38BDF8', '#A855F7', '#F59E0B'];
  episode.comments.forEach((c, idx) => {
    const cy = -140 + idx * 108 - scrollOffset * 0.55;
    // Avatar circle
    ctx.fillStyle = colors[idx % colors.length];
    ctx.beginPath();
    ctx.arc(-126, cy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.user.replace('@', '').charAt(0).toUpperCase(), -126, cy + 6);

    // Handle & text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(c.user, -96, cy - 8);
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    const short = c.text.length > 26 ? `${c.text.slice(0, 26)}…` : c.text;
    ctx.fillText(short, -96, cy + 16);

    // Heart & likes
    ctx.fillStyle = p.accent;
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`♥ ${c.likes}`, 144, cy + 10);
  });

  ctx.restore();
  ctx.restore();
}

function drawFlashbackScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, sceneProgress, globalTime, talkAmount } = opts;

  ctx.save();
  // Warm sepia-tinted film chase
  drawBusChaseScene(
    ctx,
    {
      ...opts,
      scene: { ...scene, emotion: 'panicked' },
    },
    p
  );
  // Warm vintage tint wash
  ctx.fillStyle = 'rgba(180,138,88,0.28)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Cute bunny slippers runner accent
  drawCharacter(ctx, {
    character: episode.cast.host,
    x: 340 + sceneProgress * 110,
    y: 410,
    scale: 1.05,
    emotion: 'panicked',
    pose: 'run',
    time: globalTime,
    talkAmount,
    fullBody: true,
    bunnySlippers: true,
  });

  // Film sprocket borders left & right!
  const filmW = 78;
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, filmW, STAGE_H);
  ctx.fillRect(STAGE_W - filmW, 0, filmW, STAGE_H);
  ctx.fillStyle = '#EFE9DD';
  for (let sy = 20; sy < STAGE_H; sy += 66) {
    roundRectPath(ctx, 20, sy, 38, 38, 6);
    ctx.fill();
    roundRectPath(ctx, STAGE_W - filmW + 20, sy, 38, 38, 6);
    ctx.fill();
  }

  // Masking tape label at top left
  ctx.save();
  ctx.translate(215, 76);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#F3E3BE';
  ctx.fillRect(-115, -26, 230, 52);
  ctx.fillStyle = '#4E3B27';
  ctx.font = 'italic 700 30px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(scene.flashbackLabel || 'freshman year', 0, 10);
  ctx.restore();

  ctx.restore();
}

function drawBusDriverPovScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, scene, globalTime, talkAmount } = opts;

  drawSky(ctx, p);
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, 480, STAGE_W, 240);

  // Giant front yellow bus face framing windshield
  ctx.fillStyle = p.busBody;
  roundRectPath(ctx, 180, 38, 920, 682, 34);
  ctx.fill();

  // Windshield glass interior
  ctx.fillStyle = '#334155';
  roundRectPath(ctx, 240, 118, 800, 340, 20);
  ctx.fill();
  ctx.fillStyle = '#475569';
  roundRectPath(ctx, 256, 134, 768, 308, 12);
  ctx.fill();

  // Exhausted deadpan bus driver
  drawCharacter(ctx, {
    character: episode.cast.driver,
    x: STAGE_W / 2,
    y: 356,
    scale: 1.55,
    emotion: scene.emotion,
    pose: 'driving',
    time: globalTime,
    talkAmount,
  });

  // Windshield divider & route badge
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(STAGE_W / 2 - 5, 118, 10, 340);

  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 895, 148, 112, 46, 6);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BUS 12', 951, 178);

  // Foreground character silhouette looking up in shame
  drawCharacter(ctx, {
    character: episode.cast.host,
    x: 245,
    y: 595,
    scale: 1.45,
    emotion: 'shocked',
    pose: 'idle',
    time: globalTime,
    flip: true,
  });

  // Bus grille
  ctx.fillStyle = '#1E2430';
  roundRectPath(ctx, 510, 520, 260, 130, 14);
  ctx.fill();
  ctx.fillStyle = p.busBody;
  for (let gy = 540; gy < 630; gy += 22) {
    ctx.fillRect(528, gy, 224, 9);
  }
}

function drawEndingCtaScene(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions, p: ThemePalette) {
  const { episode, globalTime, talkAmount } = opts;
  const g = ctx.createLinearGradient(0, 0, STAGE_W, STAGE_H);
  g.addColorStop(0, p.roomTop);
  g.addColorStop(1, p.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Card backing
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRectPath(ctx, 110, 92, 1060, 490, 36);
  ctx.fill();

  drawCharacter(ctx, {
    character: episode.cast.host,
    x: 340,
    y: 420,
    scale: 1.5,
    emotion: 'laughing',
    pose: 'wave',
    time: globalTime,
    talkAmount,
  });

  drawCharacter(ctx, {
    character: episode.cast.sister,
    x: 940,
    y: 425,
    scale: 1.38,
    emotion: 'happy',
    pose: 'hands-up',
    time: globalTime,
    flip: true,
  });

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thanks for watching!', STAGE_W / 2, 232);

  ctx.fillStyle = p.accent;
  roundRectPath(ctx, STAGE_W / 2 - 178, 274, 356, 62, 31);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Subscribe · ${episode.channelHandle}`, STAGE_W / 2, 306);

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tell us your wildest story in the comments!', STAGE_W / 2, 386);
}

/**
 * Main render entry point for a single 1280×720 animation frame.
 */
export function renderStoryFrame(ctx: CanvasRenderingContext2D, opts: RenderFrameOptions) {
  const { episode, scene, sceneProgress, globalTime, hideCaption } = opts;
  const p = THEME_PALETTES[episode.theme] || THEME_PALETTES['winter-dusk'];

  ctx.save();
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  // Camera move transforms
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (scene.camera === 'zoom-in') {
    scale = 1 + sceneProgress * 0.1;
  } else if (scene.camera === 'zoom-out') {
    scale = 1.12 - sceneProgress * 0.12;
  } else if (scene.camera === 'pan-right') {
    scale = 1.07;
    tx = -26 + sceneProgress * 52;
  } else if (scene.camera === 'pan-left') {
    scale = 1.07;
    tx = 26 - sceneProgress * 52;
  } else if (scene.camera === 'shake') {
    scale = 1.03;
    const decay = Math.max(0, 1 - sceneProgress * 1.4);
    tx = Math.sin(globalTime * 48) * 10 * decay;
    ty = Math.cos(globalTime * 42) * 7 * decay;
  }

  ctx.translate(STAGE_W / 2 + tx, STAGE_H / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-STAGE_W / 2, -STAGE_H / 2);

  switch (scene.template) {
    case 'bus-chase':
      drawBusChaseScene(ctx, opts, p);
      break;
    case 'bus-interior':
      drawBusInteriorScene(ctx, opts, p);
      break;
    case 'neighborhood':
      drawNeighborhoodScene(ctx, opts, p);
      break;
    case 'split-screen':
      drawSplitScreenScene(ctx, opts, p);
      break;
    case 'checklist-intro':
      drawChecklistIntroScene(ctx, opts, p);
      break;
    case 'bedroom-host':
      drawBedroomHostScene(ctx, opts, p);
      break;
    case 'phone-comments':
      drawPhoneCommentsScene(ctx, opts, p);
      break;
    case 'flashback':
      drawFlashbackScene(ctx, opts, p);
      break;
    case 'bus-driver-pov':
      drawBusDriverPovScene(ctx, opts, p);
      break;
    case 'ending-cta':
      drawEndingCtaScene(ctx, opts, p);
      break;
  }

  // Weather overlay particles
  drawWeather(ctx, scene.weather, globalTime);

  ctx.restore();

  // Comic burst pop-up (un-scaled UI layer)
  if (scene.comicPopText) {
    drawComicPop(ctx, scene.comicPopText, sceneProgress, globalTime);
  }

  // Subtle channel watermark top-left
  if (episode.showWatermark && scene.template !== 'checklist-intro') {
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.44)';
    roundRectPath(ctx, 26, 22, Math.max(138, episode.channelHandle.length * 10.5 + 32), 34, 17);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(episode.channelHandle, 42, 39);
    ctx.restore();
  }

  // Subtle scene transition fade-in
  if (sceneProgress < 0.08) {
    ctx.fillStyle = `rgba(14,16,21,${(1 - sceneProgress / 0.08) * 0.35})`;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }

  // Dynamic word-by-word captions
  if (!hideCaption && scene.narration) {
    drawCaption(ctx, scene.narration, sceneProgress, episode.captionStyle, p.accent);
  }
}
