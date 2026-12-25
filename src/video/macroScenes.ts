import { drawCharacter, INK, SKIN } from './characters';
import { CharacterPlacement, MacroDemoId } from './types';

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const k = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string | CanvasGradient,
  stroke = true,
  lw = 3.5
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawBadge(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, bg: string, fg = '#FFF', angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
  const tw = ctx.measureText(text).width;
  rr(ctx, -tw / 2 - 22, -24, tw + 44, 48, 16, bg, true, 3.5);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, 8);
  ctx.restore();
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.35;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHeaderRibbon(ctx: CanvasRenderingContext2D, kicker?: string, title?: string, accent = '#D85A8B') {
  if (!kicker && !title) return;
  ctx.save();
  ctx.textAlign = 'center';
  const w = title ? Math.max(460, title.length * 19 + 80) : 340;
  rr(ctx, 640 - w / 2, 26, w, kicker && title ? 82 : 56, 22, '#FFFFFF', true, 3.6);
  if (kicker) {
    ctx.fillStyle = accent;
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.fillText(kicker.toUpperCase(), 640, 54);
  }
  if (title) {
    ctx.fillStyle = INK;
    ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
    ctx.fillText(title, 640, kicker ? 90 : 64);
  }
  ctx.restore();
}

// Shared mini helper so a macro demo can render INSIDE a full screen OR inside one half of a torn-paper split!
export function drawMacroDemoInner(
  ctx: CanvasRenderingContext2D,
  demo: MacroDemoId,
  t: number,
  shotElapsed: number
) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (demo) {
    case 'alarm-snooze': {
      // Giant vibrating 6:30 AM phone on pink plaid blanket just like Lily's Teen Tips!
      const vibe = Math.sin(t * 42) * 5;
      // cozy bed pillow + polka dot blanket
      rr(ctx, -40, 440, 1360, 320, 40, '#F7BDD2', true, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(80 + i * 165, 560 + (i % 2) * 55, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      // sound waves pulsing
      for (let i = 0; i < 3; i++) {
        const p = (t * 2.2 + i * 0.33) % 1;
        ctx.strokeStyle = `rgba(232, 74, 128, ${1 - p})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(640, 360, 140 + p * 180, 0, Math.PI * 2);
        ctx.stroke();
      }
      // phone body
      ctx.save();
      ctx.translate(640 + vibe, 360);
      ctx.rotate(Math.sin(t * 36) * 0.04);
      rr(ctx, -145, -220, 290, 440, 38, '#2C2338', true, 6);
      rr(ctx, -128, -200, 256, 400, 28, '#1B1626', false);
      // screen glow
      rr(ctx, -128, -200, 256, 400, 28, '#2B2242', false);
      ctx.fillStyle = '#E8DCEB';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DAY 5 • LATE!', 0, -140);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 78px "Bricolage Grotesque", sans-serif';
      ctx.fillText('6:36', 0, -45);
      ctx.fillStyle = '#FF9CC2';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('WAKE UP FOR SCHOOL', 0, 5);
      // pulsing snooze button
      const btnS = 1 + Math.sin(t * 9) * 0.06;
      ctx.save();
      ctx.translate(0, 92);
      ctx.scale(btnS, btnS);
      rr(ctx, -98, -32, 196, 64, 32, '#FF9E2C', true, 3.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
      ctx.fillText('SNOOZE 💤', 0, 8);
      ctx.restore();
      ctx.restore();
      // sleepy hand tapping snooze
      const tap = Math.sin(t * 6) * 26;
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(750, 415 + tap, 210, 58, 28);
      ctx.fill();
      ctx.stroke();
      drawBadge(ctx, '6 MINUTES LATE!', 960, 210, '#E6387A', '#FFF', 0.08);
      break;
    }

    case 'spoons-freezer': {
      // Open frosty freezer — two metal teaspoons physically DROP & LAND on the shelf with cold vapor burst!
      const frost = ctx.createLinearGradient(0, 0, 1280, 720);
      frost.addColorStop(0, '#C7EEFF');
      frost.addColorStop(1, '#F1FAFF');
      ctx.fillStyle = frost;
      ctx.fillRect(0, 0, 1280, 720);
      // fridge exterior frame + swinging open door on left
      rr(ctx, 210, 95, 860, 510, 34, '#92CCE8', true, 6);
      rr(ctx, 240, 125, 800, 450, 24, '#DFF4FE', true, 4.5);
      // open hinged freezer door swinging toward left
      ctx.save();
      ctx.translate(220, 105);
      ctx.fillStyle = '#B8E0F4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-140, -30);
      ctx.lineTo(-140, 520);
      ctx.lineTo(0, 490);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // frosty wire shelf surface
      rr(ctx, 260, 430, 760, 22, 10, '#FFFFFF', true, 4);
      // ice cubes tray on left back
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          rr(ctx, 285 + c * 60, 376 - r * 52, 50, 46, 10, '#C5EDFF', true, 2.8);
        }
      }
      // Phase 1: hand drops both shiny spoons straight down onto the frosty shelf with bounce!
      const dropP = Math.min(1, shotElapsed / 0.72);
      const bounce =
        dropP < 0.72
          ? Math.pow(dropP / 0.72, 2)
          : 1 - Math.abs(Math.sin((dropP - 0.72) * 14)) * 0.14 * (1 - dropP);
      const spoonY = 120 + bounce * 270;
      const landAlpha = dropP >= 0.7 ? Math.max(0, 1 - (shotElapsed - 0.5) * 1.4) : 0;

      // hand withdrawing cleanly after letting go
      if (shotElapsed < 1.35) {
        const handLift = shotElapsed > 0.55 ? (shotElapsed - 0.55) * 260 : 0;
        ctx.save();
        ctx.translate(690, spoonY - 125 - handLift);
        ctx.fillStyle = SKIN;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.roundRect(-80, -180, 160, 140, 46);
        ctx.fill();
        ctx.stroke();
        // fingers releasing
        [-40, -10, 20, 48].forEach((fx) => {
          ctx.beginPath();
          ctx.roundRect(fx - 13, -54, 26, 56, 13);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      }

      // landing frost puff ring when spoons hit the icy shelf
      if (landAlpha > 0.02) {
        for (let i = 0; i < 6; i++) {
          const spread = (shotElapsed - 0.45) * 220;
          const side = i < 3 ? -1 : 1;
          const idx = i % 3;
          ctx.fillStyle = `rgba(255, 255, 255, ${landAlpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(690 + side * (55 + idx * 45 + spread * 0.55), 426 - idx * 14 - spread * 0.25, 20 + idx * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // two gleaming metal teaspoons lying / settling onto the shelf!
      [-1, 1].forEach((s, idx) => {
        const settled = dropP >= 0.72;
        const rot = settled ? s * (1.28 - idx * 0.08) : s * 0.14;
        const hover = settled ? Math.sin(t * 2.5 + idx) * 2 : 0;
        ctx.save();
        ctx.translate(690 + s * (settled ? 95 : 58), spoonY + hover);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(130, 212, 255, 0.36)';
        ctx.beginPath();
        ctx.arc(0, -34, 72, 0, Math.PI * 2);
        ctx.fill();
        rr(ctx, -14, 18, 28, 150, 14, '#C8DFEE', true, 4.5);
        ctx.fillStyle = '#F5FBFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(0, -30, 50, 68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(-15, -50, 12, 28, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // billowing cold freezer vapor clouds
      for (let i = 0; i < 12; i++) {
        const mx = 270 + ((i * 88 + t * 44) % 720);
        const my = 485 - ((t * 50 + i * 29) % 240);
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.arc(mx, my, 18 + (i % 3) * 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // chill progress bar (0:00 -> 5:00)
      const chillP = Math.min(1, Math.max(0.08, (shotElapsed - 0.5) / 1.9));
      rr(ctx, 410, 488, 460, 28, 14, '#FFFFFF', true, 3.5);
      rr(ctx, 416, 494, 448 * chillP, 16, 8, '#3B9BE0', false);
      drawStar(ctx, 510, 200, 22, '#FFFFFF', t * 1.6);
      drawStar(ctx, 880, 220, 26, '#FFFFFF', -t * 1.4);
      drawBadge(ctx, dropP < 0.72 ? 'POP IN FREEZER!' : '5 MIN CHILL ❄️', 640, 556, '#2E7DB8', '#FFF');
      break;
    }

    case 'spoon-wrist': {
      // Clear wrist temperature test before touching eyes!
      const bg = ctx.createLinearGradient(0, 0, 1280, 720);
      bg.addColorStop(0, '#E4F5FF');
      bg.addColorStop(1, '#FFF4F7');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1280, 720);
      // smooth forearm & inner wrist extending from left
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(120, 345, 760, 148, 72);
      ctx.fill();
      ctx.stroke();
      // soft palm edge
      ctx.beginPath();
      ctx.ellipse(900, 418, 118, 92, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // delicate wrist crease lines
      ctx.strokeStyle = 'rgba(130, 88, 72, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(760, 368);
      ctx.quadraticCurveTo(754, 418, 762, 468);
      ctx.moveTo(786, 372);
      ctx.quadraticCurveTo(780, 418, 788, 464);
      ctx.stroke();
      // chilled metal spoon back tapping gently down onto wrist!
      const tap = Math.sin(t * 4.2) * 26;
      const touchY = 278 + Math.max(-24, tap);
      const touching = touchY > 292;
      if (touching) {
        const rp = (Math.sin(t * 4.2) + 0.1) * 1.1;
        ctx.strokeStyle = `rgba(59, 155, 224, ${Math.max(0.2, 0.85 - rp * 0.45)})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(665, 360, 78 + rp * 44, 24 + rp * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(665, touchY);
      ctx.rotate(-0.18);
      rr(ctx, -15, -185, 30, 170, 15, '#C8DFEE', true, 5);
      ctx.fillStyle = '#F5FBFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 32, 66, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-20, 18, 18, 12, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawStar(ctx, 515, 290, 22, '#7AC8F5', t * 2);
      drawStar(ctx, 825, 290, 24, '#FFFFFF', -t * 1.8);
      drawBadge(ctx, 'COOL ✓  NOT FREEZING-STICKY', 640, 562, '#2B7EC1', '#FFF');
      break;
    }

    case 'spoons-glide': {
      // BIG close-up of Momo's eyes with two chilled spoons gliding gently outward!
      const bg = ctx.createLinearGradient(0, 0, 0, 720);
      bg.addColorStop(0, '#E3F5FF');
      bg.addColorStop(1, '#FFF3F7');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1280, 720);
      // huge face frame
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(640, 410, 390, 340, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // hair bangs frame
      ctx.fillStyle = '#4B2A35';
      ctx.beginPath();
      ctx.ellipse(640, 120, 405, 165, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // relaxed bright eyes
      [-1, 1].forEach((s) => {
        const ex = 640 + s * 145;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ex, 320, 72, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6A4137';
        ctx.beginPath();
        ctx.arc(ex, 322, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1115';
        ctx.beginPath();
        ctx.arc(ex, 322, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex + 12, 308, 12, 0, Math.PI * 2);
        ctx.fill();
        // arched lash lid
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(ex, 330, 74, Math.PI + 0.3, -0.3);
        ctx.stroke();
        ctx.lineWidth = 6;
      });
      // animated spoons gliding outward under each eye!
      const glide = (Math.sin(t * 2.2) * 0.5 + 0.5) * 65;
      [-1, 1].forEach((s) => {
        const sx = 640 + s * (120 + glide);
        ctx.save();
        ctx.translate(sx, 418);
        ctx.rotate(s * 0.65);
        ctx.fillStyle = 'rgba(130, 212, 255, 0.38)';
        ctx.beginPath();
        ctx.arc(0, -10, 64, 0, Math.PI * 2);
        ctx.fill();
        rr(ctx, -14, 30, 28, 130, 14, '#CBE0EE', true, 4.5);
        ctx.fillStyle = '#F5FBFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, -12, 48, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(-14, -28, 12, 24, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // curved glide arrow
        ctx.strokeStyle = '#2B7EC1';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(640 + s * 80, 485);
        ctx.quadraticCurveTo(640 + s * 175, 512, 640 + s * 275, 455);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(640 + s * 250, 444);
        ctx.lineTo(640 + s * 278, 454);
        ctx.lineTo(640 + s * 260, 480);
        ctx.stroke();
      });
      drawStar(ctx, 290, 310, 24, '#FFE680', t * 2);
      drawStar(ctx, 995, 310, 24, '#FFE680', -t * 2);
      drawBadge(ctx, '20s GLIDE OUTWARD →', 640, 560, '#2B7EC1', '#FFF');
      break;
    }

    case 'ice-burn': {
      // Dramatic giant bare ice cube dripping cold water & turning cheek red!
      ctx.fillStyle = '#FFE8EF';
      ctx.fillRect(0, 0, 1280, 720);
      // red irritated cheek patch
      ctx.fillStyle = 'rgba(255, 76, 118, 0.35)';
      ctx.beginPath();
      ctx.ellipse(640, 415, 220, 130, 0, 0, Math.PI * 2);
      ctx.fill();
      // melting ice cube
      ctx.save();
      ctx.translate(640, 295 + Math.sin(t * 4) * 6);
      ctx.rotate(-0.12 + Math.sin(t * 3) * 0.04);
      rr(ctx, -110, -100, 220, 200, 32, '#CBEFFF', true, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.roundRect(-80, -72, 74, 42, 12);
      ctx.fill();
      ctx.restore();
      // big falling drips
      for (let i = 0; i < 4; i++) {
        const dy = 390 + ((t * 170 + i * 62) % 210);
        const dx = 540 + i * 66;
        ctx.fillStyle = '#6AC9F2';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 22);
        ctx.quadraticCurveTo(dx + 22, dy + 10, dx, dy + 22);
        ctx.quadraticCurveTo(dx - 22, dy + 10, dx, dy - 22);
        ctx.fill();
        ctx.stroke();
      }
      // huge red X
      ctx.save();
      ctx.translate(825, 220);
      ctx.rotate(0.15);
      ctx.strokeStyle = '#E02F5C';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-48, -48);
      ctx.lineTo(48, 48);
      ctx.moveTo(48, -48);
      ctx.lineTo(-48, 48);
      ctx.stroke();
      ctx.restore();
      drawBadge(ctx, 'STINGS & DRIPS COLD WATER!', 640, 560, '#D83B63', '#FFF');
      break;
    }

    case 'oat-crush': {
      // Step 1: 1 tbsp rolled oats -> metal spoon back actively PRESSING & CRUSHING oats into fine powder!
      ctx.fillStyle = '#FFF2DA';
      ctx.fillRect(0, 0, 1280, 720);
      // warm gingham kitchen cloth
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 11; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(218,158,92,0.12)' : 'rgba(255,255,255,0.25)';
          ctx.fillRect(c * 120, r * 120, 120, 120);
        }
      }
      // ceramic bowl
      ctx.fillStyle = 'rgba(75,36,53,0.14)';
      ctx.beginPath();
      ctx.ellipse(652, 426, 250, 118, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 385, 215, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(640, 385, 215, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // bowl interior base
      const crushProg = Math.min(1, (shotElapsed % 3.6) / 2.8);
      ctx.fillStyle = '#EFE0C1';
      ctx.beginPath();
      ctx.ellipse(640, 388, 186, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // fine oat powder mound growing as spoon crushes!
      ctx.fillStyle = '#F7ECDA';
      ctx.beginPath();
      ctx.ellipse(640, 392, 95 + crushProg * 78, 28 + crushProg * 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // whole rolled oats visibly shrinking & scattering outward as crushed
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const dist = 26 + (i % 3) * 38 + crushProg * 22;
        const ox = 640 + Math.cos(ang) * dist;
        const oy = 388 + Math.sin(ang) * dist * 0.25;
        const sz = Math.max(0.32, 1 - crushProg * 0.65);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang + crushProg * 1.4);
        ctx.scale(sz, sz);
        ctx.fillStyle = crushProg > 0.65 ? '#EBD6B3' : '#D3AC74';
        ctx.strokeStyle = '#9D7A4F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // flying oat dust puffs synced to each crush press!
      const pressWave = Math.sin(t * 7.2);
      const pressY = 305 + Math.max(0, pressWave) * 72;
      const pressX = 640 + Math.cos(t * 3.6) * 58;
      if (pressWave > 0.65) {
        for (let i = 0; i < 5; i++) {
          const px = pressX + (i - 2) * 36 + Math.sin(t * 16 + i) * 12;
          const py = 376 - ((pressWave - 0.65) * 145) - (i % 2) * 18;
          ctx.fillStyle = 'rgba(247, 232, 204, 0.9)';
          ctx.beginPath();
          ctx.arc(px, py, 9 + (i % 3) * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // metal spoon BACK actively pressing down and grinding in bowl!
      ctx.save();
      ctx.translate(pressX, pressY);
      ctx.rotate(0.45 + Math.cos(t * 3.6) * 0.14);
      rr(ctx, -14, -210, 28, 195, 14, '#C8DFEE', true, 5);
      ctx.fillStyle = '#F4FBFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 32, 64, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-18, 22, 18, 9, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // impact crush ring
      if (pressWave > 0.55) {
        ctx.strokeStyle = 'rgba(212, 154, 72, 0.65)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(pressX, 392, 60 + (pressWave - 0.55) * 80, 18 + (pressWave - 0.55) * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawBadge(ctx, 'STEP 1: 1 TBSP OATS', 270, 195, '#C88E3C', '#FFF', -0.05);
      drawBadge(ctx, 'CRUSH FINE WITH SPOON BACK', 640, 585, '#B67B2E', '#FFF');
      break;
    }

    case 'oat-soak': {
      // Step 2: 2 tbsp warm water pouring into oats -> rising steam & water TURNING MILKY!
      ctx.fillStyle = '#ECF7FB';
      ctx.fillRect(0, 0, 1280, 720);
      // ceramic bowl
      ctx.fillStyle = 'rgba(75,36,53,0.12)';
      ctx.beginPath();
      ctx.ellipse(652, 434, 248, 114, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 395, 212, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(640, 395, 212, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // liquid shifts smoothly from translucent pale water -> rich creamy milky oat water!
      const milkyP = Math.min(1, shotElapsed / 2.6);
      const r = Math.round(188 + (248 - 188) * milkyP);
      const g = Math.round(228 + (240 - 228) * milkyP);
      const b = Math.round(245 + (218 - 245) * milkyP);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.ellipse(640, 398, 186, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // submerged floating oat flakes gently softening
      for (let i = 0; i < 14; i++) {
        const a = t * 1.1 + i * (Math.PI * 2) / 14;
        const radX = 48 + (i % 3) * 44;
        const radY = 12 + (i % 3) * 11;
        ctx.save();
        ctx.translate(640 + Math.cos(a) * radX, 398 + Math.sin(a) * radY);
        ctx.rotate(a);
        ctx.fillStyle = milkyP > 0.5 ? '#EBD8B5' : '#D9B684';
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // pouring stream from tilted measuring spoon/cup on top-right!
      if (shotElapsed < 3.4) {
        ctx.save();
        ctx.translate(820, 198);
        ctx.rotate(-0.62);
        rr(ctx, -60, -32, 120, 64, 22, '#CFEFFF', true, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.5;
        ctx.fillRect(-36, -18, 56, 12);
        ctx.restore();
        // shimmering warm water pour stream
        ctx.fillStyle = '#9ADAF5';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        const wobble = Math.sin(t * 14) * 5;
        ctx.moveTo(762, 226);
        ctx.quadraticCurveTo(735 + wobble, 315, 704, 394);
        ctx.lineTo(682, 394);
        ctx.quadraticCurveTo(712 + wobble, 315, 742, 226);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // splash ripples
        const rp = (t * 2.5) % 1;
        ctx.strokeStyle = `rgba(255,255,255,${1 - rp})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(692, 396, 18 + rp * 82, 6 + rp * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // rising warm steam curls
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 8;
      for (let i = 0; i < 4; i++) {
        const sx = 520 + i * 78;
        const sy = 335 - ((t * 54 + i * 28) % 98);
        ctx.beginPath();
        ctx.moveTo(sx, sy + 36);
        ctx.quadraticCurveTo(sx + 20, sy + 16, sx, sy);
        ctx.stroke();
      }
      drawBadge(ctx, 'STEP 2: 2 TBSP WARM WATER', 290, 195, '#4A9AD0', '#FFF', -0.05);
      drawBadge(ctx, milkyP > 0.55 ? 'WATER TURNS MILKY ✓' : 'SOAK UNTIL MILKY…', 640, 585, milkyP > 0.55 ? '#5B9A77' : '#4A9AD0', '#FFF');
      break;
    }

    case 'honey-stir': {
      // Step 3: ½ tsp golden honey dripping off dipper + spoon stirring into creamy mask!
      ctx.fillStyle = '#FFF5DD';
      ctx.fillRect(0, 0, 1280, 720);
      // bowl overhead view so golden honey swirl looks mouth-watering & crystal clear!
      ctx.fillStyle = 'rgba(75,36,53,0.14)';
      ctx.beginPath();
      ctx.arc(652, 398, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 386, 206, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // creamy milky oat mask base
      ctx.fillStyle = '#F5E7CC';
      ctx.beginPath();
      ctx.arc(640, 386, 174, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // swirling golden honey ribbon inside bowl
      ctx.strokeStyle = '#F4AE24';
      ctx.lineWidth = 18;
      ctx.beginPath();
      for (let i = 0; i < 42; i++) {
        const ang = i * 0.34 + t * 3.0;
        const rad = i * 2.9;
        const hx = 640 + Math.cos(ang) * rad;
        const hy = 386 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
      // glossy bright highlight spiral
      ctx.strokeStyle = '#FFE48C';
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i < 30; i++) {
        const ang = i * 0.34 + t * 3.0;
        const rad = i * 2.9;
        const hx = 640 + Math.cos(ang) * rad;
        const hy = 386 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();

      // fine crushed oat specks orbiting
      for (let i = 0; i < 14; i++) {
        const a = t * 1.8 + i * (Math.PI * 2) / 14;
        const rad = 52 + (i % 3) * 42;
        ctx.fillStyle = '#CFA56E';
        ctx.beginPath();
        ctx.ellipse(640 + Math.cos(a) * rad, 386 + Math.sin(a) * rad, 9, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }

      // wooden honey dipper dripping thick golden honey in from upper left!
      ctx.save();
      ctx.translate(465, 165 + Math.sin(t * 3) * 8);
      ctx.rotate(0.55);
      rr(ctx, -12, -110, 24, 110, 12, '#C88E4A', true, 4.5);
      for (let i = 0; i < 4; i++) {
        rr(ctx, -32 + (i === 0 || i === 3 ? 6 : 0), -10 + i * 16, 64 - (i === 0 || i === 3 ? 12 : 0), 14, 7, '#F5B32E', true, 3.5);
      }
      ctx.restore();
      // continuous honey stream falling into center
      const drip = Math.sin(t * 6) * 6;
      ctx.fillStyle = '#F7B733';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(494, 212);
      ctx.quadraticCurveTo(548 + drip, 290, 595, 368);
      ctx.lineTo(575, 368);
      ctx.quadraticCurveTo(532 + drip, 295, 480, 216);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // stirring spoon orbiting right side!
      const stAng = t * 3.4;
      const sx = 640 + Math.cos(stAng) * 88;
      const sy = 386 + Math.sin(stAng) * 88;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(stAng + 0.8);
      rr(ctx, -12, 0, 24, 155, 12, '#C8DFEE', true, 4.5);
      ctx.fillStyle = '#F2FAFF';
      ctx.beginPath();
      ctx.ellipse(0, -8, 28, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawStar(ctx, 945, 250, 24, '#FFE48C', t * 2);
      drawBadge(ctx, 'STEP 3: ½ TSP HONEY', 990, 195, '#E39D1E', '#FFF', 0.05);
      drawBadge(ctx, 'STIR INTO CREAMY MASK ✨', 640, 595, '#D48F17', '#FFF');
      break;
    }

    case 'oat-mix': {
      // Cozy kitchen tabletop overhead shot: oats, warm milky water & golden honey swirl!
      ctx.fillStyle = '#FFF0D6';
      ctx.fillRect(0, 0, 1280, 720);
      // checkered napkin
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 11; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(232,168,94,0.12)' : 'rgba(255,255,255,0.22)';
          ctx.fillRect(c * 120, r * 120, 120, 120);
        }
      }
      // ceramic bowl
      ctx.fillStyle = 'rgba(75,36,53,0.14)';
      ctx.beginPath();
      ctx.arc(652, 392, 212, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF9F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 380, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // milky oat mixture
      ctx.fillStyle = '#F2E3C2';
      ctx.beginPath();
      ctx.arc(640, 380, 174, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // orbiting rolled oat flakes!
      for (let i = 0; i < 16; i++) {
        const a = t * 1.1 + i * (Math.PI / 8);
        const rad = 45 + (i % 3) * 42;
        ctx.save();
        ctx.translate(640 + Math.cos(a) * rad, 380 + Math.sin(a) * rad);
        ctx.rotate(a + 0.4);
        ctx.fillStyle = '#D9B684';
        ctx.strokeStyle = '#9D7A4F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // swirling golden honey drizzle in center
      ctx.strokeStyle = '#F7B733';
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const ang = i * 0.35 + t * 2.5;
        const rr2 = i * 2.6;
        const hx = 640 + Math.cos(ang) * rr2;
        const hy = 380 + Math.sin(ang) * rr2;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
      // ingredient callout pills floating around bowl!
      drawBadge(ctx, '1 TBSP OATS', 250, 250, '#D49A48', '#FFF', -0.06);
      drawBadge(ctx, '2 TBSP WARM WATER', 1020, 260, '#59A6D4', '#FFF', 0.05);
      drawBadge(ctx, '½ TSP HONEY 🍯', 990, 480, '#E8A824', '#FFF', -0.04);
      drawStar(ctx, 270, 470, 26, '#FFE48C', t);
      break;
    }

    case 'desk-germs': {
      // Dramatic comic zoom: Phone + Desk + Locker -> green germ dots jumping straight onto cheek!
      ctx.fillStyle = '#F4F8E6';
      ctx.fillRect(0, 0, 1280, 720);
      // 3 source chips on left
      const sources = [
        { label: 'DESKS', y: 205, col: '#D9A773' },
        { label: 'LOCKERS', y: 360, col: '#8CC5E3' },
        { label: 'PHONE', y: 515, col: '#F29AB8' },
      ];
      sources.forEach((src) => {
        rr(ctx, 110, src.y - 44, 240, 88, 22, src.col, true, 4.5);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
        ctx.fillText(src.label, 230, src.y + 10);
      });
      // big bouncing arrows + green germ dots flying right toward a hand/cheek!
      for (let i = 0; i < 9; i++) {
        const p = (t * 0.9 + i * 0.11) % 1;
        const gx = 370 + p * 430;
        const gy = 205 + (i % 3) * 155 + Math.sin(p * Math.PI * 2 + i) * 28;
        ctx.fillStyle = '#6DC454';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(gx, gy, 15 + (i % 2) * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // giant cheek target with STOP hand!
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(970, 360, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(248,120,148,0.45)';
      ctx.beginPath();
      ctx.ellipse(930, 390, 56, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      // giant red stop slash across it
      ctx.strokeStyle = '#E02F5C';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(970, 360, 178, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(844, 486);
      ctx.lineTo(1096, 234);
      ctx.stroke();
      drawBadge(ctx, 'HANDS OFF YOUR FACE!', 640, 575, '#2B56C6', '#FFF');
      break;
    }

    case 'brow-tissue': {
      // BIG macro eyebrow close-up: dry tissue blot then upward toothbrush sweep!
      ctx.fillStyle = '#E9F7F0';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      rr(ctx, 180, 140, 920, 440, 64, SKIN, true, 6);
      // fluffy detailed brow hairs sweeping upward!
      const lift = Math.sin(t * 3.5) * 0.5 + 0.5;
      ctx.strokeStyle = '#3B232B';
      ctx.lineWidth = 10;
      for (let i = 0; i < 18; i++) {
        const bx = 330 + i * 36;
        const by = 365 - Math.sin((i / 17) * Math.PI) * 58;
        ctx.beginPath();
        ctx.moveTo(bx, by + 26);
        ctx.quadraticCurveTo(bx + 10, by - 14 * lift, bx + 28, by - 36 - 24 * lift);
        ctx.stroke();
      }
      // animated tissue blotting left side
      const blotY = 230 + Math.sin(t * 4) * 38;
      ctx.save();
      ctx.translate(410, blotY);
      ctx.rotate(-0.1);
      rr(ctx, -100, -70, 200, 140, 22, '#FFFFFF', true, 4.5);
      ctx.fillStyle = '#8FB7CC';
      ctx.font = '800 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DRY BLOT', 0, 8);
      ctx.restore();
      // animated pink toothbrush brushing upward on right side
      const brushX = 720 + (lift - 0.5) * 140;
      ctx.save();
      ctx.translate(brushX, 410 - lift * 60);
      ctx.rotate(-0.55);
      rr(ctx, -12, 0, 24, 210, 12, '#F79EC0', true, 4.5);
      rr(ctx, -16, -68, 32, 72, 10, '#FFFFFF', true, 4);
      ctx.restore();
      drawBadge(ctx, '1. DRY TISSUE   →   2. BRUSH UP ↑', 640, 560, '#5B9A77', '#FFF');
      break;
    }

    case 'lash-press': {
      // BIG macro eye showing warm fingertip lifting glossy lashes upward!
      ctx.fillStyle = '#EDF5FF';
      ctx.fillRect(0, 0, 1280, 720);
      // eye close-up
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      rr(ctx, 180, 130, 920, 460, 64, SKIN, true, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(640, 390, 230, 108, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5F3B32';
      ctx.beginPath();
      ctx.arc(640, 395, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E1115';
      ctx.beginPath();
      ctx.arc(640, 395, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(665, 368, 18, 0, Math.PI * 2);
      ctx.fill();
      // lifted glossy lashes curling up!
      const curl = Math.sin(t * 2.8) * 0.5 + 0.5;
      ctx.strokeStyle = '#2B161E';
      ctx.lineWidth = 11;
      for (let i = 0; i < 11; i++) {
        const lx = 465 + i * 35;
        const spread = (i - 5) * 8;
        ctx.beginPath();
        ctx.moveTo(lx, 305);
        ctx.quadraticCurveTo(lx + spread, 235 - curl * 38, lx + spread * 1.4, 200 - curl * 45);
        ctx.stroke();
      }
      // warm fingertip pressing gently upward + tiny Vaseline jar
      const fy = 460 - curl * 65;
      ctx.fillStyle = '#F5C9AC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(575, fy, 130, 220, 62);
      ctx.fill();
      ctx.stroke();
      drawStar(ctx, 480, 220, 22, '#FFE680', t * 2);
      drawStar(ctx, 815, 225, 26, '#FFFFFF', -t * 1.5);
      // mini Vaseline tub on left
      rr(ctx, 220, 240, 120, 100, 18, '#FFF7CE', true, 4.5);
      rr(ctx, 212, 210, 136, 36, 10, '#2F65B8', true, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TINY DOT', 280, 233);
      drawBadge(ctx, 'WARM FINGER PRESS • 10 SECONDS', 640, 560, '#2F65B8', '#FFF');
      break;
    }

    case 'lip-steam': {
      // BIG rosy lip macro with cozy warm steamy washcloth melting dry flakes!
      ctx.fillStyle = '#FFF0F5';
      ctx.fillRect(0, 0, 1280, 720);
      // plush smiling lips
      ctx.fillStyle = '#EA688B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(420, 380);
      ctx.quadraticCurveTo(540, 270, 640, 325);
      ctx.quadraticCurveTo(740, 270, 860, 380);
      ctx.quadraticCurveTo(640, 515, 420, 380);
      ctx.fill();
      ctx.stroke();
      // glossy lip shine
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.beginPath();
      ctx.ellipse(590, 415, 58, 18, -0.08, 0, Math.PI * 2);
      ctx.fill();
      // cozy washcloth sliding softly across
      const wx = 640 + Math.sin(t * 2.2) * 165;
      ctx.save();
      ctx.translate(wx, 310);
      ctx.rotate(Math.sin(t * 2.2) * 0.12);
      rr(ctx, -110, -85, 220, 170, 34, '#DDF4FF', true, 5);
      ctx.strokeStyle = '#92CDE6';
      ctx.lineWidth = 3;
      ctx.strokeRect(-86, -60, 172, 120);
      ctx.restore();
      // rising warm steam curls
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 9;
      for (let i = 0; i < 5; i++) {
        const sx = 460 + i * 92;
        const sy = 250 - ((t * 58 + i * 32) % 105);
        ctx.beginPath();
        ctx.moveTo(sx, sy + 42);
        ctx.quadraticCurveTo(sx + 24, sy + 18, sx, sy);
        ctx.stroke();
      }
      drawBadge(ctx, '30s WARM DAMP WASHCLOTH', 640, 560, '#D85A8B', '#FFF');
      break;
    }

    case 'beet-drop': {
      // BIG ruby beetroot dropping 1 tiny dot -> 3s timer warning!
      ctx.fillStyle = '#FFE4EE';
      ctx.fillRect(0, 0, 1280, 720);
      // ruby beetroot slice
      ctx.fillStyle = '#B81C58';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 250, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#E84D88';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(640, 250, 92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(640, 250, 54, 0, Math.PI * 2);
      ctx.stroke();
      // animated falling drop
      const p = (t * 1.4) % 1;
      const dy = 360 + p * 175;
      ctx.fillStyle = '#FF2D78';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(640, dy - 26);
      ctx.quadraticCurveTo(668, dy + 14, 640, dy + 28);
      ctx.quadraticCurveTo(612, dy + 14, 640, dy - 26);
      ctx.fill();
      ctx.stroke();
      // cheek ripple ring when it hits
      if (p > 0.78) {
        const rp = (p - 0.78) / 0.22;
        ctx.strokeStyle = `rgba(255,45,120,${1 - rp})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(640, 545, 40 + rp * 120, 16 + rp * 35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const sec = Math.max(0, 3 - Math.floor(shotElapsed % 4));
      drawBadge(ctx, `BLEND IN ${sec}s!`, 960, 250, '#FF2D78', '#FFF', 0.08);
      drawBadge(ctx, '1 TINY DOT ONLY', 320, 260, '#B81C58', '#FFF', -0.06);
      break;
    }

    case 'beet-scrub': {
      // Frantic wet paper towel scrubbing neon-pink cheeks with soap bubbles flying!
      ctx.fillStyle = '#E4F3FA';
      ctx.fillRect(0, 0, 1280, 720);
      // Momo's huge panicked face with neon pink circles!
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(640, 360, 230, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const fadePink = Math.max(0.25, 1 - (Math.sin(t * 2) * 0.35 + 0.35));
      [-1, 1].forEach((s) => {
        ctx.fillStyle = `rgba(255, 45, 120, ${fadePink})`;
        ctx.beginPath();
        ctx.arc(640 + s * 108, 390, 62, 0, Math.PI * 2);
        ctx.fill();
      });
      // furiously scrubbing paper towel!
      const sx = 640 + Math.sin(t * 28) * 145;
      const sy = 385 + Math.cos(t * 22) * 32;
      rr(ctx, sx - 90, sy - 68, 180, 136, 28, '#FFFFFF', true, 5);
      // flying water droplets & bubbles
      for (let i = 0; i < 14; i++) {
        const ang = i * (Math.PI * 2) / 14 + t * 2;
        const dist = 165 + ((t * 140 + i * 28) % 150);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.strokeStyle = '#68BCE0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(640 + Math.cos(ang) * dist, 380 + Math.sin(ang) * dist * 0.7, 14 + (i % 3) * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawBadge(ctx, 'SCRUB! 90s TILL ATTENDANCE!', 640, 580, '#E6387A', '#FFF', -0.02);
      break;
    }

    case 'hair-part': {
      // Big clear comparison: flat middle part vs soft off-center part + face-framing strands!
      ctx.fillStyle = '#F3ECFF';
      ctx.fillRect(0, 0, 1280, 720);
      [
        { x: 350, label: 'FLAT HABIT PART', sub: 'Heavy & stiff', col: '#C7B8CC', flat: true },
        { x: 930, label: 'OFF-CENTER + STRANDS', sub: 'Soft & balanced ✨', col: '#A784D4', flat: false },
      ].forEach((side) => {
        rr(ctx, side.x - 230, 145, 460, 445, 34, '#FFFFFF', true, 5);
        // head
        ctx.fillStyle = SKIN;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(side.x, 380, 96, 114, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // hair
        ctx.fillStyle = '#4B2A35';
        ctx.beginPath();
        if (side.flat) {
          ctx.arc(side.x, 330, 112, Math.PI, 0);
        } else {
          ctx.arc(side.x + 12, 326, 122, Math.PI - 0.1, 0.1);
        }
        ctx.fill();
        ctx.stroke();
        if (!side.flat) {
          // soft face-framing strands!
          ctx.strokeStyle = '#4B2A35';
          ctx.lineWidth = 18;
          ctx.beginPath();
          ctx.moveTo(side.x - 86, 310);
          ctx.quadraticCurveTo(side.x - 108, 415, side.x - 74, 495);
          ctx.moveTo(side.x + 86, 310);
          ctx.quadraticCurveTo(side.x + 108, 415, side.x + 74, 495);
          ctx.stroke();
          drawStar(ctx, side.x + 135, 240, 24, '#FFE48C', t * 2);
        }
        drawBadge(ctx, side.label, side.x, 535, side.col, '#FFF');
      });
      break;
    }

    case 'satin-sleep': {
      // Cozy night scene comparing cotton pillow frizz vs smooth satin scarf/tee wrap!
      ctx.fillStyle = '#2B2442';
      ctx.fillRect(0, 0, 1280, 720);
      // twinkling stars
      for (let i = 0; i < 12; i++) {
        drawStar(ctx, 90 + (i * 107) % 1100, 70 + (i * 53) % 160, 10 + (i % 3) * 4, '#FFEFA8', t + i);
      }
      // Left: cotton frizz cloud
      rr(ctx, 110, 210, 480, 340, 40, '#44385F', true, 5);
      rr(ctx, 190, 370, 320, 120, 36, '#FFFFFF', true, 4.5);
      // wild zigzag frizz halo
      ctx.strokeStyle = '#F7A8C4';
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const fx = 230 + i * 17;
        const fy = 330 + (i % 2 === 0 ? -38 : 12);
        if (i === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      }
      ctx.stroke();
      drawBadge(ctx, 'COTTON = 20 MIN FRIZZ', 350, 565, '#C94D78', '#FFF');

      // Right: satin scarf / soft tee glow!
      rr(ctx, 690, 210, 480, 340, 40, '#4B3A6E', true, 5);
      rr(ctx, 770, 370, 320, 120, 36, '#E8DCFF', true, 4.5);
      ctx.fillStyle = '#F59CC0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(930, 345, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawStar(ctx, 1020, 275, 22, '#FFE48C', -t * 1.6);
      drawBadge(ctx, 'SCARF / TEE = 2 MIN ✨', 930, 565, '#5DA886', '#FFF');
      break;
    }

    case 'lotion-mist': {
      // Bathroom shelf macro: damp skin lotion + 1 drop vanilla + conditioner-water hair ends!
      ctx.fillStyle = '#E4F7F3';
      ctx.fillRect(0, 0, 1280, 720);
      // big lotion pump bottle
      rr(ctx, 310, 230, 160, 290, 36, '#FFF7E8', true, 5.5);
      rr(ctx, 365, 175, 50, 58, 12, '#FFFFFF', true, 4.5);
      rr(ctx, 340, 155, 125, 26, 12, '#5CAFA4', true, 4);
      ctx.fillStyle = '#5CAFA4';
      ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOTION', 390, 390);
      // cute floating vanilla drop bottle
      rr(ctx, 560, 300, 110, 220, 26, '#FFE3A3', true, 5);
      rr(ctx, 588, 255, 54, 48, 10, '#6B4226', true, 4);
      ctx.fillStyle = '#6B4226';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.fillText('VANILLA', 615, 420);
      // conditioner-water spray / waves
      rr(ctx, 760, 230, 160, 290, 36, '#E2F2FA', true, 5.5);
      rr(ctx, 815, 180, 50, 54, 12, '#7AC2DC', true, 4.5);
      ctx.fillStyle = '#3B7EA8';
      ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
      ctx.fillText('H2O +', 840, 370);
      ctx.fillText('COND.', 840, 400);
      // floating soft scent waves across whole screen
      for (let i = 0; i < 12; i++) {
        const fx = 280 + i * 74 + Math.sin(t * 2.5 + i) * 20;
        const fy = 220 - ((t * 48 + i * 24) % 120);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,130,0.58)' : 'rgba(130,224,208,0.52)';
        ctx.beginPath();
        ctx.arc(fx, fy, 18 + (i % 3) * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      drawBadge(ctx, '2× LONGER CLEAN SCENT (NO PERFUME!)', 640, 565, '#3E968B', '#FFF');
      break;
    }

    case 'window-rack': {
      // Big sunlit window + golden clothing rack with 5 matched outfits lighting up MON → FRI!
      ctx.fillStyle = '#FFF5E8';
      ctx.fillRect(0, 0, 1280, 720);
      // glowing golden sunlight beams
      ctx.fillStyle = 'rgba(255, 232, 138, 0.28)';
      ctx.beginPath();
      ctx.moveTo(140, 0);
      ctx.lineTo(540, 0);
      ctx.lineTo(940, 720);
      ctx.lineTo(300, 720);
      ctx.closePath();
      ctx.fill();
      // golden rack bar
      rr(ctx, 130, 195, 1020, 22, 11, '#E8BA54', true, 4.5);
      const colors = ['#F7B4CA', '#B2DCFA', '#CBE7C8', '#DFC9FA', '#FDE29B'];
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
      const activeIdx = Math.floor(t * 1.4) % 5;
      days.forEach((d, i) => {
        const hx = 235 + i * 202;
        const lit = i === activeIdx;
        ctx.save();
        ctx.translate(hx, 235);
        ctx.rotate(Math.sin(t * 2.5 + i) * 0.04);
        ctx.scale(lit ? 1.09 : 1, lit ? 1.09 : 1);
        // hanger hook
        ctx.strokeStyle = '#9E7334';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(-42, 18);
        ctx.lineTo(42, 18);
        ctx.closePath();
        ctx.stroke();
        // cute shirt
        rr(ctx, -64, 18, 128, 178, 22, colors[i], true, lit ? 6 : 4);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.font = '800 24px "JetBrains Mono", monospace';
        ctx.fillText(d, 0, 120);
        if (lit) drawStar(ctx, 56, 20, 20, '#FFE48C', t * 3);
        ctx.restore();
      });
      drawBadge(ctx, 'FRONT TUCK + ROLL SLEEVES TWICE!', 640, 560, '#E68A57', '#FFF');
      break;
    }

    case 'pencil-clatter': {
      // Dramatic homeroom desk macro with yellow pencil slamming & bouncing!
      ctx.fillStyle = '#FFF4E6';
      ctx.fillRect(0, 0, 1280, 720);
      // sunlit wood desk surface
      rr(ctx, -40, 420, 1360, 340, 0, '#E2B488', true, 6);
      const p = Math.min(1, shotElapsed / 1.15);
      const px = 920 - p * 300;
      const py = p < 0.58 ? 80 + Math.pow(p / 0.58, 2) * 320 : 400 - Math.abs(Math.sin((p - 0.58) * 18)) * 78 * (1 - p);
      const rot = p < 0.85 ? p * 12.6 : 0.12;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      rr(ctx, -180, -28, 290, 56, 10, '#FFD447', true, 5);
      rr(ctx, -225, -28, 52, 56, 10, '#F58FB5', true, 5);
      ctx.fillStyle = '#F2D2B0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(110, -28);
      ctx.lineTo(175, 0);
      ctx.lineTo(110, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (p > 0.54) {
        drawBadge(ctx, 'CLATTER!!', 640, 235, '#FF457A', '#FFF', -0.07);
        drawStar(ctx, 430, 390, 28, '#FFE48C', t * 4);
        drawStar(ctx, 845, 390, 28, '#FFE48C', -t * 4);
      }
      break;
    }

    case 'highlighter-sus': {
      // Magnifying glass zooming across Momo's glowing cheek -> "0% MAKEUP DETECTED!"
      ctx.fillStyle = '#FFF5F8';
      ctx.fillRect(0, 0, 1280, 720);
      // magnifying lens zooming over cheek sparkles
      const scanX = 640 + Math.sin(t * 2.2) * 75;
      ctx.save();
      ctx.translate(scanX, 340);
      ctx.fillStyle = '#FFE4D1';
      ctx.strokeStyle = '#D85A8B';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 165, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // rosy cheek sheen + stars inside lens!
      ctx.fillStyle = 'rgba(255, 130, 165, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-18, 22, 74, 42, -0.1, 0, Math.PI * 2);
      ctx.fill();
      drawStar(ctx, 42, -45, 32, '#FFE88A', t * 2.5);
      drawStar(ctx, -64, -22, 22, '#FFFFFF', -t * 2);
      drawStar(ctx, 68, 52, 18, '#FFFFFF', t * 1.8);
      // handle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(118, 118);
      ctx.lineTo(240, 240);
      ctx.stroke();
      ctx.restore();
      drawBadge(ctx, '🔍  HIGHLIGHTER: 0% FOUND!', 640, 560, '#2B56C6', '#FFF');
      break;
    }

    case 'glow-meter': {
      // Giant animated Day 1 -> Day 30 meter climbing to 100% GLOW while cost stays $0.00!
      ctx.fillStyle = '#FFF8EC';
      ctx.fillRect(0, 0, 1280, 720);
      const fillP = Math.min(1, 0.2 + shotElapsed * 0.28);
      rr(ctx, 180, 250, 920, 120, 60, '#FFFFFF', true, 6);
      const grad = ctx.createLinearGradient(180, 0, 1100, 0);
      grad.addColorStop(0, '#F79EC0');
      grad.addColorStop(0.5, '#FDE49B');
      grad.addColorStop(1, '#7CE0B6');
      rr(ctx, 192, 262, Math.max(96, 896 * fillP), 96, 48, grad, false);
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
      ctx.fillText(`GLOW LEVEL: ${Math.round(fillP * 100)}% ✨`, 640, 326);
      drawBadge(ctx, 'DAY 1  →  DAY 30', 360, 465, '#D85A8B', '#FFF');
      drawBadge(ctx, 'TOTAL SPENT: $0.00', 900, 465, '#5C8258', '#FFF');
      break;
    }
  }
  ctx.restore();
}

export function drawMacroDemo(
  ctx: CanvasRenderingContext2D,
  demo: MacroDemoId,
  kicker: string | undefined,
  title: string | undefined,
  accent: string | undefined,
  t: number,
  shotElapsed: number
) {
  drawMacroDemoInner(ctx, demo, t, shotElapsed);
  drawHeaderRibbon(ctx, kicker, title, accent);
}

// EXACT TORN-PAPER VERTICAL SPLIT SCREEN (just like Lily's Teen Tips!)
export function drawTornSplit(
  ctx: CanvasRenderingContext2D,
  opts: {
    leftBg: string;
    rightBg: string;
    leftLabel: string;
    rightLabel: string;
    leftTitle: string;
    rightTitle: string;
    leftChar?: CharacterPlacement;
    rightChar?: CharacterPlacement;
    leftDemo?: MacroDemoId;
    rightDemo?: MacroDemoId;
  },
  shotElapsed: number,
  globalTimeSec: number
) {
  const buildLeftClip = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(648, 0);
    const pts = [
      [626, 70], [656, 130], [620, 210], [652, 290], [624, 370],
      [658, 450], [622, 530], [654, 610], [632, 720],
    ];
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(0, 720);
    ctx.closePath();
  };

  // Left half
  ctx.save();
  buildLeftClip();
  ctx.clip();
  ctx.fillStyle = opts.leftBg;
  ctx.fillRect(0, 0, 680, 720);
  if (opts.leftDemo) {
    ctx.save();
    ctx.translate(-217, 50);
    ctx.scale(0.84, 0.84);
    drawMacroDemoInner(ctx, opts.leftDemo, globalTimeSec, shotElapsed);
    ctx.restore();
  } else if (opts.leftChar) {
    drawCharacter(ctx, opts.leftChar.id, opts.leftChar.x, opts.leftChar.y, opts.leftChar.scale, {
      expr: opts.leftChar.expr,
      outfit: opts.leftChar.outfit,
      prop: opts.leftChar.prop,
      pose: opts.leftChar.pose,
      sweatDrops: opts.leftChar.sweatDrops,
      time: globalTimeSec,
    });
  }
  ctx.restore();

  // Right half
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(648, 0);
  ctx.lineTo(1280, 0);
  ctx.lineTo(1280, 720);
  ctx.lineTo(632, 720);
  const ptsR = [
    [654, 610], [622, 530], [658, 450], [624, 370],
    [652, 290], [620, 210], [656, 130], [626, 70],
  ];
  ptsR.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = opts.rightBg;
  ctx.fillRect(600, 0, 680, 720);
  if (opts.rightDemo) {
    ctx.save();
    ctx.translate(423, 50);
    ctx.scale(0.84, 0.84);
    drawMacroDemoInner(ctx, opts.rightDemo, globalTimeSec, shotElapsed);
    ctx.restore();
  } else if (opts.rightChar) {
    drawCharacter(ctx, opts.rightChar.id, opts.rightChar.x, opts.rightChar.y, opts.rightChar.scale, {
      expr: opts.rightChar.expr,
      outfit: opts.rightChar.outfit,
      prop: opts.rightChar.prop,
      pose: opts.rightChar.pose,
      glow: 0.8,
      floatingStars: true,
      time: globalTimeSec,
    });
  }
  ctx.restore();

  // White jagged torn-paper edge border!
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(648, -10);
  [
    [626, 70], [656, 130], [620, 210], [652, 290], [624, 370],
    [658, 450], [622, 530], [654, 610], [632, 730],
  ].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(75,36,53,0.18)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Top floating cards on both sides
  const s = easeOutBack(Math.min(1, shotElapsed / 0.3));
  ctx.save();
  ctx.translate(320, 86);
  ctx.scale(s, s);
  rr(ctx, -210, -44, 420, 88, 22, '#FFFFFF', true, 4);
  ctx.fillStyle = '#D83B73';
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(opts.leftLabel, 0, -14);
  ctx.fillStyle = INK;
  ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
  ctx.fillText(opts.leftTitle, 0, 22);
  ctx.restore();

  ctx.save();
  ctx.translate(960, 86);
  ctx.scale(s, s);
  rr(ctx, -210, -44, 420, 88, 22, '#FFFFFF', true, 4);
  ctx.fillStyle = '#4B8254';
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(opts.rightLabel, 0, -14);
  ctx.fillStyle = INK;
  ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
  ctx.fillText(opts.rightTitle, 0, 22);
  ctx.restore();
}

// GIANT SMARTPHONE INSERT OVER BLURRED BACKGROUND (exact Lily's Teen Tips move!)
export function drawPhoneInsert(
  ctx: CanvasRenderingContext2D,
  opts: {
    header: string;
    handle?: string;
    accent?: string;
    items: { user: string; text: string; tag?: string; color?: string }[];
    footer?: string;
  },
  shotElapsed: number
) {
  const s = easeOutBack(Math.min(1, shotElapsed / 0.32));
  const accent = opts.accent || '#D85A8B';
  ctx.save();
  ctx.translate(640, 340);
  ctx.scale(s, s);
  ctx.rotate(-0.02 + Math.sin(shotElapsed * 1.6) * 0.008);

  // pink phone body + shadow
  ctx.fillStyle = 'rgba(42,18,30,0.28)';
  ctx.beginPath();
  ctx.roundRect(-208, -280, 430, 560, 44);
  ctx.fill();
  rr(ctx, -216, -288, 432, 560, 42, '#F7A8C4', true, 5);
  rr(ctx, -200, -272, 400, 528, 32, '#FFFFFF', true, 3.5);
  // notch
  rr(ctx, -56, -258, 112, 22, 11, '#2B2232', false);

  // header bar
  ctx.fillStyle = INK;
  ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(opts.header, -172, -202);
  if (opts.handle) {
    ctx.fillStyle = accent;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(opts.handle, -172, -180);
  }
  ctx.strokeStyle = 'rgba(75,36,53,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-176, -166);
  ctx.lineTo(176, -166);
  ctx.stroke();

  // sliding message/comment rows popping in one by one!
  opts.items.forEach((item, i) => {
    const dt = shotElapsed - i * 0.28;
    if (dt < 0) return;
    const itemP = easeOutBack(Math.min(1, dt / 0.26));
    const iy = -142 + i * 94;
    ctx.save();
    ctx.translate((1 - itemP) * 60, iy);
    ctx.globalAlpha = Math.min(1, dt * 4);
    rr(ctx, -176, 0, 352, 80, 16, '#FFF7FA', true, 2.5);
    // avatar circle
    ctx.fillStyle = item.color || accent;
    ctx.beginPath();
    ctx.arc(-144, 40, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.user.slice(0, 1).toUpperCase(), -144, 46);
    // text
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(item.user, -112, 26);
    ctx.fillStyle = INK;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.text, -112, 52);
    if (item.tag) {
      ctx.fillStyle = '#E84D88';
      ctx.textAlign = 'right';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText(item.tag, 164, 26);
    }
    ctx.restore();
  });

  if (opts.footer) {
    rr(ctx, -160, 186, 320, 44, 22, accent, true, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText(opts.footer, 0, 214);
  }
  ctx.restore();
}
