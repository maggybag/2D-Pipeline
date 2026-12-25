import { drawAmbientSparkles, drawAtmosphereVeil, drawBackground, drawBackgroundLife, drawForeground, drawVignette } from './backgrounds';
import { drawCharacter, INK, SPEAKER_META } from './characters';
import { drawIllustratedIcon, drawOverlay, drawPopups, drawPropShowcase } from './overlays';
import { CLIPS } from './storyboard';
import { CalloutCardSpec, ClipSpec, Shot, SubtitleCue } from './types';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

export function findActiveShot(clip: ClipSpec, offsetSec: number): Shot {
  for (let i = clip.shots.length - 1; i >= 0; i--) {
    if (offsetSec >= clip.shots[i].start) return clip.shots[i];
  }
  return clip.shots[0];
}

export function findActiveSubtitle(clip: ClipSpec, offsetSec: number): SubtitleCue | null {
  for (const cue of clip.subtitles) {
    if (offsetSec >= cue.start && offsetSec < cue.end) return cue;
  }
  return null;
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// High-contrast Ava-style rounded corner badge (white sticker rim + coral/charcoal pill)
function drawTimeTag(ctx: CanvasRenderingContext2D, text: string, elapsed: number) {
  const pop = easeOutBack(Math.min(1, elapsed / 0.28));
  const upper = text.toUpperCase();
  const isHot = upper.includes('TEASER') || upper.includes('LATE') || upper.includes('DAY 1') || upper.includes('TRAP') || upper.includes('RED-HANDED');
  const isGlow = upper.includes('DAY 14') || upper.includes('SUNLIT') || upper.includes('FINALE') || upper.includes('CHEAT');
  const isRain = upper.includes('DAY 10') || upper.includes('TWIST') || upper.includes('RAIN');
  const fill = isHot ? '#E64B6A' : isGlow ? '#D85A8B' : isRain ? '#415E85' : '#262033';

  ctx.save();
  ctx.font = '800 13px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 30;
  const ph = 32;
  const x = CANVAS_W - pw - 26;
  const y = 22;

  ctx.translate(x + pw / 2, y + ph / 2);
  ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  ctx.translate(-pw / 2, -ph / 2);

  // Soft ambient drop shadow
  ctx.fillStyle = 'rgba(18, 12, 26, 0.24)';
  ctx.beginPath();
  ctx.roundRect(0, 4, pw, ph, ph / 2);
  ctx.fill();

  // Crisp white sticker border + color-coded pill fill
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, 0, pw, ph, ph / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pw / 2, ph / 2 + 0.5);
  ctx.restore();
}

// Crisp white-bordered side-anchored Polaroid callout card (never covers the character's face)
function drawCalloutCard(
  ctx: CanvasRenderingContext2D,
  card: CalloutCardSpec,
  shotElapsed: number,
  globalTimeSec: number
) {
  const startAt = card.at ?? 0.12;
  const dt = shotElapsed - startAt;
  if (dt < 0) return;
  if (card.until !== undefined && shotElapsed > card.until + 0.25) return;

  const enter = easeOutBack(Math.min(1, dt / 0.34));
  const exitAlpha =
    card.until !== undefined && shotElapsed > card.until
      ? Math.max(0, 1 - (shotElapsed - card.until) / 0.25)
      : 1;
  if (exitAlpha <= 0.02) return;

  const side = card.side ?? 'left';
  const cw = 214;
  const ch = card.subtitle ? 228 : 206;
  const targetX = side === 'left' ? 42 : CANVAS_W - cw - 42;
  const slideOffset = (1 - Math.min(1, dt / 0.34)) * (side === 'left' ? -110 : 110);
  const idleFloat = Math.sin(globalTimeSec * 2.2) * 3;
  const cx = targetX + slideOffset;
  const cy = 128 + idleFloat;
  const tilt = card.tilt ?? (side === 'left' ? -0.045 : 0.045);
  const accent = card.accent ?? '#E64B6A';

  ctx.save();
  ctx.globalAlpha = exitAlpha;
  ctx.translate(cx + cw / 2, cy + ch / 2);
  ctx.rotate(tilt);
  ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
  ctx.translate(-cw / 2, -ch / 2);

  // Soft shadow
  ctx.fillStyle = 'rgba(20, 12, 26, 0.24)';
  ctx.beginPath();
  ctx.roundRect(6, 10, cw, ch, 18);
  ctx.fill();

  // Crisp white Polaroid frame
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(75, 36, 53, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, cw, ch, 18);
  ctx.fill();
  ctx.stroke();

  // Soft tinted inner artwork square
  const artBg =
    card.variant === 'recap'
      ? '#FFF2F6'
      : accent === '#4F9A66'
        ? '#EEF9F1'
        : accent === '#4E7BB5'
          ? '#EEF5FF'
          : '#FFF4F7';
  ctx.fillStyle = artBg;
  ctx.beginPath();
  ctx.roundRect(12, 12, cw - 24, 122, 12);
  ctx.fill();

  if (card.icon) {
    ctx.save();
    ctx.translate(cw / 2, 72);
    ctx.scale(1.08, 1.08);
    drawIllustratedIcon(ctx, card.icon, globalTimeSec);
    if (card.crossed) {
      ctx.strokeStyle = '#E03E52';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.moveTo(-26, 26);
      ctx.lineTo(26, -26);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Title + optional tiny subtitle below the art
  ctx.fillStyle = '#241D2E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
  ctx.fillText(card.title, cw / 2, card.subtitle ? 158 : 164);

  if (card.subtitle) {
    ctx.fillStyle = '#6D6478';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.subtitle, cw / 2, 182);
  }

  // Bold pill badge overlapping the bottom edge (classic Ava-style context tag!)
  ctx.font = '800 11px "JetBrains Mono", monospace';
  const bw = Math.min(cw - 16, ctx.measureText(card.badge).width + 26);
  const bh = 25;
  const bx = (cw - bw) / 2;
  const by = ch - 13;
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(card.badge, cw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawFilmstripBorder(ctx: CanvasRenderingContext2D) {
  // Subtle warm nostalgic cinema memory wash (no distracting sprocket bars!)
  ctx.save();
  ctx.fillStyle = 'rgba(170, 128, 88, 0.16)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Subtle letterbox cinema bars top/bottom during flashbacks for movie feel
  ctx.fillStyle = 'rgba(24, 14, 22, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, 38);
  ctx.fillRect(0, CANVAS_H - 38, CANVAS_W, 38);
  ctx.restore();
}

// Split a subtitle line into crisp 3-5 word phrases breaking cleanly at punctuation
function splitCaptionPhrases(text: string): string[][] {
  const words = text.split(/\s+/).filter(Boolean);
  const phrases: string[][] = [];
  let cur: string[] = [];
  let curChars = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextChars = curChars + (cur.length > 0 ? 1 : 0) + w.length;
    const endsPunct = /[.!?,;:—–]$/.test(w);
    const shouldBreakBefore = cur.length >= 5 || (cur.length >= 3 && nextChars > 28);

    if (shouldBreakBefore) {
      phrases.push(cur);
      cur = [w];
      curChars = w.length;
    } else {
      cur.push(w);
      curChars = nextChars;
    }

    if (endsPunct && cur.length > 0) {
      phrases.push(cur);
      cur = [];
      curChars = 0;
    }
  }
  if (cur.length > 0) phrases.push(cur);
  return phrases;
}

// High-contrast dark charcoal karaoke pill (pops cleanly on every bright or dark background!)
// spoken + current word in crisp white (#FFFFFF), upcoming words in soft muted gray.
function drawCleanCaption(ctx: CanvasRenderingContext2D, cue: SubtitleCue, offsetSec: number) {
  const phrases = splitCaptionPhrases(cue.text);
  if (phrases.length === 0) return;

  // Weight each word roughly by syllable/char count so timing tracks spoken cadence naturally
  const flatWords: { word: string; phraseIdx: number; wordInPhrase: number; weight: number }[] = [];
  phrases.forEach((ph, pIdx) => {
    ph.forEach((w, wIdx) => {
      const bareLen = w.replace(/[^a-zA-Z0-9]/g, '').length;
      const pauseBonus = /[.!?]$/.test(w) ? 4.2 : /[,;:—–]$/.test(w) ? 2.4 : 0;
      flatWords.push({
        word: w,
        phraseIdx: pIdx,
        wordInPhrase: wIdx,
        weight: Math.max(2.2, bareLen) + 1.4 + pauseBonus,
      });
    });
  });

  const totalWeight = flatWords.reduce((s, x) => s + x.weight, 0);
  const dur = Math.max(0.25, cue.end - cue.start);
  const rel = Math.max(0, Math.min(dur - 0.001, offsetSec - cue.start));
  const targetWeight = (rel / dur) * totalWeight;

  let acc = 0;
  let activeFlat = flatWords[flatWords.length - 1];
  for (const fw of flatWords) {
    acc += fw.weight;
    if (targetWeight < acc) {
      activeFlat = fw;
      break;
    }
  }

  const phrase = phrases[activeFlat.phraseIdx];
  const activeIdx = activeFlat.wordInPhrase;

  ctx.save();
  const fontSize = 26;
  const spokenFont = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const upcomingFont = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const spaceW = 9;

  const widths = phrase.map((w, i) => {
    ctx.font = i <= activeIdx ? spokenFont : upcomingFont;
    return ctx.measureText(w).width;
  });
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, phrase.length - 1);

  const pillW = Math.min(980, Math.max(150, totalW + 72));
  const pillH = 54;
  const bx = (CANVAS_W - pillW) / 2;
  const by = CANVAS_H - pillH - 26;

  // Soft ambient shadow
  ctx.fillStyle = 'rgba(14, 10, 20, 0.30)';
  ctx.beginPath();
  ctx.roundRect(bx, by + 5, pillW, pillH, pillH / 2);
  ctx.fill();

  // Crisp dark charcoal rounded pill (unmistakable contrast on bright pastel or dark rooms)
  ctx.fillStyle = 'rgba(28, 23, 38, 0.90)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();

  // Two-tone progressive text reveal
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let curX = (CANVAS_W - totalW) / 2;
  const textY = by + pillH / 2 + 1;

  phrase.forEach((word, i) => {
    if (i <= activeIdx) {
      ctx.font = spokenFont;
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.font = upcomingFont;
      ctx.fillStyle = 'rgba(218, 212, 228, 0.48)';
    }
    ctx.fillText(word, curX, textY);
    curX += widths[i] + spaceW;
  });

  ctx.restore();
}

// Split dialogue into crisp compact comic bubble chunks (max ~6 words per beat so bubbles stay small & airy!)
function splitDialogueChunks(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 7) return [text];
  const chunks: string[] = [];
  let cur: string[] = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const endsSentence = /[.!?]$/.test(words[i]);
    const endsClause = /[,;:—–]$/.test(words[i]) && cur.length >= 3;
    if (cur.length >= 6 || endsSentence || endsClause) {
      chunks.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length > 0) chunks.push(cur.join(' '));
  return chunks;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

interface HeadBox {
  id: string;
  cx: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function boxesOverlap(ax: number, ay: number, aw: number, ah: number, b: HeadBox, pad = 12): boolean {
  return (
    ax < b.right + pad &&
    ax + aw > b.left - pad &&
    ay < b.bottom + pad &&
    ay + ah > b.top - pad
  );
}

// Compute live screen-space head bounding box for EVERY character in the shot
function getAllHeadBoxes(
  shot: Shot,
  shotProgress: number,
  focusAnchorX: number,
  focusAnchorY: number,
  screenTargetY: number,
  panX: number,
  panY: number,
  zoom: number
): HeadBox[] {
  return shot.chars.map((ch) => {
    const curX = ch.endX !== undefined ? ch.x + (ch.endX - ch.x) * shotProgress : ch.x;
    const curY = ch.endY !== undefined ? ch.y + (ch.endY - ch.y) * shotProgress : ch.y;
    const cx = CANVAS_W / 2 + panX + (curX - focusAnchorX) * zoom;
    const top = screenTargetY + panY + (curY - 505 * ch.scale - focusAnchorY) * zoom;
    const bottom = screenTargetY + panY + (curY - 345 * ch.scale - focusAnchorY) * zoom;
    const halfW = 72 * ch.scale * zoom;
    return {
      id: ch.id,
      cx,
      left: cx - halfW,
      right: cx + halfW,
      top,
      bottom,
    };
  });
}

// Natural talking lip-sync blending live audio amplitude with a crisp syllable rhythm so mouths ALWAYS animate when talking!
function computeLipSync(isTalking: boolean, voiceAmp: number, globalTimeSec: number, sub: SubtitleCue | null): number {
  if (!isTalking || !sub) return 0;
  // Combine audio RMS with a multi-harmonic speech-syllable curve
  const syllable =
    0.42 +
    0.34 * Math.sin(globalTimeSec * 15.2) +
    0.22 * Math.sin(globalTimeSec * 23.7 + 1.1) +
    0.16 * Math.cos(globalTimeSec * 9.4);
  const cadence = Math.max(0, Math.min(1, syllable));
  // Subtle micro-pauses between words feel much more alive than constant flapping
  const pauseGate = Math.sin(globalTimeSec * 5.8 + sub.start * 3) > -0.78 ? 1 : 0.14;
  const driven = Math.max(voiceAmp * 1.28, cadence * 0.86 * pauseGate);
  return Math.max(0, Math.min(1, driven));
}

// White comic speech bubble with directional pointer tail that NEVER blocks ANY character's face!
function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cue: SubtitleCue,
  offsetSec: number,
  speakerBox: HeadBox,
  allHeads: HeadBox[]
): boolean {
  const chunks = splitDialogueChunks(cue.text);
  if (chunks.length === 0) return false;

  const totalChars = chunks.reduce((s, c) => s + c.length + 4, 0);
  const dur = Math.max(0.3, cue.end - cue.start);
  const rel = Math.max(0, Math.min(dur - 0.001, offsetSec - cue.start));
  const targetChar = (rel / dur) * totalChars;

  let acc = 0;
  let chunkIdx = chunks.length - 1;
  let chunkStartRel = 0;
  for (let i = 0; i < chunks.length; i++) {
    const w = chunks[i].length + 4;
    if (targetChar < acc + w) {
      chunkIdx = i;
      chunkStartRel = (acc / totalChars) * dur;
      break;
    }
    acc += w;
  }

  const chunkText = chunks[chunkIdx];
  const chunkElapsed = Math.max(0, rel - chunkStartRel);
  const pop = easeOutBack(Math.min(1, chunkElapsed / 0.2));

  ctx.save();
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  const lines = wrapLines(ctx, chunkText, 310);
  const lineH = 26;
  const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width), 88);
  const bw = Math.min(360, maxLineW + 40);
  const bh = lines.length * lineH + 22;

  // Always try directly ABOVE the speaker's top hair edge first (Ava-style!)
  const highestHeadTop = Math.min(...allHeads.map((h) => h.top));
  let bx = speakerBox.cx - bw / 2;
  let by = speakerBox.top - bh - 22;
  let tailMode: 'bottom' | 'left' | 'right' = 'bottom';

  // Clamp inside safe sky margins
  bx = Math.max(24, Math.min(CANVAS_W - bw - 24, bx));

  // If the bubble touches ANY head box vertically, push it cleanly ABOVE the highest head!
  if (by < 14 || allHeads.some((h) => boxesOverlap(bx, by, bw, bh, h, 8))) {
    const aboveAllY = highestHeadTop - bh - 18;
    if (aboveAllY >= 14) {
      by = aboveAllY;
      // Nudge horizontally slightly toward the speaker while avoiding edges
      bx = Math.max(24, Math.min(CANVAS_W - bw - 24, speakerBox.cx - bw / 2));
    } else {
      // If sky is genuinely tight, dock strictly in the open LEFT or RIGHT lane away from ALL heads!
      const leftClear = !allHeads.some((h) => boxesOverlap(24, 62, bw, bh, h, 10));
      const rightX = CANVAS_W - bw - 24;
      const rightClear = !allHeads.some((h) => boxesOverlap(rightX, 62, bw, bh, h, 10));
      if (speakerBox.cx < CANVAS_W / 2 && leftClear) {
        bx = 24;
        by = 62;
        tailMode = 'right';
      } else if (rightClear) {
        bx = rightX;
        by = 62;
        tailMode = 'left';
      } else if (leftClear) {
        bx = 24;
        by = 62;
        tailMode = 'right';
      } else {
        // Last resort: pin neatly at the top center band strictly above faces
        by = 14;
        bx = Math.max(24, Math.min(CANVAS_W - bw - 24, speakerBox.cx - bw / 2));
      }
    }
  }

  // Final safety check: if speaker is on the left & right side is wide open and still overlapping, slide right
  if (tailMode === 'bottom' && allHeads.some((h) => boxesOverlap(bx, by, bw, bh, h, 4))) {
    const targetLeft = 24;
    const targetRight = CANVAS_W - bw - 24;
    const distSpeaker = (x: number) => Math.abs(x + bw / 2 - speakerBox.cx);
    const candidates = [targetLeft, targetRight, (CANVAS_W - bw) / 2];
    const clear = candidates
      .filter((x) => !allHeads.some((h) => boxesOverlap(x, by, bw, bh, h, 4)))
      .sort((a, b) => distSpeaker(a) - distSpeaker(b));
    if (clear.length > 0) {
      bx = clear[0];
    }
  }

  // Compute crisp pointer tail aimed smoothly toward the speaker's top hair/head center!
  const tailTipX =
    tailMode === 'bottom'
      ? Math.max(bx + 28, Math.min(bx + bw - 28, speakerBox.cx))
      : tailMode === 'left'
        ? bx - 18
        : bx + bw + 18;
  const tailTipY =
    tailMode === 'bottom'
      ? Math.min(speakerBox.top + 2, by + bh + 16)
      : Math.max(by + 20, Math.min(by + bh - 18, speakerBox.top + 38));

  const originX = bx + bw / 2;
  const originY = by + bh / 2;
  ctx.translate(originX, originY);
  ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  ctx.translate(-originX, -originY);

  const speakerRing = SPEAKER_META[cue.speaker]?.color ?? '#809CE0';

  const drawBubbleShape = (offsetY = 0) => {
    const r = 20;
    ctx.beginPath();
    ctx.roundRect(bx, by + offsetY, bw, bh, r);
    if (tailMode === 'bottom') {
      const tx = Math.max(bx + 28, Math.min(bx + bw - 28, tailTipX));
      ctx.moveTo(tx - 10, by + bh + offsetY - 2);
      ctx.lineTo(tx, tailTipY + offsetY);
      ctx.lineTo(tx + 10, by + bh + offsetY - 2);
    } else if (tailMode === 'left') {
      const ty = by + bh * 0.56 + offsetY;
      ctx.moveTo(bx + 2, ty - 9);
      ctx.lineTo(tailTipX, tailTipY + offsetY);
      ctx.lineTo(bx + 2, ty + 9);
    } else {
      const ty = by + bh * 0.56 + offsetY;
      ctx.moveTo(bx + bw - 2, ty - 9);
      ctx.lineTo(tailTipX, tailTipY + offsetY);
      ctx.lineTo(bx + bw - 2, ty + 9);
    }
  };

  // Soft drop shadow
  ctx.fillStyle = 'rgba(20, 12, 28, 0.22)';
  drawBubbleShape(5);
  ctx.fill();

  // Crisp comic outline + clean white fill
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  drawBubbleShape(0);
  ctx.stroke();
  ctx.fill();

  // Overpaint tail seam cleanly
  ctx.fillStyle = '#FFFFFF';
  if (tailMode === 'bottom') {
    const tx = Math.max(bx + 28, Math.min(bx + bw - 28, tailTipX));
    ctx.fillRect(tx - 11, by + bh - 5, 22, 7);
  } else if (tailMode === 'left') {
    ctx.fillRect(bx - 1, by + bh * 0.56 - 9, 6, 18);
  } else {
    ctx.fillRect(bx + bw - 5, by + bh * 0.56 - 9, 6, 18);
  }

  // Tiny subtle speaker accent dot in top-left corner
  ctx.fillStyle = speakerRing;
  ctx.beginPath();
  ctx.arc(bx + 15, by + 15, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Dialogue text
  ctx.fillStyle = '#1E1826';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + bh / 2 - ((lines.length - 1) * lineH) / 2 + 0.5;
  lines.forEach((line, i) => {
    ctx.fillText(line, bx + bw / 2, startY + i * lineH);
  });

  ctx.restore();
  return true;
}

export function renderPosterFrame(ctx: CanvasRenderingContext2D, globalT = 0) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawBackground(ctx, 'school-steps-sunlit', globalT);
  drawAmbientSparkles(ctx, globalT, true);

  // Title ribbon
  ctx.save();
  ctx.fillStyle = 'rgba(75,36,53,0.16)';
  ctx.beginPath();
  ctx.roundRect(186, 48, 920, 148, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(180, 42, 920, 148, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D85A8B';
  ctx.font = '800 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ANIMATED STORYTIME  •  06:33  •  14-DAY FRIENDSHIP TEST', 640, 82);
  ctx.fillStyle = INK;
  ctx.font = '800 36px "Bricolage Grotesque", sans-serif';
  ctx.fillText('I Stopped Doing Favors for 14 Days', 640, 130);
  ctx.fillStyle = '#6B4958';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Momo  •  Tori  •  Becca  •  Claire  •  Jade', 640, 166);
  ctx.restore();

  const blink = globalT % 3.6 > 3.45 ? 1 : 0;
  drawCharacter(ctx, 'becca', 190, 668, 0.88, {
    expr: 'sideeye',
    beccaOutfit: 'becca-lavender',
    blink,
    prop: 'crumpled-sheet',
    time: globalT,
  });
  drawCharacter(ctx, 'tori', 425, 672, 0.94, {
    expr: 'sweet',
    toriOutfit: 'peach-cardi',
    blink: globalT % 4.1 > 3.95 ? 1 : 0,
    prop: 'iced-coffee',
    time: globalT,
  });
  drawCharacter(ctx, 'claire', 1085, 668, 0.88, {
    expr: 'sweet',
    claireOutfit: 'claire-yellow',
    blink: globalT % 3.9 > 3.75 ? 1 : 0,
    prop: 'sketchbook',
    flipX: true,
    time: globalT,
  });
  drawCharacter(ctx, 'momo', 745, 676, 1.0, {
    expr: 'sweet',
    outfit: 'strawberry-hoodie',
    blink,
    prop: 'folder',
    pose: 'wave',
    glow: 0.72,
    floatingStars: true,
    time: globalT,
  });
}

export interface RenderFrameOpts {
  clipIndex: number;
  offsetSec: number;
  globalTimeSec: number;
  voiceAmp: number;
  showCaptions: boolean;
}

// Reusable single offscreen canvas for true outgoing-to-incoming scene transitions
let prevTransitionCanvas: HTMLCanvasElement | null = null;
function getPrevCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!prevTransitionCanvas) {
    prevTransitionCanvas = document.createElement('canvas');
    prevTransitionCanvas.width = CANVAS_W;
    prevTransitionCanvas.height = CANVAS_H;
  }
  return prevTransitionCanvas;
}

function getTransitionDuration(tr: Shot['transition']): number {
  switch (tr) {
    case 'wave-wipe':
      return 0.56;
    case 'iris':
      return 0.48;
    case 'fade':
      return 0.44;
    case 'zoom':
      return 0.44;
    case 'diag-wipe':
    case 'wipe':
    case 'slide':
    case 'push-left':
    case 'push-right':
      return 0.42;
    case 'flash':
      return 0.30;
    default:
      return 0;
  }
}

function drawShotContent(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  sub: SubtitleCue | null,
  shotElapsed: number,
  shotDuration: number,
  shotProgress: number,
  globalTimeSec: number,
  voiceAmp: number,
  offsetSec: number,
  showCaptions: boolean,
  clip?: ClipSpec
): boolean {
  // Rig-calibrated framing:
  // K = 500/591 (~0.846). Local eyes ~= 175, chin ~= 250, chest ~= 330, feet = 665.
  // Relative to character base y: eyeY = y - 415*scale, chestY = y - 283*scale, hairTop = y - 512*scale.
  const focus = shot.shotFocus ?? 'wide';
  const hasBlockingOverlay = Boolean(
    shot.overlay &&
      shot.overlay.type !== 'none' &&
      shot.overlay.type !== 'counter-pill' &&
      shot.overlay.type !== 'habit-badge' &&
      shot.overlay.type !== 'stamp'
  );

  // Pick the active character for vertical anchor alignment
  let focusChar = shot.chars[0];
  if (shot.chars.length > 1) {
    const talking = sub ? shot.chars.find((c) => c.id === sub.speaker) : undefined;
    if (talking) focusChar = talking;
    else if (shot.focusX !== undefined) {
      focusChar = shot.chars.reduce((best, c) =>
        Math.abs(c.x - shot.focusX!) < Math.abs(best.x - shot.focusX!) ? c : best
      );
    }
  }

  // Live character positions computed BEFORE camera setup so the camera can smoothly track runners/actors!
  const liveChars = shot.chars.map((ch) => {
    const enterP = Math.min(1, shotElapsed / 0.36);
    const ease = easeOutCubic(enterP);
    let offsetX = 0;
    let offsetY = 0;
    if (ch.enterFrom === 'left') offsetX = (1 - ease) * -260;
    else if (ch.enterFrom === 'right') offsetX = (1 - ease) * 260;
    else if (ch.enterFrom === 'bottom') offsetY = (1 - ease) * 190;
    const curX = (ch.endX !== undefined ? ch.x + (ch.endX - ch.x) * shotProgress : ch.x) + offsetX;
    const curY = (ch.endY !== undefined ? ch.y + (ch.endY - ch.y) * shotProgress : ch.y) + offsetY;
    return { ch, curX, curY };
  });

  const hasDragPair =
    liveChars.some((c) => c.ch.pose === 'drag-lead') &&
    liveChars.some((c) => c.ch.pose === 'drag-pull');

  // True movie-lens framing:
  // Background, animated extras, characters, AND foreground ALL zoom & track inside ONE unified camera!
  let focusScale = 1;
  let focusAnchorX = CANVAS_W / 2;
  let focusAnchorY = CANVAS_H / 2;
  let screenTargetY = CANVAS_H / 2;

  if (hasBlockingOverlay || shot.overlay) {
    focusScale = 1;
    focusAnchorX = CANVAS_W / 2;
    focusAnchorY = CANVAS_H / 2;
    screenTargetY = CANVAS_H / 2;
  } else if (focus === 'wide') {
    if (shot.chars.length > 0) {
      focusScale = shot.foreground ? 1.04 : hasDragPair ? 1.24 : shot.chars.length > 1 ? 1.06 : 1.12;
      focusAnchorY = hasDragPair ? 410 : 368;
      screenTargetY = hasDragPair ? 402 : 386;
    } else {
      focusScale = 1.02;
    }
  } else if (focus === 'medium') {
    const isMulti = shot.chars.length > 1;
    focusScale = isMulti ? 1.32 : 1.56;
    if (focusChar) {
      const chestY = focusChar.y - 310 * focusChar.scale;
      focusAnchorY = chestY + (isMulti ? 22 : 10);
      screenTargetY = isMulti ? 430 : 434;
    } else {
      focusAnchorY = 320;
      screenTargetY = 434;
    }
  } else if (focus === 'closeup') {
    focusScale = 1.88;
    if (focusChar) {
      const eyeY = focusChar.y - 418 * focusChar.scale;
      focusAnchorY = eyeY + 12;
      screenTargetY = 300;
    } else {
      focusAnchorY = 215;
      screenTargetY = 300;
    }
  } else if (focus === 'extreme') {
    focusScale = 2.24;
    if (focusChar) {
      const eyeY = focusChar.y - 418 * focusChar.scale;
      focusAnchorY = eyeY + 10;
      screenTargetY = 304;
    } else {
      focusAnchorY = 215;
      screenTargetY = 304;
    }
  }

  // Track live character midpoint for dolly/tracking shots (e.g., Tori dragging Momo down the hallway!)
  if (shot.focusX !== undefined) {
    focusAnchorX = shot.focusX;
  } else if (hasDragPair && liveChars.length >= 2) {
    focusAnchorX = liveChars.reduce((sum, c) => sum + c.curX, 0) / liveChars.length;
  } else if (focus === 'medium' && liveChars.length >= 2) {
    focusAnchorX = liveChars.reduce((sum, c) => sum + c.curX, 0) / liveChars.length;
  } else if (focus !== 'wide' && liveChars.length === 1) {
    focusAnchorX = liveChars[0].curX;
  }
  if (shot.focusY !== undefined) focusAnchorY = shot.focusY;

  // Living cinema camera push-in + subtle organic handheld breathing (never static!)
  const isOverlayCard = Boolean(hasBlockingOverlay || shot.overlay);
  const z0 = shot.camera?.zoom ?? 1;
  const z1 = shot.camera?.zoomEnd ?? (isOverlayCard ? 1.0 : focus === 'wide' ? 1.035 : 1.06);
  const rawZoom = (z0 + (z1 - z0) * shotProgress) * focusScale;
  const panX = isOverlayCard ? 0 : (shot.camera?.panX ?? 0) * shotProgress;
  const panY = isOverlayCard ? 0 : (shot.camera?.panY ?? 0) * shotProgress;
  const breathX = isOverlayCard ? 0 : Math.sin(globalTimeSec * 0.85) * (focus === 'wide' ? 1.8 : 3.0);
  const breathY = isOverlayCard ? 0 : Math.cos(globalTimeSec * 0.65) * (focus === 'wide' ? 1.2 : 2.0);
  const shakeAmt =
    shot.camera?.shake && shotElapsed < 0.65
      ? shot.camera.shake * (1 - shotElapsed / 0.65)
      : 0;
  const sx = shakeAmt ? Math.sin(globalTimeSec * 48) * shakeAmt : 0;
  const sy = shakeAmt ? Math.cos(globalTimeSec * 53) * shakeAmt : 0;

  // Guarantee zero blank edges outside [0..CANVAS_W, 0..CANVAS_H] under any zoom, pan, or shake
  const minSafeZoom = isOverlayCard ? 1.0 : 1.035 + (shakeAmt ? shakeAmt * 0.008 : 0);
  const zoom = Math.max(minSafeZoom, rawZoom);
  const camPanX = panX + breathX + sx;
  const camPanY = panY + breathY + sy;

  const minAnchorX = (CANVAS_W / 2 + camPanX) / zoom;
  const maxAnchorX = CANVAS_W - (CANVAS_W / 2 - camPanX) / zoom;
  focusAnchorX =
    minAnchorX <= maxAnchorX
      ? Math.max(minAnchorX, Math.min(maxAnchorX, focusAnchorX))
      : CANVAS_W / 2;

  const minAnchorY = (screenTargetY + camPanY) / zoom;
  const maxAnchorY = CANVAS_H - (CANVAS_H - screenTargetY - camPanY) / zoom;
  focusAnchorY =
    minAnchorY <= maxAnchorY
      ? Math.max(minAnchorY, Math.min(maxAnchorY, focusAnchorY))
      : CANVAS_H / 2;

  // Keep painted environments CRISP on closeups (like a real 2D animated film!).
  // Only blur for dedicated graphic inserts (phone-insert, poll-card, or explicit overlay cards).
  const useBlur = Boolean(
    shot.overlay?.type === 'phone-insert' ||
      shot.overlay?.type === 'poll-card' ||
      shot.overlay?.type === 'jade-text' ||
      shot.overlay?.type === 'one-second-trick' ||
      shot.overlay?.type === 'no-favors-cheat-sheet'
  );

  // 1. UNIFIED MOVIE CAMERA — background, extras, actors, contact bursts, AND foreground all move together!
  ctx.save();
  ctx.translate(CANVAS_W / 2 + camPanX, screenTargetY + camPanY);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusAnchorX, -focusAnchorY);

  drawBackground(ctx, shot.bg, globalTimeSec, useBlur);
  drawBackgroundLife(ctx, shot.bg, globalTimeSec, useBlur);
  drawAtmosphereVeil(ctx, shot.bg, globalTimeSec);
  drawAmbientSparkles(ctx, globalTimeSec, Boolean(shot.moodSparkles));

  // 2b. Render characters with Ava-style bouncy walk/run, partner-directed eye gaze, and live lip-sync
  const isBedroomBg = shot.bg === 'bedroom-desk' || shot.bg === 'bedroom-closet';
  const isLipglossHandoff = shot.id === 'c1-s2b';
  const isCoffeeHandoff = shot.id === 'c11-coffee-handoff';
  const handedOver = isLipglossHandoff && shotProgress >= 0.48;
  const coffeeHanded = isCoffeeHandoff && shotProgress >= 0.45;

  // Precompute upcoming cue for authentic pre-line inhale breath & glance preparation
  const upcomingSub = clip
    ? clip.subtitles.find((c) => c.start > offsetSec && c.start - offsetSec <= 0.36) ?? null
    : null;
  const subElapsed = sub ? Math.max(0, offsetSec - sub.start) : 99;

  liveChars.forEach(({ ch, curX, curY }, idx) => {
    // Only move mouths for IN-SCENE dialogue OR when Momo is speaking straight to us in her bedroom!
    // During voiceover narration over other scenes, her mouth stays cleanly closed.
    const isTalking = Boolean(
      sub &&
        sub.speaker === ch.id &&
        (sub.isDialogue || (ch.id === 'momo' && isBedroomBg))
    );
    const isVoiceoverNarrating = Boolean(
      sub && sub.speaker === ch.id && !isTalking
    );
    const isDialogueListener = Boolean(
      sub && sub.isDialogue && sub.speaker !== ch.id && liveChars.length >= 2
    );
    // Strict Trigger -> 0.2s–0.4s Beat -> Physical Reaction -> Delivery timing!
    const inBeatPause = isDialogueListener && subElapsed < 0.22;
    const reactP = isDialogueListener
      ? Math.max(0, Math.min(1, (subElapsed - 0.18) / 0.32))
      : 1;
    const reactEase = easeOutCubic(reactP);

    // Pre-line breath lift right before speaking (0.36s -> 0.0s before cue start)
    const preLineBreath =
      upcomingSub &&
      upcomingSub.speaker === ch.id &&
      (upcomingSub.isDialogue || (ch.id === 'momo' && isBedroomBg))
        ? Math.sin((1 - (upcomingSub.start - offsetSec) / 0.36) * Math.PI)
        : 0;
    const restingBreath = 0.25 + 0.25 * Math.sin(globalTimeSec * (ch.expr === 'tired' ? 1.35 : 1.95) + idx * 1.4);
    const breath = inBeatPause ? 0.15 : Math.min(1, restingBreath + preLineBreath * 0.72);

    // Grounded behavioral state mapping (zero dangling zombie hands!)
    let behavior: 'neutral' | 'nervous' | 'dismissive' | 'sincere' | 'tired' | 'engaged' = 'neutral';
    if (ch.sweatDrops || ch.expr === 'shock' || ch.expr === 'beet' || ch.expr === 'worried') {
      behavior = 'nervous';
    } else if (ch.expr === 'sideeye' || ch.expr === 'firm') {
      behavior = 'dismissive';
    } else if (ch.expr === 'tired') {
      behavior = 'tired';
    } else if (isTalking && (ch.expr === 'sweet' || ch.expr === 'laugh')) {
      behavior = 'sincere';
    } else if (isDialogueListener) {
      behavior = reactP > 0.25 ? 'engaged' : 'neutral';
    } else if (isVoiceoverNarrating) {
      behavior =
        ch.expr === 'sweet' || ch.expr === 'laugh'
          ? 'sincere'
          : 'engaged';
    }

    const mouthOpen = computeLipSync(isTalking, voiceAmp, globalTimeSec, sub);
    const dim = 0; // Keep both conversation partners bright, vivid, and equally present!

    // Compute world-space gaze toward the speaker (or nearest partner when interacting in a 2+ shot)
    let lookX = 0;
    let lookY = 0;
    const groomingSolo =
      ch.pose === 'spoon-eyes' ||
      ch.pose === 'rub-eyes' ||
      ch.pose === 'scrub-cheeks' ||
      ch.pose === 'rub-mask' ||
      ch.pose === 'splash-water' ||
      ch.pose === 'brush-brows' ||
      ch.pose === 'press-lashes' ||
      ch.pose === 'washcloth-lips' ||
      ch.pose === 'dab-lips';
    if (liveChars.length >= 2 && !groomingSolo && ch.pose !== 'run' && !hasDragPair) {
      const others = liveChars.filter((_, oIdx) => oIdx !== idx);
      const speakerTarget = sub ? others.find((o) => o.ch.id === sub.speaker) : undefined;
      const target =
        speakerTarget ??
        others.reduce((best, o) =>
          Math.abs(o.curX - curX) < Math.abs(best.curX - curX) ? o : best
        );
      const dxWorld = target.curX - curX;
      if (Math.abs(dxWorld) > 22) {
        // On the trigger beat (0..0.18s), listener's eyes snap gently across with natural lag
        const gazeGain = isDialogueListener ? 0.35 + 0.65 * reactEase : 1;
        const worldLookX = Math.sign(dxWorld) * Math.min(1, Math.abs(dxWorld) / 140) * gazeGain;
        lookX = ch.flipX ? -worldLookX : worldLookX;
      }
      const eyeYSelf = curY - 418 * ch.scale;
      const eyeYTarget = target.curY - 418 * target.ch.scale;
      const dyWorld = eyeYTarget - eyeYSelf;
      if (Math.abs(dyWorld) > 12) {
        lookY = Math.max(-0.55, Math.min(0.55, dyWorld / 120));
      }
    } else if (hasDragPair) {
      // During hallway drag: leader looks focused ahead while pulled friend looks ahead in panic!
      lookX = ch.pose === 'drag-lead' ? 0.35 : 0.72;
      lookY = ch.pose === 'drag-pull' ? -0.1 : 0;
    } else if (isVoiceoverNarrating && !groomingSolo) {
      lookX = Math.sin(globalTimeSec * 1.45 + idx) * 0.42;
      lookY = ch.expr === 'tired' ? 0.28 + Math.sin(globalTimeSec * 1.1) * 0.14 : Math.cos(globalTimeSec * 1.2) * 0.18;
    }

    // Staggered natural blinks + crisp reaction blink triggered right when partner starts speaking!
    const period = ch.expr === 'tired' ? 2.5 + idx * 0.7 : 3.2 + idx * 0.85;
    const phase = (globalTimeSec + idx * 1.13) % period;
    const baseBlink = phase > period - 0.14 ? 1 - Math.abs(phase - (period - 0.07)) / 0.07 : 0;
    const reactionBlink =
      isDialogueListener && subElapsed >= 0.05 && subElapsed <= 0.2
        ? 1 - Math.abs(subElapsed - 0.125) / 0.075
        : 0;
    const blink = Math.max(baseBlink, reactionBlink);

    // Subtle whole-body head/posture tilt aligned to the active emotional beat
    const reactionTilt = isDialogueListener
      ? (ch.expr === 'shock'
          ? -0.032
          : ch.expr === 'worried'
            ? -0.025
            : ch.expr === 'firm'
              ? -0.015
              : ch.expr === 'thoughtful'
                ? 0.022
                : ch.expr === 'sideeye'
                  ? 0.028
                  : 0.016) * reactEase
      : isTalking
        ? Math.sin(globalTimeSec * 3.1 + idx) * 0.014
        : isVoiceoverNarrating
          ? Math.sin(globalTimeSec * 1.9 + idx) * 0.014
          : 0;

    // Soft footstep dust puffs when walking or running
    if (ch.pose === 'walk' || ch.pose === 'run' || ch.pose === 'drag-lead' || ch.pose === 'drag-pull') {
      ctx.save();
      const isFast = ch.pose !== 'walk';
      const puffP = (globalTimeSec * (isFast ? 5.2 : 3.2)) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * (1 - puffP)})`;
      ctx.beginPath();
      ctx.arc(curX - (ch.flipX ? -24 : 24) - puffP * 22, curY - 8 - puffP * 10, 8 + puffP * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const bob =
      (ch.bob !== false && ch.pose !== 'walk' && ch.pose !== 'run' && !hasDragPair
        ? Math.sin(globalTimeSec * 2.1 + idx * 1.4) * (inBeatPause ? 0.6 : 2.1)
        : 0) +
      (isTalking ? -Math.abs(voiceAmp) * 2.6 : 0) +
      (isVoiceoverNarrating ? Math.sin(globalTimeSec * 2.8) * 1.4 : 0);

    // Real animated prop handoff during Mom's lip gloss snag OR Day 14 Tori -> Momo iced coffee!
    const effectiveProp = isLipglossHandoff
      ? ch.id === 'momo'
        ? handedOver
          ? 'none'
          : 'lipgloss'
        : ch.id === 'mom'
          ? handedOver
            ? 'lipgloss'
            : 'none'
          : ch.prop
      : isCoffeeHandoff
        ? ch.id === 'tori'
          ? 'iced-coffee'
          : ch.id === 'momo'
            ? coffeeHanded
              ? 'iced-coffee'
              : 'none'
            : ch.prop
        : ch.prop;

    // Strictly preserve directed acting expression (zero forced random smiling/laughing!)
    const liveExpr = ch.expr;

    // Sync drag-pair sprint phase so their clasped hands never bounce apart!
    const charTime =
      hasDragPair && (ch.pose === 'drag-lead' || ch.pose === 'drag-pull')
        ? globalTimeSec
        : globalTimeSec + idx * 0.7;

    drawCharacter(ctx, ch.id, curX, curY, ch.scale, {
      expr: liveExpr,
      glowState: ch.glowState,
      seated: ch.seated,
      outfit: ch.outfit,
      toriOutfit: ch.toriOutfit,
      momOutfit: ch.momOutfit,
      beccaOutfit: ch.beccaOutfit,
      claireOutfit: ch.claireOutfit,
      prop: effectiveProp,
      pose: ch.pose,
      flipX: ch.flipX,
      mouthOpen,
      blink,
      gesture:
        (ch.gesture ?? 0) +
        (inBeatPause
          ? 0
          : isTalking
            ? Math.sin(globalTimeSec * 4.8 + idx) * 0.14
            : isVoiceoverNarrating
              ? Math.sin(globalTimeSec * 2.6) * 0.1
              : 0),
      dim,
      glow: shot.moodSparkles && ch.id === 'momo' ? 0.8 : 0,
      bobOffset: bob,
      time: charTime,
      sweatDrops: ch.sweatDrops,
      blushGlow: ch.blushGlow,
      floatingStars: ch.floatingStars,
      motionLines: ch.motionLines,
      lookX,
      lookY,
      behavior,
      breath,
      headTilt: reactionTilt,
    });
  });

  // Contact burst right at the touching hands when Mom actually grabs the lip gloss from Momo!
  if (isLipglossHandoff && shotProgress >= 0.34 && shotProgress <= 0.82) {
    const bp = (shotProgress - 0.34) / 0.48;
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    const momEntry = liveChars.find((c) => c.ch.id === 'mom');
    if (momoEntry && momEntry) {
      const contactX = (momoEntry.curX + 67 + (momEntry.curX - 108)) * 0.5;
      const contactY = momoEntry.curY - 356;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = '#FFF5B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(contactX, contactY, 14 + bp * 44, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const r1 = 16 + bp * 22;
        const r2 = 28 + bp * 48;
        ctx.strokeStyle = i % 2 === 0 ? '#FF9FC2' : '#FFE37D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(contactX + Math.cos(ang) * r1, contactY + Math.sin(ang) * r1);
        ctx.lineTo(contactX + Math.cos(ang) * r2, contactY + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Warm golden sparkle burst right when Tori hands Momo the Day 14 iced coffee!
  if (isCoffeeHandoff && shotProgress >= 0.36 && shotProgress <= 0.85) {
    const bp = (shotProgress - 0.36) / 0.49;
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    const toriEntry = liveChars.find((c) => c.ch.id === 'tori');
    if (momoEntry && toriEntry) {
      const cx = (momoEntry.curX + toriEntry.curX) * 0.5;
      const cy = momoEntry.curY - 295;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = '#FFE89A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + bp * 52, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.25;
        ctx.strokeStyle = i % 2 === 0 ? '#FFD970' : '#FFAAC8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (18 + bp * 20), cy + Math.sin(ang) * (18 + bp * 20));
        ctx.lineTo(cx + Math.cos(ang) * (34 + bp * 46), cy + Math.sin(ang) * (34 + bp * 46));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Real clasped-hands grip rendered RIGHT at the locked wrist joint while Tori drags Momo!
  if (hasDragPair) {
    const lead = liveChars.find((c) => c.ch.pose === 'drag-lead');
    const pull = liveChars.find((c) => c.ch.pose === 'drag-pull');
    if (lead && pull) {
      const syncWalkBob = -Math.abs(Math.sin(globalTimeSec * 10.6)) * 12;
      const gripX = (lead.curX + 90.3 * lead.ch.scale + (pull.curX - 126.7 * pull.ch.scale)) * 0.5;
      const gripY = lead.curY - 279.7 * lead.ch.scale + syncWalkBob;
      ctx.save();
      ctx.translate(gripX, gripY);
      // Warm grip clasp + curved wrapped fingers so the physical hold reads unmistakably
      ctx.fillStyle = '#F0C0A0';
      ctx.strokeStyle = '#33201d';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.5, 9.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#C99070';
      ctx.lineWidth = 2.1;
      for (const fx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.arc(fx, 1, 3.6, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
      // Subtle tug tension ticks right behind the grip
      const pulse = 0.55 + 0.45 * Math.sin(globalTimeSec * 16);
      ctx.strokeStyle = `rgba(255, 245, 190, ${pulse})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(-26, -18);
      ctx.moveTo(18, -12);
      ctx.lineTo(26, -18);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Crisp contact sparkle on shoulder-grab (c2-s3c) and elbow-tap (c4-s5a2)
  if ((shot.id === 'c2-s3c' || shot.id === 'c4-s5a2') && shotElapsed >= 0.12 && shotElapsed <= 1.25) {
    const bp = Math.min(1, (shotElapsed - 0.12) / 0.55);
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    if (momoEntry) {
      const tx = shot.id === 'c2-s3c' ? momoEntry.curX + 41 : momoEntry.curX + 43;
      const ty = shot.id === 'c2-s3c' ? momoEntry.curY - 331 : momoEntry.curY - 293;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = shot.id === 'c2-s3c' ? '#FFE899' : '#85C7FF';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(tx, ty, 10 + bp * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Foreground depth (desks, cafeteria table, doorframe) sits INSIDE the EXACT same camera transform!
  if (shot.foreground && shot.foreground !== 'none') {
    drawForeground(ctx, shot.foreground, globalTimeSec);
  }

  ctx.restore();

  // 3. Action prop showcases drawn cleanly in screen coordinates (never zoomed off-screen!)
  drawPropShowcase(ctx, shot.propShowcase, globalTimeSec, shotElapsed);

  // Soft edge-only cinematic foreground passing student silhouette in wide hallway shots
  if (
    !hasBlockingOverlay &&
    !shot.overlay &&
    focus === 'wide' &&
    !hasDragPair &&
    (shot.bg === 'hallway-perspective' || shot.bg === 'hallway-lockers')
  ) {
    const cycle = (globalTimeSec * 0.24) % 1;
    if (cycle < 0.28) {
      const px = -140 + (cycle / 0.28) * (CANVAS_W + 280);
      ctx.save();
      ctx.fillStyle = 'rgba(42, 24, 34, 0.22)';
      ctx.beginPath();
      ctx.ellipse(px, 680, 96, 155, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 10, 520, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Lightweight edge vignette
  drawVignette(ctx, shot.vignette ?? 'soft');

  // 5. Split screens & infographic cards
  drawOverlay(ctx, shot.overlay, shotElapsed, shotDuration, globalTimeSec);

  // 6. Vintage cinema letterbox wash for flashbacks
  if (shot.filmstrip) {
    drawFilmstripBorder(ctx);
  }

  // 7. Purposeful die-cut illustrated icons
  drawPopups(ctx, shot.popups, shotElapsed);

  // 7b. Side-anchored white-bordered Polaroid callout card (never blocks faces)
  if (shot.calloutCard) {
    drawCalloutCard(ctx, shot.calloutCard, shotElapsed, globalTimeSec);
  }

  // 8. Time Tag
  if (shot.timeTag) {
    drawTimeTag(ctx, shot.timeTag, shotElapsed);
  }

  // 9. Crisp comic speech bubble for in-scene character dialogue — GUARANTEED clear of ALL faces!
  let renderedBubble = false;
  if (showCaptions && sub?.isDialogue && !hasBlockingOverlay) {
    const allHeads = getAllHeadBoxes(
      shot,
      shotProgress,
      focusAnchorX,
      focusAnchorY,
      screenTargetY,
      camPanX,
      camPanY,
      zoom
    );
    const speakerBox = allHeads.find((h) => h.id === sub.speaker);
    if (speakerBox) {
      renderedBubble = drawSpeechBubble(ctx, sub, offsetSec, speakerBox, allHeads);
    }
  }
  return renderedBubble;
}

function drawWavePath(ctx: CanvasRenderingContext2D, baseY: number, phase: number, amp: number) {
  ctx.moveTo(0, CANVAS_H + 10);
  ctx.lineTo(0, baseY);
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const x = (CANVAS_W / steps) * i;
    const wy =
      baseY +
      Math.sin((x / CANVAS_W) * Math.PI * 3.2 + phase) * amp +
      Math.cos((x / CANVAS_W) * Math.PI * 6.0 - phase * 0.8) * (amp * 0.28);
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(CANVAS_W, CANVAS_H + 10);
  ctx.closePath();
}

export function renderVideoFrame(ctx: CanvasRenderingContext2D, opts: RenderFrameOpts) {
  const clipIdx = Math.max(0, Math.min(CLIPS.length - 1, opts.clipIndex));
  const clip = CLIPS[clipIdx];
  let shotIdx = 0;
  for (let i = clip.shots.length - 1; i >= 0; i--) {
    if (opts.offsetSec >= clip.shots[i].start) {
      shotIdx = i;
      break;
    }
  }
  const shot = clip.shots[shotIdx];
  const sub = findActiveSubtitle(clip, opts.offsetSec);
  const shotElapsed = Math.max(0, opts.offsetSec - shot.start);
  const shotDuration = Math.max(0.1, shot.end - shot.start);
  const shotProgress = Math.min(1, shotElapsed / shotDuration);

  // Determine outgoing shot for real scene-to-scene transitions
  const tr = shot.transition ?? 'cut';
  const trDur = getTransitionDuration(tr);
  let prevShot: Shot | null = null;
  let prevSub: SubtitleCue | null = null;
  if (tr !== 'cut' && trDur > 0 && shotElapsed < trDur) {
    if (shotIdx > 0) {
      prevShot = clip.shots[shotIdx - 1];
      prevSub = findActiveSubtitle(clip, Math.max(0, prevShot.end - 0.05));
    } else if (clipIdx > 0) {
      const prevClip = CLIPS[clipIdx - 1];
      prevShot = prevClip.shots[prevClip.shots.length - 1];
      prevSub = findActiveSubtitle(prevClip, Math.max(0, prevShot.end - 0.05));
    }
  }

  ctx.save();
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  let usedSpeechBubble = false;
  const prevCanvas = prevShot ? getPrevCanvas() : null;
  if (prevShot && prevCanvas) {
    const pCtx = prevCanvas.getContext('2d');
    if (pCtx) {
      const prevDur = Math.max(0.1, prevShot.end - prevShot.start);
      pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawShotContent(pCtx, prevShot, prevSub, prevDur, prevDur, 1, opts.globalTimeSec, 0, prevShot.end, false);
    }

    const t = Math.min(1, shotElapsed / trDur);
    const e = easeOutCubic(t);

    if (tr === 'wave-wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const baseY = CANVAS_H + 40 - (CANVAS_H + 100) * e;
      const amp = Math.sin(t * Math.PI) * 26 + 8;
      ctx.save();
      ctx.beginPath();
      drawWavePath(ctx, baseY, t * 7.5, amp);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const x = (CANVAS_W / steps) * i;
        const wy =
          baseY +
          Math.sin((x / CANVAS_W) * Math.PI * 3.2 + t * 7.5) * amp +
          Math.cos((x / CANVAS_W) * Math.PI * 6.0 - t * 6.0) * (amp * 0.28);
        if (i === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'iris') {
      ctx.drawImage(prevCanvas, 0, 0);
      const maxR = Math.hypot(CANVAS_W, CANVAS_H) * 0.56;
      const r = maxR * e;
      ctx.save();
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, CANVAS_H / 2, Math.max(1, r), 0, Math.PI * 2);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 9 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, CANVAS_H / 2, Math.max(1, r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'diag-wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const slant = 210;
      const edgeX = -slant + (CANVAS_W + slant * 2) * e;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(edgeX + slant, 0);
      ctx.lineTo(edgeX, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 252, 0.92)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(edgeX + slant, 0);
      ctx.lineTo(edgeX, CANVAS_H);
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const edgeX = CANVAS_W * e;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, edgeX, CANVAS_H);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(edgeX - 4, 0, 8, CANVAS_H);
    } else if (tr === 'push-left' || tr === 'slide') {
      ctx.save();
      ctx.translate(-CANVAS_W * e, 0);
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(CANVAS_W * (1 - e), 0);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
    } else if (tr === 'push-right') {
      ctx.save();
      ctx.translate(CANVAS_W * e, 0);
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(-CANVAS_W * (1 - e), 0);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
    } else if (tr === 'zoom') {
      ctx.save();
      const sPrev = 1 + e * 0.14;
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.scale(sPrev, sPrev);
      ctx.drawImage(prevCanvas, -CANVAS_W / 2, -CANVAS_H / 2);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = e;
      const sNext = 1.12 - e * 0.12;
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.scale(sNext, sNext);
      ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
    } else if (tr === 'flash') {
      if (t < 0.25) {
        ctx.drawImage(prevCanvas, 0, 0);
      } else {
        usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      }
      const flashA = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
      ctx.fillStyle = `rgba(255, 250, 240, ${Math.max(0, flashA) * 0.9})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else {
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.save();
      ctx.globalAlpha = e;
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions);
      ctx.restore();
    }
  } else {
    usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
    if (tr === 'flash' && trDur > 0 && shotElapsed < trDur) {
      const p = 1 - shotElapsed / trDur;
      ctx.fillStyle = `rgba(255, 250, 240, ${p * 0.85})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (tr !== 'cut' && trDur > 0 && shotElapsed < trDur && clipIdx === 0 && shotIdx === 0) {
      const p = 1 - shotElapsed / trDur;
      ctx.fillStyle = `rgba(255, 248, 242, ${p * 0.8})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  // 10. Dark charcoal karaoke narration pill (skipped only when a live character speech bubble already shows the line!)
  if (opts.showCaptions && sub && !usedSpeechBubble) {
    drawCleanCaption(ctx, sub, opts.offsetSec);
  }

  ctx.restore();
}

