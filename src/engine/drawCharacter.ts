import type { CharacterConfig, Emotion } from '../types/story';

export type CharacterPose =
  | 'idle'
  | 'wave'
  | 'run'
  | 'coffee'
  | 'zen-candle'
  | 'brush-teeth'
  | 'hands-up'
  | 'sleeping'
  | 'driving';

export interface DrawCharacterOptions {
  character: CharacterConfig;
  x: number;
  y: number;
  scale?: number;
  emotion: Emotion;
  pose?: CharacterPose;
  time: number;
  /** 0..1 lip-sync openness */
  talkAmount?: number;
  /** Optional flip horizontally */
  flip?: boolean;
  /** Draw lower body & legs (e.g. full-body running) */
  fullBody?: boolean;
  /** Render a subtle toothbrush sticking out of mouth */
  toothbrush?: boolean;
  /** Render pink bunny slippers on feet */
  bunnySlippers?: boolean;
}

function drawRoundedRect(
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

export function drawCharacter(ctx: CanvasRenderingContext2D, opts: DrawCharacterOptions) {
  const {
    character,
    x,
    y,
    scale = 1,
    emotion,
    pose = 'idle',
    time,
    talkAmount = 0,
    flip = false,
    fullBody = false,
    toothbrush = false,
    bunnySlippers = false,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);

  // Subtle idle breathing / running bounce
  const bob =
    pose === 'run'
      ? Math.abs(Math.sin(time * 13)) * -10
      : Math.sin(time * 2.6 + x * 0.01) * 3;
  const tilt =
    pose === 'run'
      ? 0.14 + Math.sin(time * 13) * 0.06
      : emotion === 'panicked'
        ? Math.sin(time * 12) * 0.04
        : Math.sin(time * 1.4) * 0.015;

  ctx.translate(0, bob);
  ctx.rotate(tilt);

  // Periodic natural eye blink
  const blinkCycle = (time + (character.id === 'sister' ? 1.3 : 0)) % 3.6;
  const isBlinking = blinkCycle > 3.45 || emotion === 'sleepy' || emotion === 'zen';

  // --- Hair BACK layer ---
  ctx.fillStyle = character.hairColor;
  if (character.hairStyle === 'ponytail') {
    const sway = Math.sin(time * 4) * 4;
    ctx.beginPath();
    ctx.moveTo(18, -88);
    ctx.quadraticCurveTo(70 + sway, -95, 76 + sway, -24);
    ctx.quadraticCurveTo(64 + sway, 16, 42 + sway * 0.5, 4);
    ctx.quadraticCurveTo(46, -42, 16, -68);
    ctx.closePath();
    ctx.fill();
    // Long side hair behind shoulders
    drawRoundedRect(ctx, -56, -78, 112, 125, 42);
    ctx.fill();
  } else if (character.hairStyle === 'curly') {
    const puffs = [
      [-46, -98, 22], [-30, -118, 24], [-4, -124, 24], [24, -120, 23], [46, -98, 22],
      [-52, -74, 18], [52, -74, 18], [-44, -52, 16], [44, -52, 16],
      [-12, -138, 18], [16, -136, 17],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hair highlight curls
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(-18, -118, 10, 0, Math.PI * 2);
    ctx.arc(16, -116, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (character.hairStyle === 'bob') {
    drawRoundedRect(ctx, -58, -108, 116, 108, 44);
    ctx.fill();
  } else if (character.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -128, 26, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, -52, -104, 104, 82, 40);
    ctx.fill();
  }

  // --- Full body LEGS (when running / standing) ---
  if (fullBody) {
    const legSwing = pose === 'run' ? Math.sin(time * 13) * 0.65 : 0;
    const drawLeg = (hipX: number, angle: number, isLeft: boolean) => {
      ctx.save();
      ctx.translate(hipX, 82);
      ctx.rotate(angle);
      // Pants
      ctx.fillStyle = character.id === 'sister' ? '#6D86B8' : '#3C465E';
      drawRoundedRect(ctx, -12, 0, 24, 66, 10);
      ctx.fill();
      // Shoe / Bunny slipper
      if (bunnySlippers) {
        ctx.fillStyle = '#F9A8D4';
        drawRoundedRect(ctx, -14, 56, 36, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#FBCFE8';
        ctx.beginPath();
        ctx.ellipse(2, 52, 5, 11, -0.3, 0, Math.PI * 2);
        ctx.ellipse(10, 52, 5, 11, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = character.id === 'sister' ? '#7B68A6' : '#262A34';
        drawRoundedRect(ctx, -14, 52, isLeft ? 30 : 32, 22, 8);
        ctx.fill();
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(-13, 68, 30, 5);
      }
      ctx.restore();
    };
    drawLeg(-16, -legSwing, true);
    drawLeg(16, legSwing, false);
  }

  // --- Torso / Outfit ---
  ctx.fillStyle = character.outfitColor;
  drawRoundedRect(ctx, -48, 0, 96, fullBody ? 94 : 112, 28);
  ctx.fill();

  // Outfit collar / sweater ribbing / varsity detail
  ctx.fillStyle = character.outfitAccent;
  if (character.id === 'sister') {
    // Hoodie drawstrings + varsity badge
    ctx.fillRect(-14, 10, 5, 28);
    ctx.fillRect(9, 10, 5, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WILDCATS', 0, 56);
    ctx.fillStyle = character.outfitAccent;
    ctx.beginPath();
    ctx.arc(0, 68, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (character.id === 'driver') {
    // High-vis vest stripes
    ctx.fillRect(-44, 28, 12, 68);
    ctx.fillRect(32, 28, 12, 68);
    ctx.fillRect(-44, 58, 88, 10);
  } else {
    // Cozy ribbed knit sweater lines
    ctx.globalAlpha = 0.25;
    for (let lx = -34; lx <= 34; lx += 14) {
      ctx.fillRect(lx, 12, 3, fullBody ? 76 : 92);
    }
    ctx.globalAlpha = 1;
    // Soft collar
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Neck
  ctx.fillStyle = character.skinTone;
  ctx.fillRect(-12, -16, 24, 24);
  ctx.fillStyle = 'rgba(130,65,40,0.14)';
  ctx.fillRect(-12, -16, 24, 7);

  // --- Arms & Props ---
  const armWave = Math.sin(time * 9) * 0.25;
  ctx.strokeStyle = character.outfitColor;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';

  const drawHand = (hx: number, hy: number) => {
    ctx.fillStyle = character.skinTone;
    ctx.beginPath();
    ctx.arc(hx, hy, 12, 0, Math.PI * 2);
    ctx.fill();
  };

  if (pose === 'wave') {
    ctx.beginPath();
    ctx.moveTo(-42, 20);
    ctx.lineTo(-56, 72);
    ctx.stroke();
    drawHand(-56, 74);

    ctx.save();
    ctx.translate(42, 20);
    ctx.rotate(-0.8 + armWave);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -56);
    ctx.stroke();
    drawHand(0, -58);
    ctx.restore();
  } else if (pose === 'run') {
    const a = Math.sin(time * 13) * 28;
    ctx.beginPath();
    ctx.moveTo(-40, 20);
    ctx.lineTo(-68, 42 - a * 0.6);
    ctx.stroke();
    drawHand(-70, 44 - a * 0.6);

    ctx.beginPath();
    ctx.moveTo(40, 20);
    ctx.lineTo(66, 8 + a * 0.6);
    ctx.stroke();
    drawHand(68, 6 + a * 0.6);
  } else if (pose === 'hands-up') {
    ctx.beginPath();
    ctx.moveTo(-42, 22);
    ctx.lineTo(-76, -12 + armWave * 10);
    ctx.stroke();
    drawHand(-78, -14 + armWave * 10);

    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(76, -12 - armWave * 10);
    ctx.stroke();
    drawHand(78, -14 - armWave * 10);
  } else if (pose === 'coffee') {
    ctx.beginPath();
    ctx.moveTo(-42, 22);
    ctx.lineTo(-22, 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(22, 62);
    ctx.stroke();
    // Iced coffee cup with straw
    ctx.fillStyle = '#F7C6D4';
    ctx.beginPath();
    ctx.moveTo(-18, 36);
    ctx.lineTo(18, 36);
    ctx.lineTo(13, 92);
    ctx.lineTo(-13, 92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -21, 30, 42, 10, 5);
    ctx.fill();
    ctx.strokeStyle = '#E87A9E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(0, 4);
    ctx.stroke();
    // Cute bow on cup
    ctx.fillStyle = '#F45B84';
    ctx.beginPath();
    ctx.arc(0, 58, 4, 0, Math.PI * 2);
    ctx.ellipse(-7, 58, 6, 4, 0.2, 0, Math.PI * 2);
    ctx.ellipse(7, 58, 6, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    drawHand(-22, 62);
    drawHand(22, 62);
  } else if (pose === 'zen-candle') {
    ctx.beginPath();
    ctx.moveTo(-42, 24);
    ctx.lineTo(-18, 66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 24);
    ctx.lineTo(18, 66);
    ctx.stroke();
    // Glowing candle
    const glow = ctx.createRadialGradient(0, 14, 4, 0, 14, 65 + Math.sin(time * 7) * 5);
    glow.addColorStop(0, 'rgba(255,220,115,0.85)');
    glow.addColorStop(0.4, 'rgba(255,190,80,0.28)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 14, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF9E8';
    drawRoundedRect(ctx, -14, 24, 28, 56, 6);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(0, 14 + Math.sin(time * 9) * 1.5, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(0, 16, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    drawHand(-16, 64);
    drawHand(16, 64);
  } else if (pose === 'brush-teeth') {
    ctx.beginPath();
    ctx.moveTo(-42, 22);
    ctx.lineTo(-50, 74);
    ctx.stroke();
    drawHand(-50, 76);

    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(22, -16 + Math.sin(time * 16) * 4);
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, -16 + Math.sin(time * 16) * 4);
    ctx.lineTo(-10, -24 + Math.sin(time * 16) * 4);
    ctx.stroke();
    drawHand(22, -16 + Math.sin(time * 16) * 4);
  } else if (pose === 'driving') {
    ctx.beginPath();
    ctx.moveTo(-42, 22);
    ctx.lineTo(-34, 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(34, 62);
    ctx.stroke();
    // Steering wheel
    ctx.strokeStyle = '#1F2430';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 74, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-40, 74);
    ctx.lineTo(40, 74);
    ctx.moveTo(0, 74);
    ctx.lineTo(0, 114);
    ctx.stroke();
    drawHand(-36, 62);
    drawHand(36, 62);
  } else {
    ctx.beginPath();
    ctx.moveTo(-42, 22);
    ctx.lineTo(-50, 76);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 22);
    ctx.lineTo(50, 76);
    ctx.stroke();
    drawHand(-50, 78);
    drawHand(50, 78);
  }

  // --- Ears ---
  ctx.fillStyle = character.skinTone;
  ctx.beginPath();
  ctx.arc(-44, -56, 9, 0, Math.PI * 2);
  ctx.arc(44, -56, 9, 0, Math.PI * 2);
  ctx.fill();

  // --- Head ---
  ctx.fillStyle = character.skinTone;
  ctx.beginPath();
  ctx.ellipse(0, -60, 44, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft blush cheeks
  ctx.fillStyle = 'rgba(244,114,154,0.34)';
  ctx.beginPath();
  ctx.ellipse(-26, -42, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(26, -42, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute freckles on sister
  if (character.id === 'sister') {
    ctx.fillStyle = 'rgba(130,68,42,0.38)';
    [[-24, -44], [-19, -41], [-28, -40], [24, -44], [19, -41], [28, -40]].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Driver subtle beard/mustache
  if (character.id === 'driver') {
    ctx.fillStyle = '#5B595E';
    drawRoundedRect(ctx, -22, -32, 44, 12, 6);
    ctx.fill();
  }

  // --- Eyes ---
  const eyeY = -58;
  const drawEye = (ex: number, isLeft: boolean) => {
    if (emotion === 'laughing') {
      ctx.strokeStyle = '#1E1B24';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, eyeY + 3, 9, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      return;
    }
    if (isBlinking) {
      ctx.strokeStyle = '#1E1B24';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (emotion === 'zen' || emotion === 'sleepy') {
        ctx.arc(ex, eyeY - 2, 9, Math.PI * 0.15, Math.PI * 0.85);
      } else {
        ctx.moveTo(ex - 9, eyeY);
        ctx.lineTo(ex + 9, eyeY);
      }
      ctx.stroke();
      return;
    }
    // Wide shocked or panicked eyes
    const r = emotion === 'shocked' || emotion === 'panicked' ? 11 : 8.5;
    if (emotion === 'shocked' || emotion === 'panicked') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex, eyeY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E1B24';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1E1B24';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#1E1B24';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, r * 0.85, r, 0, 0, Math.PI * 2);
      ctx.fill();
      // Expressive sparkle catchlights
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 2.5, eyeY - 3, 2.8, 0, Math.PI * 2);
      ctx.arc(ex + 2.5, eyeY + 2, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Top eyelash arc
      ctx.strokeStyle = '#1E1B24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, eyeY - 1, r * 0.95, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      if (emotion === 'annoyed' || emotion === 'smug') {
        // Half-lidded look
        ctx.fillStyle = character.skinTone;
        ctx.fillRect(ex - 11, eyeY - 11, 22, 8);
        ctx.strokeStyle = '#1E1B24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex - 9, eyeY - 3);
        ctx.lineTo(ex + 9, isLeft ? eyeY - 2 : eyeY - 4);
        ctx.stroke();
      }
    }
  };
  drawEye(-18, true);
  drawEye(18, false);

  // --- Eyebrows ---
  ctx.strokeStyle = character.hairColor;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const browY = emotion === 'shocked' ? -79 : emotion === 'panicked' ? -77 : -74;
  ctx.beginPath();
  if (emotion === 'panicked') {
    ctx.moveTo(-26, browY + 4);
    ctx.lineTo(-10, browY - 4);
    ctx.moveTo(26, browY + 4);
    ctx.lineTo(10, browY - 4);
  } else if (emotion === 'annoyed') {
    ctx.moveTo(-26, browY - 2);
    ctx.lineTo(-10, browY + 4);
    ctx.moveTo(26, browY - 2);
    ctx.lineTo(10, browY + 4);
  } else if (emotion === 'smug') {
    ctx.moveTo(-26, browY + 1);
    ctx.lineTo(-10, browY + 1);
    ctx.moveTo(10, browY - 4);
    ctx.lineTo(26, browY + 2);
  } else {
    ctx.moveTo(-26, browY);
    ctx.lineTo(-10, browY - 2);
    ctx.moveTo(10, browY - 2);
    ctx.lineTo(26, browY);
  }
  ctx.stroke();

  // --- Cute nose ---
  ctx.strokeStyle = 'rgba(130,65,40,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -45, 3, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  // --- Mouth (with lip-sync!) ---
  const mouthY = -28;
  const open = Math.max(0, Math.min(1, talkAmount));
  if (emotion === 'panicked' || emotion === 'shocked') {
    ctx.fillStyle = '#8F2D3A';
    ctx.beginPath();
    ctx.ellipse(0, mouthY + 2, 11 + open * 3, 7 + open * 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-7, mouthY - 4, 14, 4);
  } else if (emotion === 'laughing') {
    ctx.fillStyle = '#8F2D3A';
    ctx.beginPath();
    ctx.arc(0, mouthY - 2, 13, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F4729A';
    ctx.beginPath();
    ctx.ellipse(0, mouthY + 6, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (open > 0.18) {
    ctx.fillStyle = '#9D3448';
    ctx.beginPath();
    ctx.ellipse(0, mouthY + 1, 8 + open * 4, 3 + open * 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-6, mouthY - 2, 12, 3);
  } else if (emotion === 'annoyed') {
    ctx.strokeStyle = '#6E2E35';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, mouthY + 2);
    ctx.lineTo(9, mouthY + 2);
    ctx.stroke();
  } else if (emotion === 'smug') {
    ctx.strokeStyle = '#6E2E35';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, mouthY + 2);
    ctx.quadraticCurveTo(2, mouthY + 4, 11, mouthY - 3);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#6E2E35';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, mouthY - 4, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  // Optional frantic toothbrush in mouth
  if (toothbrush) {
    ctx.save();
    ctx.translate(4, mouthY + 1);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#38BDF8';
    drawRoundedRect(ctx, -4, -3, 38, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-4, -2, 6, 0, Math.PI * 2);
    ctx.arc(2, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Hair FRONT bangs ---
  ctx.fillStyle = character.hairColor;
  if (character.hairStyle === 'ponytail' || character.hairStyle === 'bob' || character.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -76, 46, Math.PI, 0);
    ctx.lineTo(44, -64);
    ctx.quadraticCurveTo(26, -78, 8, -68);
    ctx.quadraticCurveTo(0, -82, -10, -68);
    ctx.quadraticCurveTo(-28, -78, -44, -62);
    ctx.closePath();
    ctx.fill();
    // Hair glossy sheen
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(-14, -92, 16, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (character.hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-46, -68);
    ctx.lineTo(-42, -106);
    ctx.lineTo(-22, -96);
    ctx.lineTo(-6, -118);
    ctx.lineTo(12, -98);
    ctx.lineTo(30, -114);
    ctx.lineTo(44, -92);
    ctx.lineTo(46, -68);
    ctx.quadraticCurveTo(0, -82, -46, -68);
    ctx.fill();
  } else if (character.hairStyle === 'short') {
    ctx.beginPath();
    ctx.arc(0, -76, 45, Math.PI, 0);
    ctx.quadraticCurveTo(0, -86, -45, -76);
    ctx.fill();
  }

  // --- Accessories ---
  if (character.accessory === 'bow') {
    ctx.save();
    ctx.translate(28, -94);
    ctx.rotate(0.28);
    ctx.fillStyle = '#F7B5CE';
    ctx.beginPath();
    ctx.ellipse(-12, 0, 12, 8, -0.2, 0, Math.PI * 2);
    ctx.ellipse(12, 0, 12, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F45B84';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (character.accessory === 'glasses') {
    ctx.strokeStyle = '#1E2430';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(-18, eyeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, eyeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5, eyeY);
    ctx.lineTo(5, eyeY);
    ctx.stroke();
  } else if (character.accessory === 'beanie') {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -84, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    drawRoundedRect(ctx, -48, -92, 96, 18, 9);
    ctx.fill();
  } else if (character.accessory === 'headphones') {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, -68, 49, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = '#1F2430';
    drawRoundedRect(ctx, -56, -72, 14, 30, 6);
    ctx.fill();
    drawRoundedRect(ctx, 42, -72, 14, 30, 6);
    ctx.fill();
  } else if (character.accessory === 'cap') {
    ctx.fillStyle = '#F45B84';
    ctx.beginPath();
    ctx.arc(0, -84, 46, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#BE185D';
    ctx.beginPath();
    ctx.ellipse(22, -84, 38, 10, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
