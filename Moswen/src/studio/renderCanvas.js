// Motor de renderizado HTML5 Canvas HD v0.2 para Moswen Studio.
// Soporta 4 formatos (1:1, 4:5, 9:16, 16:9 horizontal), 4 temas de fondo + foto de fondo con overlay,
// 3 tipografías curadas, escala de titular, encuadre de foto (zoom/posición) y toggles de visibilidad.

import { HEADLINE_SCALES, STUDIO_FONTS } from './templates';

function hexToRgb(hex) {
  const clean = String(hex || '#F6A332').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 246, g: 163, b: 50 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA, hexB, weightB = 0.25) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(a.r * (1 - w) + b.r * w);
  const g = Math.round(a.g * (1 - w) + b.g * w);
  const bl = Math.round(a.b * (1 - w) + b.b * w);
  return `rgb(${r}, ${g}, ${bl})`;
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function contrastText(hex) {
  return luminance(hex) > 0.56 ? '#0E0F12' : '#FFFFFF';
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let trimmed = rest;
        while (ctx.measureText(trimmed).width > maxWidth && trimmed.length > 3) {
          trimmed = `${trimmed.slice(0, -4)}...`;
        }
        lines.push(trimmed);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function drawLines(ctx, lines, x, y, lineHeight, align = 'left') {
  ctx.textAlign = align;
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return y + lines.length * lineHeight;
}

function drawCoverImage(ctx, img, x, y, w, h, radius = 0, zoom = 1, offsetYPercent = 0) {
  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  const safeZoom = Math.max(1, Math.min(1.8, Number(zoom) || 1));
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
  } else {
    drawH = w / imgRatio;
  }

  drawW *= safeZoom;
  drawH *= safeZoom;

  const offsetX = x - (drawW - w) / 2;
  const shiftPx = ((Number(offsetYPercent) || 0) / 100) * h * 0.6;
  const offsetY = y - (drawH - h) / 2 + shiftPx;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function drawContainLogo(ctx, img, x, y, maxW, maxH, align = 'left') {
  const ratio = Math.min(maxW / img.width, maxH / img.height);
  const w = img.width * ratio;
  const h = img.height * ratio;
  let drawX = x;
  if (align === 'right') drawX = x + (maxW - w);
  if (align === 'center') drawX = x + (maxW - w) / 2;
  const drawY = y + (maxH - h) / 2;
  ctx.drawImage(img, drawX, drawY, w, h);
}

function getInitials(name) {
  const parts = String(name || 'MB').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'MB';
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getPalette({ template, theme, accent, hasBgPhoto }) {
  const effective = hasBgPhoto ? 'photo' : theme === 'auto' ? template.defaultSurface || 'dark' : theme;
  const isLight = effective === 'light';

  if (isLight) {
    return {
      mode: 'light',
      isLight: true,
      bgA: '#F6F4EF',
      bgB: '#ECE9E1',
      heading: '#111216',
      subtitle: '#4A4E5A',
      bulletText: '#14161D',
      cardFill: '#FFFFFF',
      cardStroke: 'rgba(17, 18, 22, 0.1)',
      hairline: 'rgba(17, 18, 22, 0.14)',
      eyebrow: luminance(accent) > 0.62 ? '#111216' : accent,
    };
  }

  if (effective === 'brand') {
    return {
      mode: 'brand',
      isLight: false,
      bgA: mixHex('#0B0C10', accent, 0.28),
      bgB: mixHex('#08090C', accent, 0.12),
      heading: '#FFFFFF',
      subtitle: '#D5D8E2',
      bulletText: '#F5F6FA',
      cardFill: 'rgba(255, 255, 255, 0.06)',
      cardStroke: 'rgba(255, 255, 255, 0.14)',
      hairline: 'rgba(255, 255, 255, 0.16)',
      eyebrow: accent,
    };
  }

  // Dark / Photo default palettes tailored per template
  const darkPairs = {
    'editorial-dark': ['#0C0D10', '#15171E'],
    'credit-gauge': ['#0B0F17', '#121826'],
    'luxury-frame': ['#0D1412', '#101215'],
    'authority-cover': ['#0B0B0E', '#121318'],
    'conversion-ad': ['#0F1014', '#171922'],
    'swiss-light': ['#0C0D10', '#161820'],
  };
  const pair = darkPairs[template.layout] || ['#0C0D10', '#15171E'];

  return {
    mode: effective,
    isLight: false,
    bgA: pair[0],
    bgB: pair[1],
    heading: '#FFFFFF',
    subtitle: '#C5CAD6',
    bulletText: '#F2F4F8',
    cardFill: hasBgPhoto ? 'rgba(10, 12, 16, 0.56)' : 'rgba(255, 255, 255, 0.045)',
    cardStroke: hasBgPhoto ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.1)',
    hairline: 'rgba(255, 255, 255, 0.13)',
    eyebrow: accent,
  };
}

function drawSurfaceBackground(ctx, { width, height, palette, accent, bgPhotoImg, bgOverlay, layout }) {
  if (bgPhotoImg) {
    drawCoverImage(ctx, bgPhotoImg, 0, 0, width, height, 0, 1, 0);
    const alpha = Math.max(0.28, Math.min(0.88, Number(bgOverlay) || 0.68));
    const overlayGrad = ctx.createLinearGradient(0, 0, 0, height);
    overlayGrad.addColorStop(0, `rgba(9, 10, 14, ${Math.min(0.92, alpha + 0.08)})`);
    overlayGrad.addColorStop(0.55, `rgba(9, 10, 14, ${alpha})`);
    overlayGrad.addColorStop(1, `rgba(9, 10, 14, ${Math.min(0.94, alpha + 0.14)})`);
    ctx.fillStyle = overlayGrad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, palette.bgA);
    bgGrad.addColorStop(1, palette.bgB);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    if (!palette.isLight) {
      const glowX = layout === 'authority-cover' ? width * 0.5 : width * 0.86;
      const glowY = layout === 'authority-cover' ? height * 0.28 : height * 0.15;
      const glow = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, Math.max(width, height) * 0.45);
      glow.addColorStop(0, rgba(accent, palette.mode === 'brand' ? 0.28 : 0.2));
      glow.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Architectural styling cues per layout
  if (palette.isLight) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 16);
  } else if (layout === 'editorial-dark' || layout === 'luxury-frame') {
    ctx.strokeStyle = rgba(accent, 0.3);
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, 32, 32, width - 64, height - 64, 26);
    ctx.stroke();
  } else if (layout === 'conversion-ad' && !bgPhotoImg) {
    ctx.save();
    ctx.fillStyle = rgba(accent, 0.12);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height * 0.2);
    ctx.lineTo(0, height * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawTopBrandBar(ctx, { x, y, w, eyebrow, accent, logoImg, showLogo, palette, bodyFont, isAdPill = false }) {
  ctx.save();
  const displayLogo = showLogo && logoImg;

  if (isAdPill) {
    ctx.font = `700 20px ${bodyFont}`;
    const pillText = String(eyebrow || '').toUpperCase();
    const pillW = Math.min(displayLogo ? w - 180 : w, ctx.measureText(pillText).width + 52);
    roundRectPath(ctx, x, y - 12, pillW, 46, 23);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = contrastText(accent);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, x + pillW / 2, y + 12, pillW - 24);
  } else {
    ctx.fillStyle = accent;
    roundRectPath(ctx, x, y + 4, 34, 6, 3);
    ctx.fill();

    ctx.font = `600 20px ${bodyFont}`;
    ctx.fillStyle = palette.eyebrow;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(eyebrow || '').toUpperCase(), x + 48, y + 14, displayLogo ? w - 220 : w - 50);
  }

  if (displayLogo) {
    drawContainLogo(ctx, logoImg, x + w - 160, y - 16, 160, 54, 'right');
  } else if (!isAdPill) {
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 36);
    ctx.lineTo(x + w, y + 36);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCtaPill(ctx, { x, y, text, accent, bodyFont, fullWidth = false, maxW = 700, height = 70 }) {
  ctx.save();
  ctx.font = `700 23px ${bodyFont}`;
  const textW = ctx.measureText(text).width;
  const pillW = fullWidth ? maxW : Math.min(maxW, Math.max(350, textW + 84));
  roundRectPath(ctx, x, y, pillW, height, 16);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.fillStyle = contrastText(accent);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + pillW / 2, y + height / 2 + 1, pillW - 36);
  ctx.restore();
  return y + height;
}

function drawBrokerFooter(ctx, { x, y, w, h, brand, photoImg, logoImg, palette, accent, bodyFont }) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 22);
  ctx.fillStyle = palette.isLight ? '#121318' : palette.mode === 'photo' ? 'rgba(10, 11, 15, 0.78)' : 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = palette.isLight ? 'rgba(18, 19, 24, 0.2)' : 'rgba(255, 255, 255, 0.14)';
  ctx.stroke();

  const pad = 24;
  const showAvatar = brand.showPhoto !== false;
  const avatarSize = showAvatar ? h - pad * 2 : 0;
  const avatarX = x + pad;
  const avatarY = y + pad;

  if (showAvatar) {
    if (photoImg) {
      drawCoverImage(ctx, photoImg, avatarX, avatarY, avatarSize, avatarSize, avatarSize / 2, brand.photoZoom, brand.photoOffsetY);
      ctx.beginPath();
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 2, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(accent, 0.18);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = `700 ${Math.round(avatarSize * 0.36)}px ${bodyFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(brand.name), avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 2);
    }
  }

  const displayLogo = brand.showLogo !== false && logoImg;
  const textX = showAvatar ? avatarX + avatarSize + 24 : x + 32;
  const maxTextW = w - (textX - x) - (displayLogo ? 165 : 28);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 27px ${bodyFont}`;
  ctx.fillText(String(brand.name || 'Tu Nombre').slice(0, 32), textX, y + 52, maxTextW);

  ctx.fillStyle = '#B7BAC6';
  ctx.font = `400 19px ${bodyFont}`;
  ctx.fillText(String(brand.role || 'Financial Broker').slice(0, 46), textX, y + 84, maxTextW);

  const contactParts = [];
  if (brand.showPhone !== false && brand.phone) contactParts.push(brand.phone);
  if (brand.handle) contactParts.push(brand.handle);
  const contactLine = contactParts.join('   ·   ');
  if (contactLine) {
    ctx.fillStyle = accent;
    ctx.font = `600 20px ${bodyFont}`;
    ctx.fillText(contactLine.slice(0, 56), textX, y + 118, maxTextW);
  }

  if (displayLogo) {
    drawContainLogo(ctx, logoImg, x + w - 156, y + 24, 130, h - 48, 'right');
  }
  ctx.restore();
}

function drawCreditGauge(ctx, cx, cy, radius, accent, palette, bodyFont, lang = 'es') {
  ctx.save();
  const startAngle = Math.PI;
  const endAngle = Math.PI * 2;
  const trackW = 26;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.strokeStyle = palette.isLight ? 'rgba(17,18,22,0.1)' : 'rgba(255,255,255,0.1)';
  ctx.lineWidth = trackW;
  ctx.lineCap = 'round';
  ctx.stroke();

  const grad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  grad.addColorStop(0, '#EF4444');
  grad.addColorStop(0.45, '#F59E0B');
  grad.addColorStop(1, accent);

  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, Math.PI + Math.PI * 0.84);
  ctx.strokeStyle = grad;
  ctx.lineWidth = trackW;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = palette.heading;
  ctx.font = `700 ${Math.round(radius * 0.48)}px ${bodyFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('740+', cx, cy - 16);

  ctx.fillStyle = palette.eyebrow;
  ctx.font = `600 19px ${bodyFont}`;
  ctx.fillText(lang === 'en' ? 'EXCELLENT CREDIT TARGET' : 'META DE CRÉDITO EXCELENTE', cx, cy + 20);

  ctx.fillStyle = palette.subtitle;
  ctx.font = `500 19px ${bodyFont}`;
  ctx.textAlign = 'left';
  ctx.fillText('520', cx - radius - 8, cy + 44);
  ctx.textAlign = 'right';
  ctx.fillText('850', cx + radius + 8, cy + 44);
  ctx.restore();
}

function drawBulletsBlock(ctx, { x, y, w, bullets, layout, palette, accent, bodyFont, isStory, compact = false }) {
  const cleanBullets = bullets.filter((b) => String(b || '').trim().length > 0);
  if (!cleanBullets.length) return y;

  if (layout === 'swiss-light' || palette.isLight) {
    const gap = isStory ? 16 : compact ? 10 : 12;
    const stepH = isStory ? 96 : compact ? 58 : 66;
    cleanBullets.forEach((b, i) => {
      const sy = y + i * (stepH + gap);
      roundRectPath(ctx, x, sy, w, stepH, 14);
      ctx.fillStyle = palette.cardFill;
      ctx.fill();
      ctx.strokeStyle = palette.cardStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      roundRectPath(ctx, x, sy, 10, stepH, 5);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.fillStyle = palette.bulletText;
      ctx.font = `600 ${isStory ? 26 : compact ? 21 : 23}px ${bodyFont}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(b, x + 32, sy + stepH / 2 + 1, w - 54);
    });
    ctx.textBaseline = 'alphabetic';
    return y + cleanBullets.length * (stepH + gap) - gap;
  }

  if (layout === 'luxury-frame') {
    ctx.strokeStyle = rgba(accent, 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 170, y);
    ctx.stroke();

    const startY = y + (isStory ? 54 : 38);
    const step = isStory ? 66 : compact ? 44 : 50;
    cleanBullets.forEach((b, i) => {
      const by = startY + i * step;
      ctx.fillStyle = accent;
      ctx.font = `700 ${isStory ? 26 : 22}px ${bodyFont}`;
      ctx.textAlign = 'left';
      ctx.fillText('—', x, by);
      ctx.fillStyle = palette.bulletText;
      ctx.font = `500 ${isStory ? 28 : compact ? 22 : 24}px ${bodyFont}`;
      ctx.fillText(b, x + 40, by, w - 44);
    });
    return startY + (cleanBullets.length - 1) * step + 18;
  }

  if (layout === 'conversion-ad') {
    const step = isStory ? 72 : compact ? 48 : 54;
    cleanBullets.forEach((b, i) => {
      const by = y + 26 + i * step;
      roundRectPath(ctx, x, by - 25, 34, 34, 9);
      ctx.fillStyle = rgba(accent, 0.22);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = `700 22px ${bodyFont}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', x + 17, by - 1);

      ctx.fillStyle = palette.bulletText;
      ctx.font = `500 ${isStory ? 28 : compact ? 22 : 24}px ${bodyFont}`;
      ctx.textAlign = 'left';
      ctx.fillText(b, x + 52, by, w - 56);
    });
    return y + 26 + (cleanBullets.length - 1) * step + 18;
  }

  // Editorial dark / default card
  const listPad = isStory ? 34 : compact ? 22 : 26;
  const rowStep = isStory ? 68 : compact ? 46 : 52;
  const cardH = listPad * 2 + cleanBullets.length * rowStep - 10;
  roundRectPath(ctx, x, y, w, cardH, 20);
  ctx.fillStyle = palette.cardFill;
  ctx.fill();
  ctx.strokeStyle = palette.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  cleanBullets.forEach((b, i) => {
    const by = y + listPad + 22 + i * rowStep;
    ctx.beginPath();
    ctx.arc(x + 34, by - 7, 9, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = palette.bulletText;
    ctx.font = `500 ${isStory ? 28 : compact ? 22 : 24}px ${bodyFont}`;
    ctx.textAlign = 'left';
    ctx.fillText(b, x + 60, by, w - 88);
  });
  return y + cardH;
}

function drawWatermark(ctx, width, height, lang = 'es', bodyFont) {
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 7);
  ctx.font = `700 34px ${bodyFont}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.textAlign = 'center';
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, -220);
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, 20);
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, 260);
  ctx.restore();

  ctx.save();
  const label = lang === 'en' ? 'CREATED WITH MOSWEN STUDIO · DEMO' : 'CREADO CON MOSWEN STUDIO · DEMO';
  const pillW = 376;
  const pillH = 38;
  const px = width - pillW - 30;
  const py = height - pillH - 18;
  roundRectPath(ctx, px, py, pillW, pillH, 19);
  ctx.fillStyle = 'rgba(10, 10, 12, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 163, 50, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#F6A332';
  ctx.font = `600 15px ${bodyFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 1);
  ctx.restore();
}

export async function renderStudioCanvas(
  canvas,
  { template, format, lang, brand, style = {}, overrides = {}, isPro = false }
) {
  if (!canvas || !template || !format) return;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch (e) {}
  }

  const width = format.width;
  const height = format.height;
  const isLandscape = width > height;
  const isStory = format.id === 'story';
  const isPortrait = format.id === 'portrait';
  const accent = brand.accentColor || '#F6A332';

  const fontCfg = STUDIO_FONTS.find((f) => f.id === style.fontPreset) || STUDIO_FONTS[0];
  const scaleCfg = HEADLINE_SCALES.find((s) => s.id === style.headlineScale) || HEADLINE_SCALES[1];
  const headingFont = fontCfg.heading;
  const bodyFont = fontCfg.body;
  const hWeight = fontCfg.headingWeight || '700';

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const baseCopy = template.copy[lang] || template.copy.es;
  const bullets = Array.isArray(overrides.bullets) ? overrides.bullets : baseCopy.bullets || [];
  const copy = {
    eyebrow: overrides.eyebrow ?? baseCopy.eyebrow,
    headline: overrides.headline ?? baseCopy.headline,
    subtitle: overrides.subtitle ?? baseCopy.subtitle,
    cta: overrides.cta ?? baseCopy.cta,
    bullets,
  };

  const [photoImg, logoImg, bgPhotoImg] = await Promise.all([
    loadImage(brand.photoDataUrl),
    loadImage(brand.logoDataUrl),
    loadImage(style.bgPhotoDataUrl),
  ]);

  const palette = getPalette({
    template,
    theme: style.theme || 'auto',
    accent,
    hasBgPhoto: Boolean(bgPhotoImg),
  });

  drawSurfaceBackground(ctx, {
    width,
    height,
    palette,
    accent,
    bgPhotoImg,
    bgOverlay: style.bgOverlay ?? 0.68,
    layout: template.layout,
  });

  const showBullets = style.showBullets !== false;

  // =========================================================================
  // WIDESCREEN 16:9 (1920 x 1080) — 2-Column Executive Banner Layout
  // =========================================================================
  if (isLandscape) {
    const padX = 96;
    const leftW = 940;
    const rightX = 1100;
    const rightW = width - rightX - padX;

    drawTopBrandBar(ctx, {
      x: padX,
      y: 86,
      w: width - padX * 2,
      eyebrow: copy.eyebrow,
      accent,
      logoImg,
      showLogo: brand.showLogo !== false,
      palette,
      bodyFont,
      isAdPill: template.layout === 'conversion-ad',
    });

    // Left column: Headline + Subtitle + CTA
    const hSize = Math.round(70 * scaleCfg.factor);
    let leftY = 250;
    ctx.fillStyle = palette.heading;
    ctx.font = `${hWeight} ${hSize}px ${headingFont}`;
    const hLines = wrapText(ctx, copy.headline, leftW, 3);
    leftY = drawLines(ctx, hLines, padX, leftY, Math.round(hSize * 1.16));

    leftY += 24;
    ctx.fillStyle = palette.subtitle;
    ctx.font = `400 28px ${bodyFont}`;
    const sLines = wrapText(ctx, copy.subtitle, leftW - 30, 3);
    leftY = drawLines(ctx, sLines, padX, leftY, 42);

    const ctaY = Math.min(Math.max(leftY + 48, 660), height - 180);
    drawCtaPill(ctx, {
      x: padX,
      y: ctaY,
      text: copy.cta,
      accent,
      bodyFont,
      maxW: leftW - 40,
      height: 78,
    });

    // Right column: Visual focal block (Credit Gauge / Portrait / Bullets) + Broker Footer
    const footerH = 150;
    const footerY = height - footerH - 80;

    if (template.layout === 'credit-gauge') {
      const boxY = 195;
      const boxH = 340;
      roundRectPath(ctx, rightX, boxY, rightW, boxH, 24);
      ctx.fillStyle = palette.cardFill;
      ctx.fill();
      ctx.strokeStyle = palette.cardStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      drawCreditGauge(ctx, rightX + rightW / 2, boxY + boxH - 108, 154, accent, palette, bodyFont, lang);

      if (showBullets) {
        drawBulletsBlock(ctx, {
          x: rightX,
          y: boxY + boxH + 28,
          w: rightW,
          bullets: copy.bullets,
          layout: 'editorial-dark',
          palette,
          accent,
          bodyFont,
          isStory: false,
          compact: true,
        });
      }
    } else if (template.layout === 'authority-cover') {
      const boxY = 195;
      const boxH = footerY - boxY - 28;
      roundRectPath(ctx, rightX, boxY, rightW, boxH, 26);
      ctx.fillStyle = palette.cardFill;
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.35);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const pSize = 270;
      const px = rightX + (rightW - pSize) / 2;
      const py = boxY + 46;
      if (brand.showPhoto !== false && photoImg) {
        drawCoverImage(ctx, photoImg, px, py, pSize, pSize, 30, brand.photoZoom, brand.photoOffsetY);
        roundRectPath(ctx, px - 4, py - 4, pSize + 8, pSize + 8, 34);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      } else {
        roundRectPath(ctx, px, py, pSize, pSize, 30);
        ctx.fillStyle = rgba(accent, 0.14);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = `700 92px ${bodyFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(getInitials(brand.name), px + pSize / 2, py + pSize / 2 + 4);
      }
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = palette.heading;
      ctx.font = `700 32px ${bodyFont}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(brand.name || '').slice(0, 28), rightX + rightW / 2, py + pSize + 56, rightW - 40);
      ctx.fillStyle = palette.eyebrow;
      ctx.font = `500 22px ${bodyFont}`;
      ctx.fillText(String(brand.role || '').slice(0, 44), rightX + rightW / 2, py + pSize + 92, rightW - 40);
      ctx.textAlign = 'left';
    } else if (showBullets) {
      drawBulletsBlock(ctx, {
        x: rightX,
        y: 230,
        w: rightW,
        bullets: copy.bullets,
        layout: template.layout,
        palette,
        accent,
        bodyFont,
        isStory: false,
        compact: false,
      });
    }

    drawBrokerFooter(ctx, {
      x: rightX,
      y: footerY,
      w: rightW,
      h: footerH,
      brand,
      photoImg,
      logoImg,
      palette,
      accent,
      bodyFont,
    });

    if (!isPro) drawWatermark(ctx, width, height, lang, bodyFont);
    return;
  }

  // =========================================================================
  // VERTICAL / SQUARE FORMATS (1:1 · 4:5 · 9:16)
  // =========================================================================
  const padX = 76;
  const contentW = width - padX * 2;
  const footerH = 152;
  const footerY = height - footerH - (isStory ? 110 : isPortrait ? 76 : 60);
  const topY = isStory ? 150 : isPortrait ? 92 : 76;

  drawTopBrandBar(ctx, {
    x: padX,
    y: topY,
    w: contentW,
    eyebrow: copy.eyebrow,
    accent,
    logoImg,
    showLogo: brand.showLogo !== false,
    palette,
    bodyFont,
    isAdPill: template.layout === 'conversion-ad',
  });

  // -------------------------------------------------------------------------
  // SPECIAL VERTICAL LAYOUT: AUTHORITY COVER
  // -------------------------------------------------------------------------
  if (template.layout === 'authority-cover') {
    const portraitSize = isStory ? 440 : isPortrait ? 330 : 255;
    const portraitX = (width - portraitSize) / 2;
    const portraitY = isStory ? 250 : isPortrait ? 176 : 144;

    if (brand.showPhoto !== false && photoImg) {
      drawCoverImage(ctx, photoImg, portraitX, portraitY, portraitSize, portraitSize, 36, brand.photoZoom, brand.photoOffsetY);
      roundRectPath(ctx, portraitX - 5, portraitY - 5, portraitSize + 10, portraitSize + 10, 40);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else {
      roundRectPath(ctx, portraitX, portraitY, portraitSize, portraitSize, 36);
      ctx.fillStyle = palette.cardFill;
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.65);
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = `700 ${Math.round(portraitSize * 0.34)}px ${bodyFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(brand.name), width / 2, portraitY + portraitSize / 2 - (brand.showPhoto !== false ? 12 : 0));

      if (brand.showPhoto !== false) {
        ctx.fillStyle = palette.subtitle;
        ctx.font = `500 18px ${bodyFont}`;
        ctx.fillText(
          lang === 'en' ? 'UPLOAD PHOTO IN BRAND KIT' : 'SUBE TU FOTO EN BRAND KIT',
          width / 2,
          portraitY + portraitSize - 36
        );
      }
    }

    ctx.textBaseline = 'alphabetic';
    let cursorY = portraitY + portraitSize + (isStory ? 92 : isPortrait ? 72 : 54);

    ctx.fillStyle = palette.heading;
    ctx.font = `700 ${isStory ? 66 : isPortrait ? 56 : 48}px ${bodyFont}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(brand.name || 'Tu Nombre').slice(0, 28), width / 2, cursorY, contentW);

    cursorY += isStory ? 46 : 38;
    ctx.fillStyle = palette.eyebrow;
    ctx.font = `600 ${isStory ? 28 : 23}px ${bodyFont}`;
    ctx.fillText(String(brand.role || 'Licensed Financial Broker').slice(0, 48), width / 2, cursorY, contentW);

    cursorY += isStory ? 84 : isPortrait ? 64 : 48;
    const hSize = Math.round((isStory ? 54 : isPortrait ? 44 : 36) * scaleCfg.factor);
    ctx.fillStyle = palette.heading;
    ctx.font = `${hWeight} ${hSize}px ${headingFont}`;
    const hLines = wrapText(ctx, copy.headline, contentW - 40, 3);
    cursorY = drawLines(ctx, hLines, width / 2, cursorY, Math.round(hSize * 1.24), 'center');

    if (showBullets) {
      cursorY += isStory ? 56 : isPortrait ? 38 : 22;
      const pills = copy.bullets.filter((p) => String(p || '').trim()).slice(0, 4);
      const gap = 14;
      ctx.font = `600 21px ${bodyFont}`;
      const widths = pills.map((p) => Math.max(150, ctx.measureText(p).width + 44));
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, pills.length - 1);
      let px = (width - Math.min(totalW, contentW)) / 2;
      if (totalW <= contentW) {
        pills.forEach((p, idx) => {
          roundRectPath(ctx, px, cursorY, widths[idx], 48, 24);
          ctx.fillStyle = rgba(accent, palette.isLight ? 0.16 : 0.14);
          ctx.fill();
          ctx.strokeStyle = rgba(accent, 0.5);
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = palette.heading;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p, px + widths[idx] / 2, cursorY + 25);
          px += widths[idx] + gap;
        });
      }
    }

    ctx.textBaseline = 'alphabetic';
    const barY = height - (isStory ? 245 : isPortrait ? 195 : 158);
    const ctaText =
      brand.showPhone !== false && brand.phone
        ? `${copy.cta}   ·   ${brand.phone}`
        : copy.cta;
    drawCtaPill(ctx, {
      x: padX,
      y: barY,
      text: ctaText,
      accent,
      bodyFont,
      fullWidth: true,
      maxW: contentW,
      height: 76,
    });

    ctx.fillStyle = palette.subtitle;
    ctx.font = `500 22px ${bodyFont}`;
    ctx.textAlign = 'center';
    ctx.fillText(brand.handle || 'moswen.app', width / 2, barY + 114);

    if (!isPro) drawWatermark(ctx, width, height, lang, bodyFont);
    return;
  }

  // -------------------------------------------------------------------------
  // SPECIAL VERTICAL LAYOUT: CREDIT GAUGE
  // -------------------------------------------------------------------------
  if (template.layout === 'credit-gauge') {
    const gaugeBoxY = isStory ? 240 : isPortrait ? 168 : 144;
    const gaugeBoxH = isStory ? 410 : isPortrait ? 320 : 270;
    roundRectPath(ctx, padX, gaugeBoxY, contentW, gaugeBoxH, 26);
    ctx.fillStyle = palette.cardFill;
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.28);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawCreditGauge(
      ctx,
      width / 2,
      gaugeBoxY + gaugeBoxH - (isStory ? 116 : isPortrait ? 92 : 76),
      isStory ? 194 : isPortrait ? 164 : 144,
      accent,
      palette,
      bodyFont,
      lang
    );

    let cursorY = gaugeBoxY + gaugeBoxH + (isStory ? 100 : isPortrait ? 76 : 60);
    const hSize = Math.round((isStory ? 74 : isPortrait ? 60 : 52) * scaleCfg.factor);
    ctx.fillStyle = palette.heading;
    ctx.font = `${hWeight} ${hSize}px ${headingFont}`;
    const hLines = wrapText(ctx, copy.headline, contentW, 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, Math.round(hSize * 1.18));

    cursorY += isStory ? 32 : 16;
    ctx.fillStyle = palette.subtitle;
    ctx.font = `400 ${isStory ? 31 : isPortrait ? 26 : 23}px ${bodyFont}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 44 : 36);

    if (showBullets && (isStory || isPortrait)) {
      cursorY += isStory ? 54 : 34;
      cursorY = drawBulletsBlock(ctx, {
        x: padX,
        y: cursorY,
        w: contentW,
        bullets: copy.bullets,
        layout: 'conversion-ad',
        palette,
        accent,
        bodyFont,
        isStory,
        compact: isPortrait,
      });
    }

    const ctaH = isStory ? 76 : 68;
    const ctaY = isStory ? footerY - ctaH - 54 : Math.min(cursorY + 34, footerY - ctaH - 26);
    drawCtaPill(ctx, { x: padX, y: ctaY, text: copy.cta, accent, bodyFont, maxW: contentW, height: ctaH });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, palette, accent, bodyFont });

    if (!isPro) drawWatermark(ctx, width, height, lang, bodyFont);
    return;
  }

  // -------------------------------------------------------------------------
  // STANDARD EDITORIAL / SWISS / LUXURY / AD VERTICAL LAYOUTS
  // Dynamically balanced across 1:1, 4:5, and 9:16 (no empty void in Story!)
  // -------------------------------------------------------------------------
  if (template.layout === 'luxury-frame') {
    ctx.fillStyle = rgba(accent, 0.14);
    ctx.font = `700 180px Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText('“', padX - 12, isStory ? 390 : isPortrait ? 290 : 244);
  }

  let cursorY = isStory ? 360 : isPortrait ? 236 : 178;
  const baseH = isStory ? 82 : isPortrait ? 66 : 56;
  const hSize = Math.round(baseH * scaleCfg.factor);
  ctx.fillStyle = palette.heading;
  ctx.font = `${hWeight} ${hSize}px ${headingFont}`;
  const hLines = wrapText(ctx, copy.headline, contentW, isStory ? 4 : 3);
  cursorY = drawLines(ctx, hLines, padX, cursorY, Math.round(hSize * 1.18));

  cursorY += isStory ? 38 : isPortrait ? 22 : 14;
  ctx.fillStyle = palette.subtitle;
  ctx.font = `400 ${isStory ? 33 : isPortrait ? 27 : 24}px ${bodyFont}`;
  const sLines = wrapText(ctx, copy.subtitle, contentW - 20, isStory ? 3 : 2);
  cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 48 : isPortrait ? 39 : 34);

  const ctaH = isStory ? 78 : 68;
  const ctaY = isStory
    ? footerY - ctaH - 64
    : isPortrait
      ? footerY - ctaH - 42
      : footerY - ctaH - 26;

  if (showBullets) {
    // Center the bullet block vertically in the available space between subtitle and CTA for Story/4:5!
    const compact = !isStory && !isPortrait;
    const bulletStartY = isStory
      ? Math.max(cursorY + 64, Math.min(cursorY + 120, ctaY - 380))
      : cursorY + (isPortrait ? 42 : 22);

    drawBulletsBlock(ctx, {
      x: padX,
      y: bulletStartY,
      w: contentW,
      bullets: copy.bullets,
      layout: template.layout,
      palette,
      accent,
      bodyFont,
      isStory,
      compact,
    });
  }

  drawCtaPill(ctx, {
    x: padX,
    y: ctaY,
    text: copy.cta,
    accent,
    bodyFont,
    fullWidth: template.layout === 'conversion-ad',
    maxW: contentW,
    height: ctaH,
  });

  drawBrokerFooter(ctx, {
    x: padX,
    y: footerY,
    w: contentW,
    h: footerH,
    brand,
    photoImg,
    logoImg,
    palette,
    accent,
    bodyFont,
  });

  if (!isPro) {
    drawWatermark(ctx, width, height, lang, bodyFont);
  }
}

export function triggerPngDownload(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 1.0);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
