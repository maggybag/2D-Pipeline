import { drawCharacter, drawClassmate } from './characters';
import { drawMacroDemo, drawPhoneInsert, drawTornSplit } from './macroScenes';
import { IconId, OverlaySpec, PopSticker, Shot } from './types';

const INK = '#4B2435';

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(Math.max(0, Math.min(1, x)) - 1, 3) + c1 * Math.pow(Math.max(0, Math.min(1, x)) - 1, 2);
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 22,
  fill = '#FFF9F4',
  shadowOffset = 7
) {
  ctx.save();
  ctx.fillStyle = 'rgba(75, 36, 53, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x + shadowOffset, y + shadowOffset, w, h, r);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWashiTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, angle: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-w / 2, -11, w, 22);
  ctx.strokeStyle = 'rgba(75,36,53,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2, -11, w, 22);
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = 'left'
): number {
  ctx.textAlign = align;
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

// Animated visual demonstrations showing Momo ACTUALLY doing every hack!
export function drawPropShowcase(
  ctx: CanvasRenderingContext2D,
  kind: Shot['propShowcase'],
  t: number,
  shotElapsed: number
) {
  if (!kind || kind === 'none') return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (kind) {
    case 'spoons-eye': {
      // Shimmering twin spoons gliding gently with frost sparkles & motion arrows!
      const glide = Math.sin(t * 2.6) * 24;
      [-1, 1].forEach((s) => {
        ctx.save();
        ctx.translate(640 + s * (135 + glide * 0.5), 290);
        ctx.rotate(s * 0.25);
        // frost halo
        ctx.fillStyle = 'rgba(180, 232, 255, 0.42)';
        ctx.beginPath();
        ctx.arc(0, -18, 42, 0, Math.PI * 2);
        ctx.fill();
        // spoon handle
        ctx.fillStyle = '#CFE4F2';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(-7, 12, 14, 78, 7);
        ctx.fill();
        ctx.stroke();
        // rounded metal spoon back
        ctx.fillStyle = '#EFF8FD';
        ctx.beginPath();
        ctx.ellipse(0, -16, 26, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // shiny highlight
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(-8, -24, 7, 14, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      // outward glide arrows
      ctx.strokeStyle = '#3B89C4';
      ctx.lineWidth = 5;
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(640 + s * 65, 345);
        ctx.quadraticCurveTo(640 + s * 135, 360, 640 + s * 205, 336);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(640 + s * 190, 326);
        ctx.lineTo(640 + s * 208, 336);
        ctx.lineTo(640 + s * 192, 352);
        ctx.stroke();
      });
      break;
    }

    case 'ice-drip': {
      // Melting cartoon ice cube with bouncing cold drips!
      ctx.translate(370, 260);
      ctx.fillStyle = '#CBEFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-36, -34, 72, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(-24, -22, 22, 14);
      // animated falling drips
      for (let i = 0; i < 3; i++) {
        const dy = 42 + ((t * 95 + i * 32) % 88);
        ctx.fillStyle = '#7DCDF4';
        ctx.beginPath();
        ctx.arc(-18 + i * 18, dy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'oat-pour': {
      // Animated golden honey drizzle pouring into ceramic oat bowl!
      ctx.save();
      ctx.translate(290, 280);
      // tilted honey dipper
      ctx.fillStyle = '#F7C142';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      const streamH = 72 + Math.sin(t * 5) * 14;
      ctx.beginPath();
      ctx.roundRect(-6, -90, 12, streamH, 6);
      ctx.fill();
      ctx.stroke();
      // bowl
      ctx.fillStyle = '#FFF4E6';
      ctx.beginPath();
      ctx.arc(0, 10, 62, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EFE0BF';
      ctx.beginPath();
      ctx.ellipse(0, 10, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // swirling golden honey puddle
      ctx.fillStyle = '#F5C242';
      ctx.beginPath();
      ctx.ellipse(0, 10, 28 + Math.sin(t * 4) * 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'steam-lip': {
      // Rising cozy warm steam curls above washcloth
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const sx = 540 + i * 68;
        const sy = 250 - ((t * 42 + i * 24) % 70);
        ctx.beginPath();
        ctx.moveTo(sx, sy + 26);
        ctx.quadraticCurveTo(sx + 16, sy + 12, sx, sy);
        ctx.stroke();
      }
      break;
    }

    case 'scrub-bubbles': {
      // Flying white soap/water scrub bubbles!
      for (let i = 0; i < 12; i++) {
        const bx = 430 + Math.sin(t * 3 + i * 1.4) * 95;
        const by = 320 - ((t * 58 + i * 25) % 130);
        const r = 8 + (i % 4) * 5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.strokeStyle = '#7EC4E0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'scent-mist': {
      // Soft floating pastel fragrance waves & vanilla stars
      for (let i = 0; i < 6; i++) {
        const mx = 340 + i * 44 + Math.sin(t * 2.5 + i) * 18;
        const my = 380 - ((t * 52 + i * 38) % 210);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 150, 0.5)' : 'rgba(176, 234, 224, 0.5)';
        ctx.beginPath();
        ctx.arc(mx, my, 14 + (i % 3) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'pencil-fall': {
      // Animated tumbling yellow pencil clattering to the desk!
      const p = Math.min(1, shotElapsed / 1.4);
      const px = 760 - p * 170;
      const bounce = p < 0.7 ? Math.pow(p / 0.7, 2) * 290 : 290 - Math.abs(Math.sin((p - 0.7) * 18)) * 42 * (1 - p);
      const py = 230 + bounce;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p * 11);
      ctx.fillStyle = '#FFD447';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(-38, -8, 66, 16);
      ctx.strokeRect(-38, -8, 66, 16);
      ctx.fillStyle = '#F58FB5';
      ctx.fillRect(-50, -8, 12, 16);
      ctx.strokeRect(-50, -8, 12, 16);
      ctx.fillStyle = '#F2D2B0';
      ctx.beginPath();
      ctx.moveTo(28, -8);
      ctx.lineTo(44, 0);
      ctx.lineTo(28, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (p > 0.65) {
        ctx.fillStyle = '#E04D7D';
        ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CLATTER!', 590, 480);
      }
      break;
    }

    case 'tissue-brow':
    case 'vaseline-lash':
    case 'hair-edges': {
      // Sparkling lift arcs pointing upward!
      const pulse = Math.sin(t * 5) * 8;
      ctx.strokeStyle = kind === 'vaseline-lash' ? '#4C82D4' : '#5EA876';
      ctx.lineWidth = 5;
      [-45, 0, 45].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(310 + ox, 310 + pulse);
        ctx.lineTo(310 + ox, 245 + pulse);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(300 + ox, 260 + pulse);
        ctx.lineTo(310 + ox, 244 + pulse);
        ctx.lineTo(320 + ox, 260 + pulse);
        ctx.stroke();
      });
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

// ── Clean Die-Cut Illustrated Icon Library (ZERO text clutter!) ───────────────
export function drawIllustratedIcon(
  ctx: CanvasRenderingContext2D,
  icon: IconId,
  t: number
) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;

  switch (icon) {
    case 'lipgloss': {
      // Glossy pink lip gloss tube + white cap + sparkle
      ctx.rotate(-0.22);
      ctx.fillStyle = '#F78EB4';
      ctx.beginPath();
      ctx.roundRect(-16, -6, 32, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E04D7D';
      ctx.beginPath();
      ctx.roundRect(-10, 4, 20, 28, 5);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-14, -40, 28, 34, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-10, 2, 5, 28);
      break;
    }
    case 'serum-30': {
      // Luxury pink glass dropper serum bottle with crisp $30 tag
      ctx.fillStyle = '#F7A8C4';
      ctx.beginPath();
      ctx.roundRect(-24, -14, 48, 56, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-18, 2, 36, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 15px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$30', 0, 20);
      ctx.fillStyle = '#DDE2EC';
      ctx.beginPath();
      ctx.roundRect(-11, -28, 22, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-7, -42, 14, 16, 7);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'dollar': {
      // Green dollar bill with subtle fold
      ctx.rotate(-0.12);
      ctx.fillStyle = '#7DC98A';
      ctx.beginPath();
      ctx.roundRect(-38, -22, 76, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#52A162';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 8);
      break;
    }
    case 'dollar-zero': {
      // Big gold/mint $0 coin badge
      ctx.fillStyle = '#E8F9EE';
      ctx.strokeStyle = '#3B9457';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2F8A4D';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$0', 0, 11);
      break;
    }
    case 'wallet-empty': {
      // Open brown leather wallet with little cartoon moth/dash showing empty!
      ctx.fillStyle = '#C9926E';
      ctx.beginPath();
      ctx.roundRect(-32, -18, 64, 42, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A87352';
      ctx.beginPath();
      ctx.roundRect(-32, -26, 64, 18, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath();
      ctx.roundRect(14, -4, 22, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E03E52';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$0', -6, 10);
      break;
    }
    case 'eye-puff': {
      // Sleepy half-closed eye with puffy blue-lavender bag under it
      ctx.fillStyle = '#EBD2DE';
      ctx.beginPath();
      ctx.ellipse(0, 12, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, -2, 28, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5B463C';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      // heavy drooping eyelid
      ctx.fillStyle = '#F2C2A2';
      ctx.beginPath();
      ctx.ellipse(0, -8, 28, 11, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(28, -2);
      ctx.lineTo(-28, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'zzz': {
      // Floating sleepy zZ letters
      ctx.fillStyle = '#6D7EB5';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('Z', -10, 10);
      ctx.fillText('Z', -10, 10);
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.strokeText('z', 14, -10);
      ctx.fillText('z', 14, -10);
      ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
      ctx.strokeText('z', 26, -24);
      ctx.fillText('z', 26, -24);
      break;
    }
    case 'water-drops': {
      // Sparkling sky-blue water droplets
      [
        [-14, 6, 15],
        [16, -6, 12],
        [4, 20, 10],
      ].forEach(([dx, dy, r]) => {
        ctx.fillStyle = '#89D3FF';
        ctx.beginPath();
        ctx.moveTo(dx, dy - r * 1.45);
        ctx.quadraticCurveTo(dx + r * 1.2, dy + r * 0.4, dx, dy + r);
        ctx.quadraticCurveTo(dx - r * 1.2, dy + r * 0.4, dx, dy - r * 1.45);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dx - r * 0.28, dy + r * 0.15, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'backpack': {
      // Pastel school backpack
      ctx.fillStyle = '#F59BB8';
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 52, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE0EC';
      ctx.beginPath();
      ctx.roundRect(-16, 4, 32, 20, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -22, 10, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'book': {
      // Cute tilted blue school notebook
      ctx.rotate(-0.12);
      ctx.fillStyle = '#6FA8E6';
      ctx.beginPath();
      ctx.roundRect(-22, -28, 44, 56, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3B6EB0';
      ctx.fillRect(-22, -28, 10, 56);
      ctx.strokeRect(-22, -28, 10, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-4, -14, 18, 12);
      break;
    }
    case 'bulb-harsh': {
      // Harsh yellow buzzing light bulb with sharp glare rays
      ctx.strokeStyle = '#E8AD1C';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 28, -4 + Math.sin(a) * 28);
        ctx.lineTo(Math.cos(a) * 38, -4 + Math.sin(a) * 38);
        ctx.stroke();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.fillStyle = '#FFF394';
      ctx.beginPath();
      ctx.arc(0, -6, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9BA4B5';
      ctx.beginPath();
      ctx.roundRect(-10, 14, 20, 16, 4);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'messy-hair': {
      // Frizzy tangly hair puff icon with tiny flyaway curls
      ctx.fillStyle = '#402824';
      [
        [-14, 2, 18],
        [14, 2, 18],
        [0, -10, 20],
        [-22, 16, 12],
        [22, 16, 12],
      ].forEach(([hx, hy, r]) => {
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = '#2B1816';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.quadraticCurveTo(-30, -34, -14, -36);
      ctx.moveTo(18, -22);
      ctx.quadraticCurveTo(32, -32, 16, -36);
      ctx.stroke();
      break;
    }
    case 'battery-low': {
      // Red 12% low-battery icon
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-34, -18, 62, 36, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(28, -8, 7, 16);
      ctx.fillStyle = '#E0485C';
      ctx.beginPath();
      ctx.roundRect(-29, -13, 14, 26, 3);
      ctx.fill();
      break;
    }
    case 'calendar-30': {
      // Mini pink flip calendar reading 30
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 56, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E96A8E';
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 18, [10, 10, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('30', 0, 18);
      break;
    }
    case 'highlighter': {
      // Shimmering gold highlighter stick + sparkles
      ctx.rotate(-0.42);
      ctx.fillStyle = '#FFE48C';
      ctx.beginPath();
      ctx.roundRect(-14, -18, 28, 52, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF9E2';
      ctx.beginPath();
      ctx.roundRect(-12, -34, 24, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E67DA5';
      ctx.fillRect(-10, -2, 20, 18);
      break;
    }
    case 'spoon-ice': {
      // Gleaming icy metal teaspoon + frost ring
      ctx.rotate(-0.2);
      ctx.fillStyle = 'rgba(155, 224, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(0, -14, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D5E6F2';
      ctx.beginPath();
      ctx.roundRect(-5, 4, 10, 38, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2FAFE';
      ctx.beginPath();
      ctx.ellipse(0, -14, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-5, -20, 4, 9, -0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'ice-cube': {
      // Melting glossy blue ice cube
      ctx.fillStyle = '#CBEFFF';
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 44, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(-16, -14, 16, 10);
      ctx.fillStyle = '#7DCDF4';
      ctx.beginPath();
      ctx.arc(10, 30, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'oat-bowl': {
      // Cozy cream ceramic bowl filled with oats & golden honey swirl
      ctx.fillStyle = '#FFF5E8';
      ctx.beginPath();
      ctx.arc(0, 2, 30, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EFE0BF';
      ctx.beginPath();
      ctx.ellipse(0, 2, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5C242';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'honey-dipper': {
      // Golden dripping honey jar/dipper
      ctx.fillStyle = '#F5BE38';
      ctx.beginPath();
      ctx.roundRect(-20, -14, 40, 40, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF7EB';
      ctx.beginPath();
      ctx.roundRect(-22, -24, 44, 12, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD966';
      ctx.beginPath();
      ctx.ellipse(-6, 4, 5, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lemon': {
      // Vibrant illustrated yellow lemon slice with citrus segments!
      ctx.fillStyle = '#FFE14D';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFCE0';
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD233';
      for (let i = 0; i < 6; i++) {
        const a1 = (i / 6) * Math.PI * 2 + 0.08;
        const a2 = ((i + 1) / 6) * Math.PI * 2 - 0.08;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 21, a1, a2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#6EA85C';
      ctx.beginPath();
      ctx.ellipse(22, -24, 11, 6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'baking-soda': {
      // Classic bright orange baking soda carton box!
      ctx.fillStyle = '#F79A3E';
      ctx.beginPath();
      ctx.roundRect(-24, -30, 48, 60, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF5D6';
      ctx.beginPath();
      ctx.arc(0, -4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E04D2E';
      ctx.fillRect(-16, 16, 32, 8);
      break;
    }
    case 'toothpaste': {
      // Tilted mint & white striped toothpaste tube squeezing a swirl!
      ctx.rotate(-0.4);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-18, 28);
      ctx.lineTo(-10, -22);
      ctx.lineTo(10, -22);
      ctx.lineTo(18, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38B2AC';
      ctx.fillRect(-13, -4, 26, 14);
      ctx.fillStyle = '#E04868';
      ctx.fillRect(-12, 10, 24, 6);
      // Cap/nozzle
      ctx.fillStyle = '#89D3FF';
      ctx.beginPath();
      ctx.roundRect(-7, -34, 14, 12, 3);
      ctx.fill();
      ctx.stroke();
      // Mint toothpaste swirl peeking out
      ctx.fillStyle = '#6BE3D5';
      ctx.beginPath();
      ctx.arc(0, -40, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'germ-hand': {
      // Cute hand icon with green germ dots
      ctx.fillStyle = '#F2C2A2';
      ctx.beginPath();
      ctx.roundRect(-18, -8, 36, 34, 12);
      ctx.fill();
      ctx.stroke();
      [-14, -4, 6, 16].forEach((fx, i) => {
        ctx.beginPath();
        ctx.roundRect(fx - 4, -26 - (i === 1 || i === 2 ? 6 : 0), 8, 22, 4);
        ctx.fill();
        ctx.stroke();
      });
      // Green cartoon germs
      ctx.fillStyle = '#67B856';
      [
        [-22, -14, 7],
        [24, -6, 8],
        [2, 2, 6],
      ].forEach(([gx, gy, r]) => {
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }
    case 'tissue': {
      // Crisp folded soft white tissue
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-26, 16);
      ctx.quadraticCurveTo(-24, -24, -4, -18);
      ctx.quadraticCurveTo(14, -28, 26, -6);
      ctx.quadraticCurveTo(22, 24, -26, 16);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'toothbrush': {
      // Clean pastel mint beauty toothbrush
      ctx.rotate(-0.48);
      ctx.fillStyle = '#7CE0C2';
      ctx.beginPath();
      ctx.roundRect(-5, -34, 10, 68, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(5, -34, 14, 20, 3);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'vaseline': {
      // Iconic blue-lid cream petroleum jelly jar!
      ctx.fillStyle = '#FFF7CE';
      ctx.beginPath();
      ctx.roundRect(-24, -12, 48, 38, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2F65B8';
      ctx.beginPath();
      ctx.roundRect(-26, -24, 52, 14, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DCEBFF';
      ctx.beginPath();
      ctx.roundRect(-16, -2, 32, 16, 4);
      ctx.fill();
      break;
    }
    case 'washcloth': {
      // Soft warm pink damp washcloth + tiny steam wisps
      ctx.fillStyle = '#F7C6D6';
      ctx.beginPath();
      ctx.roundRect(-26, -8, 52, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 3.5;
      [-12, 0, 12].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx, -14);
        ctx.quadraticCurveTo(sx + 5, -24, sx - 2, -32);
        ctx.stroke();
      });
      break;
    }
    case 'sugar-jar': {
      // Sparkly sugar jar
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.roundRect(-22, -16, 44, 44, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5B8C9';
      ctx.beginPath();
      ctx.roundRect(-24, -26, 48, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DCE6F0';
      ctx.beginPath();
      ctx.arc(-6, 10, 4, 0, Math.PI * 2);
      ctx.arc(8, 14, 3.5, 0, Math.PI * 2);
      ctx.arc(2, 2, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'beet': {
      // Glossy magenta beetroot with leafy stems
      ctx.strokeStyle = '#5FA156';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(-10, -34);
      ctx.moveTo(0, -18);
      ctx.lineTo(10, -34);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.fillStyle = '#B8235D';
      ctx.beginPath();
      ctx.arc(0, 4, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E84F89';
      ctx.beginPath();
      ctx.arc(0, 4, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'strawberry': {
      // Cute red strawberry with seeds & green crown
      ctx.fillStyle = '#F04E6B';
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.quadraticCurveTo(-28, 6, -20, -16);
      ctx.quadraticCurveTo(0, -24, 20, -16);
      ctx.quadraticCurveTo(28, 6, 0, 30);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#68B262';
      ctx.beginPath();
      ctx.ellipse(-9, -18, 9, 5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(9, -18, 9, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE88A';
      [
        [-8, -2],
        [8, -2],
        [0, 10],
        [-7, 14],
        [7, 14],
      ].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'scarf': {
      // Soft folded lilac satin hair scarf
      ctx.fillStyle = '#D9B6F2';
      ctx.beginPath();
      ctx.roundRect(-28, -14, 56, 30, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#B88EE0';
      ctx.beginPath();
      ctx.moveTo(-12, 12);
      ctx.lineTo(-22, 32);
      ctx.lineTo(-4, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'pillow': {
      // Fluffy ruffled lavender pillow
      ctx.fillStyle = '#ECE6FF';
      ctx.beginPath();
      ctx.roundRect(-30, -20, 60, 40, 14);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(75,36,53,0.22)';
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.lineTo(12, 2);
      ctx.stroke();
      break;
    }
    case 'lotion': {
      // Cream & blush pump body lotion bottle
      ctx.fillStyle = '#FFF3E8';
      ctx.beginPath();
      ctx.roundRect(-18, -12, 36, 44, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5B8C9';
      ctx.beginPath();
      ctx.roundRect(-12, -30, 24, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-16, -34, 34, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE49B';
      ctx.fillRect(-12, 6, 24, 14);
      break;
    }
    case 'vanilla': {
      // Warm amber vanilla extract drop bottle + blossom star
      ctx.fillStyle = '#B8723E';
      ctx.beginPath();
      ctx.roundRect(-15, -14, 30, 42, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF4DA';
      ctx.fillRect(-11, 2, 22, 16);
      ctx.fillStyle = '#523426';
      ctx.fillRect(-9, -26, 18, 12);
      ctx.strokeRect(-9, -26, 18, 12);
      break;
    }
    case 'conditioner': {
      // Mint hair conditioner bottle + tiny sparkle
      ctx.fillStyle = '#A8E5CF';
      ctx.beginPath();
      ctx.roundRect(-18, -16, 36, 48, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-10, -28, 20, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-12, 4, 24, 14);
      break;
    }
    case 'perfume': {
      // Pastel glass perfume bottle
      ctx.fillStyle = '#FFD3E4';
      ctx.beginPath();
      ctx.roundRect(-22, -12, 44, 42, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath();
      ctx.roundRect(-9, -28, 18, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7, 2, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'hanger': {
      // Golden coat hanger holding a pink tee
      ctx.strokeStyle = '#D9A74B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -28, 7, Math.PI, Math.PI * 0.2);
      ctx.moveTo(0, -21);
      ctx.lineTo(-26, -4);
      ctx.lineTo(26, -4);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#F7B5C8';
      ctx.beginPath();
      ctx.roundRect(-20, -4, 40, 34, 7);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'sun-window': {
      // Bright sunny golden morning sun
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#F5B82E';
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
        ctx.stroke();
      }
      break;
    }
    case 'clock': {
      // Classic round wall clock
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#4E7BB5';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -17);
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 7);
      ctx.stroke();
      break;
    }
    case 'bell': {
      // Ringing golden school bell
      ctx.rotate(Math.sin(t * 20) * 0.14);
      ctx.fillStyle = '#FFD447';
      ctx.beginPath();
      ctx.moveTo(-24, 14);
      ctx.quadraticCurveTo(-22, -24, 0, -26);
      ctx.quadraticCurveTo(22, -24, 24, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5A623';
      ctx.beginPath();
      ctx.arc(0, 18, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'shoe': {
      // Cute pink sneaker flying in panic!
      ctx.rotate(-0.18);
      ctx.fillStyle = '#F598B5';
      ctx.beginPath();
      ctx.moveTo(-28, 12);
      ctx.quadraticCurveTo(-18, -18, 4, -10);
      ctx.lineTo(24, 6);
      ctx.quadraticCurveTo(32, 10, 28, 18);
      ctx.lineTo(-28, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-28, 12, 56, 7);
      ctx.strokeRect(-28, 12, 56, 7);
      break;
    }
    case 'camera': {
      // Cute pastel pink camera shutter icon
      ctx.fillStyle = '#F7A8C4';
      ctx.beginPath();
      ctx.roundRect(-28, -18, 56, 40, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#557A95';
      ctx.beginPath();
      ctx.arc(0, 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'trophy': {
      // Shining golden trophy cup
      ctx.fillStyle = '#FFD447';
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.lineTo(20, -24);
      ctx.quadraticCurveTo(20, 8, 0, 12);
      ctx.quadraticCurveTo(-20, 8, -20, -24);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-6, 12, 12, 12);
      ctx.strokeRect(-6, 12, 12, 12);
      ctx.fillRect(-16, 24, 32, 8);
      ctx.strokeRect(-16, 24, 32, 8);
      break;
    }
    case 'sparkles': {
      // Twin golden 4-point sparkles
      ctx.fillStyle = '#FFE066';
      [
        [-8, -4, 18],
        [18, 12, 11],
      ].forEach(([sx, sy, r]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - r);
        ctx.quadraticCurveTo(sx, sy, sx + r, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + r);
        ctx.quadraticCurveTo(sx, sy, sx - r, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      break;
    }
    case 'heart': {
      ctx.fillStyle = '#F25E8B';
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(-30, 0, -22, -16);
      ctx.quadraticCurveTo(-12, -28, 0, -14);
      ctx.quadraticCurveTo(12, -28, 22, -16);
      ctx.quadraticCurveTo(30, 0, 0, 22);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'question': {
      ctx.fillStyle = '#E64980';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('?', 0, 18);
      ctx.fillText('?', 0, 18);
      break;
    }
    case 'check-circle': {
      ctx.fillStyle = '#479C63';
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-3, 10);
      ctx.lineTo(13, -10);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// Kinetic die-cut illustrated icon stickers, meters & rare punch stamps!
export function drawPopups(ctx: CanvasRenderingContext2D, popups: PopSticker[] | undefined, shotElapsed: number) {
  if (!popups || popups.length === 0) return;
  popups.forEach((pop, idx) => {
    const dt = shotElapsed - pop.at;
    if (dt < 0) return;
    const enter = easeOutBack(Math.min(1, dt / 0.25));
    const idleBob = Math.sin(shotElapsed * 3.2 + idx * 1.6) * 3.2;
    ctx.save();
    ctx.translate(pop.x, pop.y + idleBob);
    ctx.rotate(pop.angle ?? 0);
    ctx.scale(enter, enter);

    if (pop.kind === 'icon' || pop.icon) {
      // Clean circular white die-cut sticker medallion with illustrated icon (ZERO text spam!)
      const sz = pop.size ?? 1;
      ctx.save();
      ctx.scale(sz, sz);
      // Soft ambient drop shadow
      ctx.fillStyle = 'rgba(42, 20, 32, 0.16)';
      ctx.beginPath();
      ctx.arc(4, 7, 50, 0, Math.PI * 2);
      ctx.fill();
      // Crisp white die-cut circle background
      ctx.fillStyle = pop.color || '#FFFDFB';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle delicate inner rim
      ctx.strokeStyle = 'rgba(75, 36, 53, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (pop.icon) {
        drawIllustratedIcon(ctx, pop.icon, shotElapsed);
      }

      // Optional crisp animated red X / prohibition ring slamming over bad items (lemon, toothpaste, lipgloss, $30 serum!)
      if (pop.crossed) {
        const xp = easeOutBack(Math.min(1, Math.max(0, (dt - 0.12) / 0.22)));
        if (xp > 0.02) {
          ctx.save();
          ctx.scale(1.45 - 0.45 * xp, 1.45 - 0.45 * xp);
          ctx.strokeStyle = '#E03E52';
          ctx.lineWidth = 8.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 42, 0, Math.PI * 2);
          ctx.moveTo(-29, 29);
          ctx.lineTo(29, -29);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Tiny optional micro-label ONLY when truly needed (e.g. "$0", "$30", "1/7")
      if (pop.text) {
        ctx.font = '800 14px "JetBrains Mono", monospace';
        const tw = ctx.measureText(pop.text).width;
        ctx.fillStyle = pop.crossed ? '#E03E52' : INK;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-(tw + 18) / 2, 36, tw + 18, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, 0, 54);
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    const label = pop.text ?? '';

    if (pop.kind === 'money-zero') {
      // Illustrated green dollar bill + bold $0 / crossed-out badge!
      drawCard(ctx, -118, -56, 236, 112, 20, '#F1FAF3', 7);
      // mini green dollar bill icon on left
      ctx.save();
      ctx.translate(-68, -2);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#7DC98A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-34, -20, 68, 40, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#53A162';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 6);
      // red slash across bill
      ctx.strokeStyle = '#E03E52';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, 18);
      ctx.lineTo(26, -18);
      ctx.stroke();
      ctx.restore();
      // Crisp text right
      ctx.textAlign = 'left';
      ctx.fillStyle = pop.color || '#2F8A4D';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText(label, -16, pop.sub ? 0 : 9);
      if (pop.sub) {
        ctx.fillStyle = '#5A6B5F';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(pop.sub, -16, 24);
      }
    } else if (pop.kind === 'rule-ban') {
      // Bold prohibition circle badge + label
      drawCard(ctx, -148, -42, 296, 84, 22, '#FFF2F5', 7);
      ctx.save();
      ctx.translate(-100, 0);
      ctx.fillStyle = '#FFE0E8';
      ctx.strokeStyle = '#E03E52';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, 16);
      ctx.lineTo(16, -16);
      ctx.stroke();
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#C92A47';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.fillText(label, -62, pop.sub ? -3 : 7);
      if (pop.sub) {
        ctx.fillStyle = '#7A4C58';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(pop.sub, -62, 19);
      }
    } else if (pop.kind === 'meter') {
      // Live animated Glow / Energy Progress Bar!
      const target = Math.max(0, Math.min(100, pop.value ?? 50));
      const fillP = target * Math.min(1, dt / 0.75);
      drawCard(ctx, -142, -40, 284, 80, 18, '#FFFFFF', 7);
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.fillText(label, -120, -10);
      ctx.textAlign = 'right';
      ctx.fillStyle = pop.color || '#E64980';
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(fillP)}%`, 120, -10);
      // Track
      ctx.fillStyle = '#EFE9ED';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-120, 6, 240, 20, 10);
      ctx.fill();
      ctx.stroke();
      // Animated fill
      if (fillP > 1) {
        ctx.fillStyle = pop.color || '#E64980';
        ctx.beginPath();
        ctx.roundRect(-118, 8, Math.max(12, 236 * (fillP / 100)), 16, 8);
        ctx.fill();
      }
    } else if (pop.kind === 'check') {
      ctx.font = '800 19px "Bricolage Grotesque", sans-serif';
      const tw = ctx.measureText(label).width;
      const w = Math.max(200, tw + 82);
      drawCard(ctx, -w / 2, -29, w, 58, 29, '#F0FBF4', 6);
      ctx.fillStyle = '#479C63';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-w / 2 + 30, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 22, 0);
      ctx.lineTo(-w / 2 + 28, 7);
      ctx.lineTo(-w / 2 + 39, -7);
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '800 19px "Bricolage Grotesque", sans-serif';
      ctx.fillText(label, -w / 2 + 58, 7);
    } else if (pop.kind === 'stamp') {
      // Dramatic double-bordered comic rubber stamp!
      ctx.font = '800 29px "Bricolage Grotesque", sans-serif';
      const tw = ctx.measureText(label).width;
      const w = Math.max(210, tw + 48);
      const col = pop.color || '#E03E52';
      ctx.fillStyle = 'rgba(255, 252, 248, 0.94)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -34, w, pop.sub ? 76 : 64, 12);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-w / 2 + 7, -27, w - 14, (pop.sub ? 76 : 64) - 14, 8);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, pop.sub ? 2 : 9);
      if (pop.sub) {
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.fillText(pop.sub, 0, 27);
      }
    } else if (pop.kind === 'toast') {
      drawCard(ctx, -180, -37, 360, 74, 18, '#FFFFFF', 6);
      ctx.fillStyle = pop.color || '#D85A8B';
      ctx.beginPath();
      ctx.arc(-140, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', -140, 6);
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.fillText(label, -106, pop.sub ? -4 : 6);
      if (pop.sub) {
        ctx.fillStyle = '#7A5465';
        ctx.font = '600 13.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(pop.sub, -106, 18);
      }
    } else if (pop.kind === 'bubble') {
      ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
      const tw = ctx.measureText(label).width;
      const w = tw + 46;
      drawCard(ctx, -w / 2, -28, w, 56, 26, pop.color || '#FFF9F4', 5);
      // cute comic speech pointer tail
      ctx.fillStyle = pop.color || '#FFF9F4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 26);
      ctx.lineTo(0, 40);
      ctx.lineTo(12, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pop.color || '#FFF9F4';
      ctx.fillRect(-14, 21, 28, 7);
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, 7);
    } else if (pop.kind === 'emoji') {
      ctx.font = '700 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, 18);
    } else {
      ctx.font = '800 23px "Bricolage Grotesque", sans-serif';
      const tw = ctx.measureText(label).width;
      const w = Math.max(176, tw + 44);
      ctx.fillStyle = pop.color || '#E64980';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -28, w, pop.sub ? 70 : 54, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, pop.sub ? -1 : 8);
      if (pop.sub) {
        ctx.font = '700 12.5px "JetBrains Mono", monospace';
        ctx.fillText(pop.sub, 0, 23);
      }
    }
    ctx.restore();
  });
}

export function drawOverlay(
  ctx: CanvasRenderingContext2D,
  overlay: OverlaySpec | undefined,
  shotElapsed: number,
  shotDuration: number,
  globalTimeSec = 0
) {
  if (!overlay || overlay.type === 'none') return;

  const enterP = Math.min(1, shotElapsed / 0.36);
  const s = easeOutBack(enterP);
  const fadeOut =
    shotDuration > 1.2 && shotElapsed > shotDuration - 0.3
      ? Math.max(0, (shotDuration - shotElapsed) / 0.3)
      : 1;

  ctx.save();
  ctx.globalAlpha = Math.min(1, enterP * 2.4) * fadeOut;

  switch (overlay.type) {
    case 'torn-split': {
      drawTornSplit(ctx, overlay, shotElapsed, globalTimeSec);
      break;
    }

    case 'phone-insert': {
      drawPhoneInsert(ctx, overlay, shotElapsed);
      break;
    }

    case 'macro-demo': {
      drawMacroDemo(ctx, overlay.demo, overlay.kicker, overlay.title, overlay.accent, globalTimeSec, shotElapsed);
      break;
    }

    case 'trio-split': {
      // 3-panel vertical comic split just like competitor video!
      const pw = 1280 / 3;
      overlay.panels.forEach((p, idx) => {
        const delay = idx * 0.22;
        const pIn = easeOutBack(Math.min(1, Math.max(0, (shotElapsed - delay) / 0.32)));
        ctx.save();
        ctx.beginPath();
        ctx.rect(idx * pw, 0, pw, 720);
        ctx.clip();
        ctx.translate(0, (1 - pIn) * 140);
        ctx.fillStyle = p.bg;
        ctx.fillRect(idx * pw, 0, pw, 720);
        // subtle vertical rays
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(idx * pw + 40, 0, 70, 720);
        ctx.fillRect(idx * pw + 220, 0, 50, 720);
        // character inside panel
        if (p.charId) {
          drawCharacter(ctx, p.charId, idx * pw + pw / 2, 650, 0.86, {
            expr: p.expr ?? 'sweet',
            outfit: p.outfit ?? 'cardigan',
            prop: p.prop ?? 'none',
            pose: p.pose ?? 'idle',
            time: globalTimeSec,
          });
        } else if (p.icon) {
          ctx.font = '700 120px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.icon, idx * pw + pw / 2, 410);
        }
        // top pill ribbon
        drawCard(ctx, idx * pw + 34, 48, pw - 68, 86, 20, '#FFFFFF', 5);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
        ctx.fillText(p.label, idx * pw + pw / 2, 86);
        ctx.fillStyle = '#D85A8B';
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.fillText(p.sub, idx * pw + pw / 2, 114);
        ctx.restore();
      });
      // crisp white dividers
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      [pw, pw * 2].forEach((dx) => {
        ctx.beginPath();
        ctx.moveTo(dx, 0);
        ctx.lineTo(dx, 720);
        ctx.stroke();
      });
      break;
    }

    case 'diag-split': {
      // Diagonal split screen just like competitor video!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(720, 0);
      ctx.lineTo(560, 720);
      ctx.lineTo(0, 720);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = overlay.leftBg;
      ctx.fillRect(0, 0, 740, 720);
      if (overlay.leftChar) {
        drawCharacter(ctx, overlay.leftChar.id, overlay.leftChar.x, overlay.leftChar.y, overlay.leftChar.scale, {
          expr: overlay.leftChar.expr,
          outfit: overlay.leftChar.outfit,
          prop: overlay.leftChar.prop,
          pose: overlay.leftChar.pose,
          time: globalTimeSec,
          sweatDrops: overlay.leftChar.sweatDrops,
        });
      }
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(720, 0);
      ctx.lineTo(1280, 0);
      ctx.lineTo(1280, 720);
      ctx.lineTo(560, 720);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = overlay.rightBg;
      ctx.fillRect(540, 0, 740, 720);
      if (overlay.rightChar) {
        drawCharacter(ctx, overlay.rightChar.id, overlay.rightChar.x, overlay.rightChar.y, overlay.rightChar.scale, {
          expr: overlay.rightChar.expr,
          outfit: overlay.rightChar.outfit,
          prop: overlay.rightChar.prop,
          pose: overlay.rightChar.pose,
          time: globalTimeSec,
          glow: 0.7,
          floatingStars: true,
        });
      }
      ctx.restore();

      // crisp white diagonal slash
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(720, 0);
      ctx.lineTo(560, 720);
      ctx.stroke();

      // top badges
      drawCard(ctx, 76, 52, 390, 86, 20, '#FFFFFF', 5);
      ctx.fillStyle = '#C93A63';
      ctx.font = '800 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.leftLabel, 271, 82);
      ctx.fillStyle = INK;
      ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.leftTitle, 271, 118);

      drawCard(ctx, 796, 52, 410, 86, 20, '#FFFFFF', 5);
      ctx.fillStyle = '#4B8254';
      ctx.font = '800 14px "JetBrains Mono", monospace';
      ctx.fillText(overlay.rightLabel, 1001, 82);
      ctx.fillStyle = INK;
      ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.rightTitle, 1001, 118);
      break;
    }

    case 'title-card': {
      ctx.translate(640, 295);
      ctx.scale(0.88 + 0.12 * s, 0.88 + 0.12 * s);
      ctx.translate(-640, -295);
      drawCard(ctx, 210, 148, 860, 286, 28, '#FFF9F4', 10);
      drawWashiTape(ctx, 270, 148, 92, -0.25, '#F5B8C9');
      drawWashiTape(ctx, 1010, 148, 92, 0.25, '#FDE49B');
      ctx.fillStyle = overlay.accent || '#D85A8B';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.kicker.toUpperCase(), 640, 216);
      ctx.fillStyle = INK;
      ctx.font = '700 46px "Bricolage Grotesque", sans-serif';
      const nextY = drawWrappedText(ctx, overlay.title, 640, 278, 760, 54, 'center');
      if (overlay.subtitle) {
        ctx.fillStyle = '#7C5465';
        ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
        drawWrappedText(ctx, overlay.subtitle, 640, nextY + 12, 720, 32, 'center');
      }
      break;
    }

    case 'stamp': {
      const cx = overlay.x ?? 930;
      const cy = overlay.y ?? 168;
      ctx.translate(cx, cy);
      ctx.rotate(overlay.angle ?? -0.09);
      const bounce = Math.min(1.12, 1.35 - 0.35 * Math.min(1, shotElapsed / 0.22));
      ctx.scale(bounce, bounce);
      const color = overlay.color || '#D83B73';
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-170, -46, 340, overlay.sub ? 96 : 74, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.text, 0, overlay.sub ? -2 : 10);
      if (overlay.sub) {
        ctx.font = '700 17px "JetBrains Mono", monospace';
        ctx.fillText(overlay.sub, 0, 28);
      }
      break;
    }

    case 'habit-badge': {
      ctx.translate(640, 114);
      ctx.scale(0.85 + 0.15 * s, 0.85 + 0.15 * s);
      ctx.translate(-640, -114);
      const accent = overlay.color || '#D85A8B';
      drawCard(ctx, 290, 44, 700, 122, 24, '#FFF9F4', 7);
      ctx.fillStyle = accent;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(318, 66, 122, 78, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('HABIT', 379, 94);
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.fillText(`${overlay.number}/${overlay.total}`, 379, 128);
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.title, 464, 102);
      ctx.fillStyle = '#755162';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(overlay.subtitle, 464, 134);
      break;
    }

    case 'counter-pill': {
      drawCard(ctx, 42, 42, 296, 76, 18, '#FFF9F4', 5);
      ctx.fillStyle = overlay.color || '#D85A8B';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(overlay.label.toUpperCase(), 66, 70);
      ctx.fillStyle = INK;
      ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.value, 66, 100);
      break;
    }

    case 'dont-do': {
      ctx.translate(640, 310);
      ctx.scale(0.92 + 0.08 * s, 0.92 + 0.08 * s);
      ctx.translate(-640, -310);
      drawCard(ctx, 350, 56, 580, 62, 16, '#FFF9F4', 5);
      ctx.fillStyle = INK;
      ctx.font = '700 26px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.title, 640, 96);

      drawCard(ctx, 130, 148, 480, 360, 24, '#FFF0F3', 8);
      drawWashiTape(ctx, 370, 148, 108, -0.05, '#F29BB2');
      ctx.fillStyle = '#C93A63';
      ctx.beginPath();
      ctx.roundRect(164, 178, 152, 42, 12);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.font = '800 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✕  DON’T', 240, 206);
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.dontTitle, 164, 266);
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#6A3F50';
      let dy = 316;
      overlay.dontBullets.forEach((b) => {
        dy = drawWrappedText(ctx, `• ${b}`, 164, dy, 412, 30, 'left') + 10;
      });

      drawCard(ctx, 670, 148, 480, 360, 24, '#F1FAF2', 8);
      drawWashiTape(ctx, 910, 148, 108, 0.05, '#9DBB98');
      ctx.fillStyle = '#4B8254';
      ctx.beginPath();
      ctx.roundRect(704, 178, 130, 42, 12);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.font = '800 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓  DO', 769, 206);
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.doTitle, 704, 266);
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#3B5E42';
      let ry = 316;
      overlay.doBullets.forEach((b) => {
        ry = drawWrappedText(ctx, `• ${b}`, 704, ry, 412, 30, 'left') + 10;
      });
      break;
    }

    case 'recipe-card': {
      const cardX = 530;
      const cardY = 82;
      const cardW = 674;
      const stepH = 82;
      const cardH = Math.min(470, 140 + overlay.steps.length * stepH + (overlay.note ? 44 : 0));
      ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
      ctx.scale(0.92 + 0.08 * s, 0.92 + 0.08 * s);
      ctx.translate(-(cardX + cardW / 2), -(cardY + cardH / 2));
      drawCard(ctx, cardX, cardY, cardW, cardH, 24, '#FFF9F4', 8);
      drawWashiTape(ctx, cardX + cardW / 2, cardY, 120, -0.02, overlay.accent || '#FDE49B');
      ctx.textAlign = 'left';
      ctx.fillStyle = overlay.accent || '#D85A8B';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText(overlay.kicker.toUpperCase(), cardX + 34, cardY + 46);
      ctx.fillStyle = INK;
      ctx.font = '700 30px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.title, cardX + 34, cardY + 86);
      overlay.steps.forEach((st, idx) => {
        const sy = cardY + 114 + idx * stepH;
        const stepIn = Math.min(1, Math.max(0, (shotElapsed - idx * 0.25) / 0.28));
        ctx.save();
        ctx.globalAlpha *= 0.25 + 0.75 * stepIn;
        ctx.fillStyle = idx % 2 === 0 ? '#FFF2F6' : '#F4F9F2';
        ctx.beginPath();
        ctx.roundRect(cardX + 28, sy, cardW - 56, 68, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(75,36,53,0.12)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = overlay.accent || '#D85A8B';
        ctx.beginPath();
        ctx.arc(cardX + 64, sy + 34, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.textAlign = 'center';
        ctx.font = '800 18px "JetBrains Mono", monospace';
        ctx.fillText(st.badge || String(idx + 1), cardX + 64, sy + 40);
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
        ctx.fillText(st.label, cardX + 98, sy + 29);
        ctx.fillStyle = '#6A4757';
        ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(st.detail, cardX + 98, sy + 53);
        ctx.restore();
      });
      if (overlay.note) {
        ctx.fillStyle = '#7C5465';
        ctx.font = 'italic 600 17px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(overlay.note, cardX + 34, cardY + cardH - 22);
      }
      break;
    }

    case 'polaroid-compare': {
      if (overlay.title) {
        drawCard(ctx, 360, 42, 560, 56, 16, '#FFF9F4', 5);
        ctx.fillStyle = INK;
        ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(overlay.title, 640, 78);
      }
      ctx.save();
      ctx.translate(330, 326);
      ctx.rotate(-0.045);
      drawCard(ctx, -185, -185, 370, 370, 14, '#FFFDFB', 8);
      ctx.fillStyle = '#E8DFCC';
      ctx.fillRect(-161, -161, 322, 236);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-161, -161, 322, 236);
      drawCharacter(ctx, 'momo', 0, 72, 0.48, { expr: 'tired', outfit: 'hoodie', shadow: false });
      ctx.fillStyle = '#6E5E52';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${overlay.leftLabel} • ${overlay.leftSub}`, 0, 126);
      ctx.restore();

      ctx.fillStyle = '#D85A8B';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('→', 640, 336);

      ctx.save();
      ctx.translate(950, 326);
      ctx.rotate(0.045);
      drawCard(ctx, -185, -185, 370, 370, 14, '#FFFDFB', 8);
      ctx.fillStyle = '#FFF2C8';
      ctx.fillRect(-161, -161, 322, 236);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-161, -161, 322, 236);
      drawCharacter(ctx, 'momo', 0, 72, 0.48, { expr: 'laugh', outfit: 'cardigan', shadow: false, blushGlow: true, floatingStars: true, time: globalTimeSec });
      ctx.fillStyle = '#D85A8B';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${overlay.rightLabel} • ${overlay.rightSub}`, 0, 126);
      ctx.restore();
      break;
    }

    case 'countdown': {
      const startV = overlay.startVal ?? 3;
      const endV = overlay.endVal ?? 0;
      const cur = Math.max(endV, Math.ceil(startV - shotElapsed));
      drawCard(ctx, 880, 120, 300, 180, 24, '#FFF9F4', 8);
      ctx.fillStyle = overlay.accent || '#D83B73';
      ctx.textAlign = 'center';
      ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
      ctx.fillText(cur > 0 ? `${cur}s` : '✓', 1030, 212);
      ctx.fillStyle = INK;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(overlay.secondsLabel.toUpperCase(), 1030, 248);
      ctx.fillStyle = '#755162';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(overlay.caption, 1030, 276);
      break;
    }

    case 'poll-card': {
      ctx.translate(640, 290);
      ctx.scale(0.9 + 0.1 * s, 0.9 + 0.1 * s);
      ctx.translate(-640, -290);
      drawCard(ctx, 180, 86, 920, 404, 28, '#FFF9F4', 10);
      drawWashiTape(ctx, 640, 86, 150, -0.02, '#CFE5F2');
      ctx.fillStyle = '#D85A8B';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('QUICK TIEBREAKER POLL', 640, 134);
      ctx.fillStyle = INK;
      ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
      drawWrappedText(ctx, overlay.question, 640, 180, 820, 40, 'center');

      drawCard(ctx, 224, 250, 396, 168, 20, '#EEF5FF', 5);
      ctx.fillStyle = '#2B56C6';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('A', 422, 296);
      ctx.fillStyle = INK;
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(ctx, overlay.optionA, 422, 336, 344, 28, 'center');

      drawCard(ctx, 660, 250, 396, 168, 20, '#FFF1F6', 5);
      ctx.fillStyle = '#D85A8B';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('B', 858, 296);
      ctx.fillStyle = INK;
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(ctx, overlay.optionB, 858, 336, 344, 28, 'center');

      ctx.fillStyle = '#5C8258';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.cta, 640, 458);
      break;
    }

    case 'hair-trio': {
      const items = [
        { num: '1', title: 'Off-Center Part', sub: '+ 2 soft face-framing strands' },
        { num: '2', title: 'Toothbrush Edges', sub: 'Water + tiny drop conditioner' },
        { num: '3', title: 'Overnight Wrap', sub: 'Satin scarf or soft cotton tee' },
      ];
      drawCard(ctx, 515, 112, 685, 360, 24, '#FFF9F4', 8);
      ctx.fillStyle = '#D85A8B';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('EVERY HAIR TEXTURE • STRAIGHT TO 4C & BRAIDS', 548, 154);
      ctx.fillStyle = INK;
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText('3 Zero-Dollar Hair Upgrades', 548, 194);
      items.forEach((it, idx) => {
        const active = idx === overlay.activeIdx;
        const iy = 218 + idx * 80;
        ctx.fillStyle = active ? '#FFE7F0' : '#F6F2EF';
        ctx.strokeStyle = active ? '#D85A8B' : 'rgba(75,36,53,0.16)';
        ctx.lineWidth = active ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(546, iy, 622, 66, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? '#D85A8B' : '#B7A2AB';
        ctx.beginPath();
        ctx.arc(582, iy + 33, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.textAlign = 'center';
        ctx.font = '800 18px "JetBrains Mono", monospace';
        ctx.fillText(it.num, 582, iy + 39);
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
        ctx.fillText(it.title, 616, iy + 29);
        ctx.fillStyle = '#6B4958';
        ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(it.sub, 616, iy + 52);
      });
      break;
    }

    case 'capsule-grid': {
      drawCard(ctx, 515, 108, 690, 380, 24, '#FFF9F4', 8);
      ctx.fillStyle = '#5C8258';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SUNDAY WINDOW-LIGHT MINI CAPSULE', 548, 150);
      ctx.fillStyle = INK;
      ctx.font = '700 29px "Bricolage Grotesque", sans-serif';
      ctx.fillText(`${overlay.tops} Tops + ${overlay.bottoms} Bottoms = All Week`, 548, 190);
      const cols = ['#F5B8C9', '#FFF8F2', '#CFE5F2', '#FDE49B', '#B8D4B2'];
      overlay.days.forEach((d, idx) => {
        const bx = 548 + idx * 124;
        ctx.fillStyle = cols[idx % cols.length];
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, 224, 108, 128, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.roundRect(bx + 18, 242, 72, 30, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.font = '800 14px "JetBrains Mono", monospace';
        ctx.fillText(d, bx + 54, 262);
        ctx.font = '700 16px "Bricolage Grotesque", sans-serif';
        ctx.fillText('SET ' + (idx + 1), bx + 54, 314);
      });
      drawCard(ctx, 548, 380, 622, 78, 16, '#FFF3DA', 4);
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.font = '700 19px "Bricolage Grotesque", sans-serif';
      ctx.fillText('FREE STYLING TWEAKS', 574, 412);
      ctx.fillStyle = '#6A4757';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(overlay.tweak, 574, 440);
      break;
    }

    case 'checklist-card': {
      drawCard(ctx, 535, 118, 650, 120 + overlay.items.length * 58, 24, '#FFF9F4', 8);
      ctx.fillStyle = overlay.accent || '#5C8258';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('GLOW-UP CHECK', 568, 160);
      ctx.fillStyle = INK;
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.title, 568, 198);
      overlay.items.forEach((item, i) => {
        const y = 248 + i * 56;
        ctx.fillStyle = '#5C8258';
        ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('✓', 572, y);
        ctx.fillStyle = INK;
        ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(item, 608, y);
      });
      break;
    }

    case 'cheat-sheet': {
      drawCard(ctx, 110, 44, 1060, 524, 28, '#FFFBF7', 10);
      drawWashiTape(ctx, 210, 44, 120, -0.14, '#F5B8C9');
      drawWashiTape(ctx, 1070, 44, 120, 0.14, '#FDE49B');
      ctx.fillStyle = '#D85A8B';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSE & SCREENSHOT THIS  •  $0 STRICT-PARENT SAFE', 640, 88);
      ctx.fillStyle = INK;
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.fillText('The 7-Step $0 School Glow-Up Cheat Sheet', 640, 128);
      const rows = [
        ['1', 'Chilled Metal Spoons', 'Freeze 5 min • wrist test • 20s glide under eyes', '#91C4E2'],
        ['2', 'Oat & Honey + Desk Rule', '2×/week 10-min mask • hands OFF your face in class', '#E8B872'],
        ['3', 'Brows & Vaseline Lashes', 'Dry tissue blot • brush up • tiny warm-finger press', '#9DBB98'],
        ['4', 'Lip Smooth & Berry Tint', '30s warm washcloth • 1 drop beet/berry blended in 3s', '#E9779F'],
        ['5', '3-Way Hair Upgrade', 'Off-center part • toothbrush edges • satin/tee wrap', '#B695DC'],
        ['6', 'Scent Lock (No Perfume)', 'Damp-skin lotion lock • conditioner water on ends', '#7BC1B7'],
        ['7', 'Window-Light Capsule', '5 tops + 3 bottoms hung Sun • front tuck + rolled sleeves', '#F29F74'],
      ];
      rows.forEach(([num, title, desc, color], idx) => {
        const isLit =
          overlay.highlightStep === undefined ||
          overlay.highlightStep === -1 ||
          overlay.highlightStep === idx;
        const rx = 152;
        const ry = 148 + idx * 57;
        ctx.save();
        ctx.fillStyle = isLit ? '#FFFFFF' : 'rgba(245, 238, 234, 0.72)';
        ctx.strokeStyle = isLit && overlay.highlightStep === idx ? color : 'rgba(75,36,53,0.12)';
        ctx.lineWidth = isLit && overlay.highlightStep === idx ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(rx, ry, 976, 48, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(rx + 28, ry + 24, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.textAlign = 'center';
        ctx.font = '800 16px "JetBrains Mono", monospace';
        ctx.fillText(num, rx + 28, ry + 29);
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
        ctx.fillText(title, rx + 58, ry + 31);
        ctx.fillStyle = '#6A4757';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(desc, rx + 356, ry + 31);
        ctx.restore();
      });
      break;
    }

    case 'outro-cta': {
      ctx.translate(640, 290);
      ctx.scale(0.9 + 0.1 * s, 0.9 + 0.1 * s);
      ctx.translate(-640, -290);
      drawCard(ctx, 250, 128, 780, 312, 28, '#FFF9F4', 10);
      drawWashiTape(ctx, 640, 128, 130, 0.02, '#F5B8C9');
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.line1, 640, 206);
      ctx.fillStyle = '#D85A8B';
      ctx.beginPath();
      ctx.roundRect(470, 232, 340, 86, 20);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.font = '800 44px "JetBrains Mono", monospace';
      ctx.fillText(overlay.keyword, 640, 291);
      ctx.fillStyle = '#6B4958';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      drawWrappedText(ctx, overlay.line2, 640, 366, 680, 30, 'center');
      break;
    }

    // ── ACT 1 STORY CUTAWAY 1: $30 SERUM — NO! ──────────────────────────────
    case 'serum-no': {
      // Positioned cleanly right-of-center beside wincing Momo!
      ctx.save();
      ctx.translate(820, 290);
      ctx.scale(s, s);
      // Soft cream card badge
      drawCard(ctx, -190, -180, 380, 350, 28, '#FFF8F4', 10);
      ctx.fillStyle = '#D85A8B';
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STRICT RULE #2', 0, -138);

      // Cute glossy pink $30 serum dropper bottle
      ctx.fillStyle = '#F7A8C4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-58, -74, 116, 174, 24);
      ctx.fill();
      ctx.stroke();
      // Cream label w/ $30 price
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-42, -28, 84, 72, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.fillText('$30', 0, 8);
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#9E6178';
      ctx.fillText('SERUM', 0, 29);
      // Dropper neck & bulb
      ctx.fillStyle = '#E6E9F0';
      ctx.beginPath();
      ctx.roundRect(-24, -104, 48, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(-14, -126, 28, 24, 12);
      ctx.fill();
      ctx.stroke();

      // Animated bold red X stamp slamming in at 0.22s!
      const stampP = easeOutBack(Math.min(1, Math.max(0, (shotElapsed - 0.18) / 0.26)));
      if (stampP > 0.02) {
        ctx.save();
        ctx.scale(1.6 - 0.6 * stampP, 1.6 - 0.6 * stampP);
        ctx.strokeStyle = '#E03E52';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-78, -68);
        ctx.lineTo(78, 82);
        ctx.moveTo(78, -68);
        ctx.lineTo(-78, 82);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#E03E52';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.fillText('NOT BUYING IT!', 0, 142);
      ctx.restore();
      break;
    }

    // ── ACT 1 STORY CUTAWAY 2: DAY 1 → DAY 30 | $0 SPENT CALENDAR FLIP ──────
    case 'calendar-flip': {
      ctx.save();
      ctx.translate(380, 290);
      ctx.scale(s, s);
      // Sleek floating calendar card on left side while Tori celebrates on right!
      drawCard(ctx, -230, -162, 460, 324, 28, '#FFFDF9', 10);
      // Red calendar spiral header
      ctx.fillStyle = '#E96A8E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-230, -162, 460, 68, [28, 28, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.font = '800 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('30-DAY SCHOOL BET', 0, -120);
      // Animated day count ticking rapidly from DAY 1 to DAY 30!
      const prog = Math.min(1, Math.max(0, (shotElapsed - 0.12) / 1.4));
      const dayNum = Math.round(1 + prog * 29);
      ctx.fillStyle = '#FFF3F7';
      ctx.beginPath();
      ctx.roundRect(-176, -68, 352, 132, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
      ctx.fillText(`DAY ${dayNum}`, 0, 12);
      ctx.fillStyle = '#8F5B6E';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText(prog < 0.99 ? 'FLIPPING FORWARD…' : 'GLOW-UP CHECK!', 0, 44);
      // $0 Spent badge
      ctx.fillStyle = '#5C9B6E';
      ctx.beginPath();
      ctx.roundRect(-126, 86, 252, 48, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('$0 SPENT  •  0 MAKEUP', 0, 117);
      ctx.restore();
      break;
    }

    // ── ACT 1 STORY CUTAWAY 3: HIGHLIGHTER THOUGHT BUBBLE ───────────────────
    case 'highlighter-thought': {
      ctx.save();
      const floatY = Math.sin(globalTimeSec * 3.6) * 7;
      ctx.translate(380, 232 + floatY);
      ctx.scale(s, s);
      // Cute floating thought trail circles leading toward Tori!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      [
        [156, 88, 12],
        [124, 62, 19],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Soft cloud bubble body
      ctx.beginPath();
      ctx.roundRect(-158, -110, 300, 196, 88);
      ctx.fill();
      ctx.stroke();
      // Shimmering highlighter stick inside bubble
      ctx.save();
      ctx.rotate(-0.42);
      ctx.fillStyle = '#FFE48C';
      ctx.beginPath();
      ctx.roundRect(-24, -56, 44, 112, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF9E2';
      ctx.beginPath();
      ctx.roundRect(-20, -82, 36, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D985A7';
      ctx.fillRect(-16, -24, 28, 34);
      ctx.restore();
      // Question sparkles
      ctx.fillStyle = '#E05286';
      ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?!', 74, -42);
      ctx.fillStyle = INK;
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('HIGHLIGHTER??', 0, 62);
      ctx.restore();
      break;
    }

    // ── ACT 1 STORY CUTAWAY 4: HAIR TEXTURE & SKIN TONE DIVERSITY TRIO ──────
    case 'hair-diversity': {
      const panels = [
        { label: 'STRAIGHT', bg: '#FFE6F0', hair: '#2D1C19', skin: '#F3C7AA', iris: '#5C4234', shirt: '#F59BB8', style: 'straight' as const },
        { label: 'WAVY & CURLY', bg: '#E6F5EE', hair: '#5A3624', skin: '#D49A74', iris: '#3F6A62', shirt: '#7BC49B', style: 'curly' as const },
        { label: 'BRAIDS & COILS', bg: '#EDE6FA', hair: '#1E171C', skin: '#8D5B42', iris: '#4B372E', shirt: '#A889DC', style: 'braids' as const },
      ];
      const pw = 1280 / 3;
      panels.forEach((p, idx) => {
        const delay = idx * 0.14;
        const pIn = easeOutBack(Math.min(1, Math.max(0, (shotElapsed - delay) / 0.28)));
        ctx.save();
        ctx.beginPath();
        ctx.rect(idx * pw, 0, pw, 720);
        ctx.clip();
        ctx.fillStyle = p.bg;
        ctx.fillRect(idx * pw, 0, pw, 720);
        if (idx > 0) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(idx * pw, 0);
          ctx.lineTo(idx * pw, 720);
          ctx.stroke();
        }
        const cx = idx * pw + pw / 2;
        ctx.translate(cx, 660);
        ctx.scale(0.88 + 0.12 * pIn, 0.88 + 0.12 * pIn);
        drawClassmate(ctx, 0, 120, 1.38, {
          hair: p.hair,
          skin: p.skin,
          iris: p.iris,
          shirt: p.shirt,
          style: p.style,
          expr: 'laugh',
          bustOnly: true,
        });
        ctx.restore();

        // Minimal crisp bottom-third panel label
        ctx.save();
        drawCard(ctx, cx - 122, 502, 244, 52, 26, '#FFFFFF', 5);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
        ctx.fillText(p.label, cx, 535);
        ctx.restore();
      });
      break;
    }

    // ── ACT 1 STORY CUTAWAY 5: CLOSING 3-BEAT VISUAL STRIP ──────────────────
    case 'three-reasons-strip': {
      const items = [
        { label: 'NO MAKEUP', sub: 'Strict Parent Rule', bg: '#FFE6EE', accent: '#E05286', icon: 'gloss' as const },
        { label: '$0 BUDGET', sub: 'Zero Allowance Needed', bg: '#EAF7EF', accent: '#4F9A66', icon: 'piggy' as const },
        { label: 'TIRED BY LUNCH', sub: 'Harsh School Lights', bg: '#EAF1FA', accent: '#4E7BB5', icon: 'clock' as const },
      ];
      items.forEach((it, idx) => {
        const lit = shotElapsed >= idx * 1.15;
        const pop = lit ? easeOutBack(Math.min(1, (shotElapsed - idx * 1.15) / 0.3)) : 0.85;
        const bx = 112 + idx * 366;
        const by = 148;
        ctx.save();
        ctx.globalAlpha = lit ? 1 : 0.38;
        ctx.translate(bx + 162, by + 180);
        ctx.scale(pop, pop);
        ctx.translate(-(bx + 162), -(by + 180));
        drawCard(ctx, bx, by, 324, 348, 28, it.bg, 8);
        const icx = bx + 162;
        const icy = by + 132;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.6;
        if (it.icon === 'gloss') {
          ctx.fillStyle = '#F79AB8';
          ctx.beginPath();
          ctx.roundRect(icx - 24, icy - 18, 48, 72, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFF';
          ctx.beginPath();
          ctx.roundRect(icx - 18, icy - 64, 36, 46, 8);
          ctx.fill();
          ctx.stroke();
          // prohibition slash
          ctx.strokeStyle = '#E03E52';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(icx, icy - 2, 62, 0, Math.PI * 2);
          ctx.moveTo(icx - 44, icy + 42);
          ctx.lineTo(icx + 44, icy - 46);
          ctx.stroke();
        } else if (it.icon === 'piggy') {
          ctx.fillStyle = '#FFD3E4';
          ctx.beginPath();
          ctx.ellipse(icx, icy, 66, 50, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#4F9A66';
          ctx.font = '800 36px "Bricolage Grotesque", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('$0', icx, icy + 12);
        } else {
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath();
          ctx.arc(icx, icy, 62, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#4E7BB5';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(icx, icy);
          ctx.lineTo(icx, icy - 36);
          ctx.moveTo(icx, icy);
          ctx.lineTo(icx + 30, icy + 12);
          ctx.stroke();
        }
        ctx.fillStyle = it.accent;
        ctx.textAlign = 'center';
        ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
        ctx.fillText(it.label, icx, by + 266);
        ctx.fillStyle = '#6A4757';
        ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(it.sub, icx, by + 300);
        ctx.restore();
      });
      break;
    }

    // ── VIDEO 2 OVERLAY 1: 14-DAY "NO FAVORS" TEST TITLE BANNER ───────────────
    case 'no-favors-title': {
      const pop = easeOutBack(Math.min(1, shotElapsed / 0.36));
      ctx.save();
      ctx.translate(640, 340);
      ctx.scale(pop, pop);
      ctx.translate(-640, -340);
      drawCard(ctx, 190, 128, 900, 420, 34, '#FFFDF9', 10);
      // Top pink accent pill
      ctx.fillStyle = '#D85A8B';
      ctx.beginPath();
      ctx.roundRect(450, 158, 380, 46, 23);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 19px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(overlay.kicker ?? 'THE 14-DAY SCHOOL EXPERIMENT', 640, 188);

      // Bold headline
      ctx.fillStyle = '#3B1E2E';
      ctx.font = '800 48px "Bricolage Grotesque", sans-serif';
      ctx.fillText(overlay.title ?? '14-DAY "NO FAVORS" TEST', 640, 266);

      ctx.fillStyle = '#7A5468';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(overlay.subtitle ?? 'ZERO FAVORS  •  ZERO LENDING  •  ZERO PEOPLE-PLEASING', 640, 310);

      // Animated 14-day progress calendar strip (Day 1 to Day 14!)
      const activeDay = Math.min(14, Math.floor(shotElapsed * 5.2) + 1);
      for (let d = 1; d <= 14; d++) {
        const col = (d - 1) % 7;
        const row = Math.floor((d - 1) / 7);
        const cx = 290 + col * 102;
        const cy = 358 + row * 72;
        const isOn = d <= activeDay;
        const isSpecial = d === 1 || d === 10 || d === 14;
        ctx.fillStyle = isOn
          ? d === 10
            ? '#FFE082'
            : d === 14
              ? '#B8ECD2'
              : '#FFD6E6'
          : '#F2ECF0';
        ctx.strokeStyle = isOn ? (isSpecial ? '#D85A8B' : '#E08AAB') : '#D8CDD3';
        ctx.lineWidth = isSpecial && isOn ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, 86, 56, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isOn ? '#3B1E2E' : '#9E8D96';
        ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
        ctx.fillText(`DAY ${d}`, cx + 43, cy + 34);
      }

      ctx.fillStyle = '#8E53B8';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DAY 1 TO DAY 14  •  WATCH WHO SWITCHED UP', 640, 520);
      ctx.restore();
      break;
    }

    // ── VIDEO 2 OVERLAY 2: JADE'S 8:00 PM "COMPLIMENT SANDWICH" TEXT ──────────
    case 'jade-text': {
      const stage = overlay.stage ?? 0;
      const pop = easeOutBack(Math.min(1, shotElapsed / 0.32));
      ctx.save();
      ctx.translate(640, 360);
      ctx.scale(pop, pop);
      ctx.translate(-640, -360);

      // Sleek phone outer bezel
      const px = 398;
      const py = 54;
      const pw = 484;
      const ph = 594;
      ctx.fillStyle = 'rgba(28, 18, 32, 0.28)';
      ctx.beginPath();
      ctx.roundRect(px + 10, py + 14, pw, ph, 46);
      ctx.fill();
      drawCard(ctx, px, py, pw, ph, 44, '#2A2230', 6);
      ctx.fillStyle = '#FFFDFB';
      ctx.beginPath();
      ctx.roundRect(px + 14, py + 14, pw - 28, ph - 28, 32);
      ctx.fill();

      // Dynamic island notch + status bar
      ctx.fillStyle = '#2A2230';
      ctx.beginPath();
      ctx.roundRect(px + 178, py + 24, 128, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#4B3C4E';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('8:00 PM', px + 36, py + 43);
      ctx.textAlign = 'right';
      ctx.fillText('84%', px + pw - 36, py + 43);

      // Contact header with Jade mini avatar!
      ctx.fillStyle = '#F5F0F7';
      ctx.fillRect(px + 14, py + 60, pw - 28, 76);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px + 68, py + 98, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#D5F2EC';
      ctx.fill();
      ctx.clip();
      drawCharacter(ctx, 'jade', px + 68, py + 188, 0.56, { expr: 'sweet', time: globalTimeSec });
      ctx.restore();
      ctx.strokeStyle = '#2F8C7E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(px + 68, py + 98, 26, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2B1B29';
      ctx.font = '800 21px "Bricolage Grotesque", sans-serif';
      ctx.fillText('Jade (English)', px + 108, py + 95);
      ctx.fillStyle = '#2F8C7E';
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('● Active now', px + 108, py + 117);

      // Incoming message timestamp
      ctx.textAlign = 'center';
      ctx.fillStyle = '#9E8E9B';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Today  8:00 PM', px + pw / 2, py + 166);

      // Jade's bubble — split into 3 layers when stage >= 1 for Compliment Sandwich callout!
      const bx = px + 34;
      const by = py + 182;
      const bw = 382;
      ctx.fillStyle = '#ECEAF2';
      ctx.strokeStyle = '#D3CADB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 186, 22);
      ctx.fill();
      ctx.stroke();

      const drawBand = (y0: number, h: number, bg: string, border: string, label?: string) => {
        if (stage < 1) return;
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(bx + 8, y0, bw - 16, h, 12);
        ctx.fill();
        ctx.stroke();
        if (label) {
          ctx.fillStyle = border;
          ctx.beginPath();
          ctx.roundRect(px + pw + 18, y0 + h / 2 - 17, 178, 34, 17);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, px + pw + 107, y0 + h / 2 + 5);
        }
      };

      drawBand(by + 10, 48, 'rgba(255, 224, 130, 0.55)', '#C78A28', 'TOP BUN: PRAISE');
      drawBand(by + 64, 62, 'rgba(244, 143, 177, 0.42)', '#D84A78', 'FILLING: THE ASK');
      drawBand(by + 132, 42, 'rgba(255, 224, 130, 0.55)', '#C78A28', 'BOTTOM: PRAISE');

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2B1B29';
      ctx.font = '600 17.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Heyy! You\'re literally the smartest', bx + 20, by + 40);
      ctx.fillText('person in our class. Can you send', bx + 20, by + 84);
      ctx.fillText('me your essay outline so I know', bx + 20, by + 110);
      ctx.fillText('if mine is right? You\'re the best!!', bx + 20, by + 158);

      // Optional stage >= 2: Momo's polite boundary reply + LEFT ON READ!
      if (stage >= 2) {
        ctx.fillStyle = '#F79BB8';
        ctx.beginPath();
        ctx.roundRect(px + 86, py + 392, 364, 108, 22);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 16.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Aww thanks! I haven\'t finished mine', px + 106, py + 426);
        ctx.fillText('yet, but check the rubric on Google', px + 106, py + 452);
        ctx.fillText('Classroom!', px + 106, py + 478);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#E04868';
        ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Read 8:14 PM  (No reply)', px + 444, py + 526);
      } else {
        // Fake typing dots / hint pill
        ctx.fillStyle = '#7A5468';
        ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          stage === 1 ? '🍔  IT\'S A COMPLIMENT SANDWICH' : '💬  INCOMING FAVOR TEXT',
          px + pw / 2,
          py + 440
        );
      }
      ctx.restore();
      break;
    }

    // ── VIDEO 2 OVERLAY 3: THE 1-SECOND TRICK SPLIT COMPARISON ────────────────
    case 'one-second-trick': {
      const hl = overlay.highlight ?? 'both';
      const pop = easeOutBack(Math.min(1, shotElapsed / 0.32));
      ctx.save();
      ctx.translate(640, 340);
      ctx.scale(pop, pop);
      ctx.translate(-640, -340);

      // Header pill
      drawCard(ctx, 352, 68, 576, 82, 26, '#FFFDF9', 6);
      ctx.fillStyle = '#D85A8B';
      ctx.textAlign = 'center';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.fillText('THE 1-SECOND TRICK', 640, 114);
      ctx.fillStyle = '#7A5468';
      ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('WATCH 2 SECONDS AFTER YOU SAY "NO"', 640, 138);

      // Left green card — STAY WARM
      ctx.save();
      ctx.globalAlpha = hl === 'cold' ? 0.45 : 1;
      drawCard(ctx, 112, 184, 496, 368, 30, '#EBF9F1', 8);
      ctx.fillStyle = '#2F9E66';
      ctx.beginPath();
      ctx.arc(360, 276, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(338, 276);
      ctx.lineTo(354, 293);
      ctx.lineTo(384, 260);
      ctx.stroke();
      ctx.fillStyle = '#1E6E46';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.fillText('STAY WARM', 360, 376);
      ctx.fillStyle = '#3B5E4C';
      ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('"No worries at all!"', 360, 422);
      ctx.fillStyle = '#2F9E66';
      ctx.beginPath();
      ctx.roundRect(216, 464, 288, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 19px "Bricolage Grotesque", sans-serif';
      ctx.fillText('ACTUALLY CARES', 360, 495);
      ctx.restore();

      // Right coral-rose card — GO COLD / GUILT-TRIP
      ctx.save();
      ctx.globalAlpha = hl === 'warm' ? 0.45 : 1;
      drawCard(ctx, 672, 184, 496, 368, 30, '#FFF0F3', 8);
      ctx.fillStyle = '#E04868';
      ctx.beginPath();
      ctx.arc(920, 276, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(900, 256);
      ctx.lineTo(940, 296);
      ctx.moveTo(940, 256);
      ctx.lineTo(900, 296);
      ctx.stroke();
      ctx.fillStyle = '#A82644';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.fillText('GO COLD / GUILT-TRIP', 920, 376);
      ctx.fillStyle = '#6E3B47';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('"Wow, you\'ve changed."', 920, 422);
      ctx.fillStyle = '#E04868';
      ctx.beginPath();
      ctx.roundRect(776, 464, 288, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 19px "Bricolage Grotesque", sans-serif';
      ctx.fillText('WAS USING YOU', 920, 495);
      ctx.restore();
      ctx.restore();
      break;
    }

    // ── VIDEO 2 OVERLAY 4: 4-RULE "NO FAVORS" BOUNDARY CHEAT SHEET ────────────
    case 'no-favors-cheat-sheet': {
      const hl = overlay.highlightStep;
      const pop = easeOutBack(Math.min(1, shotElapsed / 0.34));
      const rules = [
        { num: '1', title: 'The 2-Second Rule', sub: 'Watch their reaction after "no" — not while they\'re asking.', color: '#D85A8B', bg: '#FFEBF2' },
        { num: '2', title: 'Compliment Sandwiches', sub: 'Sudden praise right before a big ask is a bribe.', color: '#C78A28', bg: '#FFF6DC' },
        { num: '3', title: 'Kindness Receipts', sub: 'Real friends don\'t hold hanging out over your head.', color: '#2B56C6', bg: '#E6F0FF' },
        { num: '4', title: '"You Changed" Trap', sub: 'Users always call your new boundaries "attitude."', color: '#8E53B8', bg: '#F2E8FC' },
      ];
      ctx.save();
      ctx.translate(640, 336);
      ctx.scale(pop, pop);
      ctx.translate(-640, -336);
      drawCard(ctx, 148, 56, 984, 540, 34, '#FFFDF9', 10);

      // Header strip
      ctx.fillStyle = '#3B1E2E';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('4-RULE "NO FAVORS" BOUNDARY CHEAT SHEET', 640, 114);
      ctx.fillStyle = '#D85A8B';
      ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('📸  PAUSE & SCREENSHOT THIS RIGHT NOW', 640, 146);

      rules.forEach((r, idx) => {
        const ry = 172 + idx * 98;
        const active = hl === undefined || hl === idx;
        ctx.save();
        ctx.globalAlpha = active ? 1 : 0.42;
        ctx.fillStyle = r.bg;
        ctx.strokeStyle = hl === idx ? r.color : 'rgba(75,36,53,0.12)';
        ctx.lineWidth = hl === idx ? 4 : 2;
        ctx.beginPath();
        ctx.roundRect(194, ry, 892, 82, 22);
        ctx.fill();
        ctx.stroke();

        // Number badge circle
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(246, ry + 41, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(r.num, 246, ry + 49);

        // Rule copy
        ctx.textAlign = 'left';
        ctx.fillStyle = '#2B1B29';
        ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
        ctx.fillText(r.title, 290, ry + 36);
        ctx.fillStyle = '#6A4757';
        ctx.font = '600 18.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(r.sub, 290, ry + 64);
        ctx.restore();
      });
      ctx.restore();
      break;
    }
  }
  ctx.restore();
}
