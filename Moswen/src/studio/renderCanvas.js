// Motor de renderizado HTML5 Canvas HD (1080x1080 y 1080x1920) para Moswen Studio v0.1.
// Renderiza tipografía editorial, fotos con recorte proporcional (object-fit: cover),
// logos adaptables, gráficos vectoriales (medidor de crédito) y marca de agua condicional.

const FONT_FAMILY = '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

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

function drawCoverImage(ctx, img, x, y, w, h, radius = 0) {
  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }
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

function drawBrokerFooter(ctx, { x, y, w, h, brand, photoImg, logoImg, dark = true, accent }) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.05)' : '#121318';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(18, 19, 24, 0.15)';
  ctx.stroke();

  const pad = 26;
  const avatarSize = h - pad * 2;
  const avatarX = x + pad;
  const avatarY = y + pad;

  if (photoImg) {
    drawCoverImage(ctx, photoImg, avatarX, avatarY, avatarSize, avatarSize, avatarSize / 2);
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
    ctx.font = `700 ${Math.round(avatarSize * 0.36)}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(brand.name), avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 2);
  }

  const textX = avatarX + avatarSize + 24;
  const maxTextW = logoImg ? w - avatarSize - 230 : w - avatarSize - 76;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 28px ${FONT_FAMILY}`;
  ctx.fillText(String(brand.name || 'Tu Nombre').slice(0, 32), textX, y + 54, maxTextW);

  ctx.fillStyle = '#B7BAC6';
  ctx.font = `400 20px ${FONT_FAMILY}`;
  ctx.fillText(String(brand.role || 'Financial Broker').slice(0, 44), textX, y + 86, maxTextW);

  const contactLine = [brand.phone, brand.handle].filter(Boolean).join('   ·   ');
  ctx.fillStyle = accent;
  ctx.font = `600 21px ${FONT_FAMILY}`;
  ctx.fillText(contactLine.slice(0, 56), textX, y + 122, maxTextW);

  if (logoImg) {
    drawContainLogo(ctx, logoImg, x + w - 165, y + 26, 138, h - 52, 'right');
  }
  ctx.restore();
}

function drawTopBrandBar(ctx, { x, y, w, eyebrow, accent, logoImg, dark = true }) {
  ctx.save();
  // Accent bar + eyebrow
  ctx.fillStyle = accent;
  roundRectPath(ctx, x, y + 4, 34, 6, 3);
  ctx.fill();

  ctx.font = `600 21px ${FONT_FAMILY}`;
  ctx.fillStyle = accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(eyebrow || '').toUpperCase(), x + 48, y + 14, logoImg ? w - 220 : w - 50);

  if (logoImg) {
    drawContainLogo(ctx, logoImg, x + w - 160, y - 16, 160, 54, 'right');
  } else {
    // Subtle hairline on right
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(17,18,22,0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 36);
    ctx.lineTo(x + w, y + 36);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCtaPill(ctx, { x, y, text, accent, fullWidth = false, maxW = 700, height = 74 }) {
  ctx.save();
  ctx.font = `700 24px ${FONT_FAMILY}`;
  const textW = ctx.measureText(text).width;
  const pillW = fullWidth ? maxW : Math.min(maxW, Math.max(360, textW + 84));
  roundRectPath(ctx, x, y, pillW, height, 18);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.fillStyle = contrastText(accent);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + pillW / 2, y + height / 2 + 1, pillW - 36);
  ctx.restore();
  return y + height;
}

function drawWatermark(ctx, width, height, lang = 'es') {
  ctx.save();
  // Discreet diagonal pattern
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 7);
  ctx.font = `700 34px ${FONT_FAMILY}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.textAlign = 'center';
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, -220);
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, 20);
  ctx.fillText('MOSWEN.APP  ·  DEMO', 0, 260);
  ctx.restore();

  // Crisp bottom-right pill
  ctx.save();
  const label = lang === 'en' ? 'CREATED WITH MOSWEN STUDIO · DEMO' : 'CREADO CON MOSWEN STUDIO · DEMO';
  const pillW = 376;
  const pillH = 40;
  const px = width - pillW - 32;
  const py = height - pillH - 22;
  roundRectPath(ctx, px, py, pillW, pillH, 20);
  ctx.fillStyle = 'rgba(10, 10, 12, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 163, 50, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#F6A332';
  ctx.font = `600 16px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 1);
  ctx.restore();
}

function drawCreditGauge(ctx, cx, cy, radius, accent, lang = 'es') {
  ctx.save();
  const startAngle = Math.PI;
  const endAngle = Math.PI * 2;
  const trackW = 28;

  // Track background
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = trackW;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Colored active arc (up to ~84% = 740+)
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

  // Score number
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 84px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('740+', cx, cy - 18);

  ctx.fillStyle = accent;
  ctx.font = `600 21px ${FONT_FAMILY}`;
  ctx.fillText(lang === 'en' ? 'EXCELLENT CREDIT TARGET' : 'META DE CRÉDITO EXCELENTE', cx, cy + 22);

  // Min / Max labels with clean clearance inside box
  ctx.fillStyle = '#8F95A5';
  ctx.font = `500 20px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText('520', cx - radius - 10, cy + 44);
  ctx.textAlign = 'right';
  ctx.fillText('850', cx + radius + 10, cy + 44);
  ctx.restore();
}

export async function renderStudioCanvas(canvas, { template, format, lang, brand, overrides = {}, isPro = false }) {
  if (!canvas || !template || !format) return;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch (e) {}
  }

  const width = format.width;
  const height = format.height;
  const isStory = height > width;
  const accent = brand.accentColor || '#F6A332';

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const baseCopy = template.copy[lang] || template.copy.es;
  const copy = {
    eyebrow: overrides.eyebrow ?? baseCopy.eyebrow,
    headline: overrides.headline ?? baseCopy.headline,
    subtitle: overrides.subtitle ?? baseCopy.subtitle,
    cta: overrides.cta ?? baseCopy.cta,
    bullets: baseCopy.bullets || [],
  };

  const [photoImg, logoImg] = await Promise.all([
    loadImage(brand.photoDataUrl),
    loadImage(brand.logoDataUrl),
  ]);

  const padX = 76;
  const contentW = width - padX * 2;
  const footerH = 152;
  const footerY = height - footerH - (isStory ? 96 : 64);

  // =========================================================================
  // LAYOUT 1: EDITORIAL DARK (Tax Season)
  // =========================================================================
  if (template.layout === 'editorial-dark') {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0C0D10');
    bgGrad.addColorStop(1, '#15171E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.88, height * 0.14, 20, width * 0.88, height * 0.14, 520);
    glow.addColorStop(0, rgba(accent, 0.24));
    glow.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = rgba(accent, 0.28);
    ctx.lineWidth = 2;
    roundRectPath(ctx, 32, 32, width - 64, height - 64, 30);
    ctx.stroke();

    const topY = isStory ? 120 : 84;
    drawTopBrandBar(ctx, { x: padX, y: topY, w: contentW, eyebrow: copy.eyebrow, accent, logoImg, dark: true });

    let cursorY = isStory ? 290 : 196;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isStory ? 84 : 62}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW, isStory ? 4 : 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, isStory ? 98 : 72);

    cursorY += isStory ? 34 : 14;
    ctx.fillStyle = '#C2C6D1';
    ctx.font = `400 ${isStory ? 33 : 25}px ${FONT_FAMILY}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW - 30, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 48 : 36);

    cursorY += isStory ? 56 : 24;
    const listPad = isStory ? 32 : 24;
    const rowStep = isStory ? 66 : 48;
    const cardH = listPad * 2 + copy.bullets.length * rowStep - 10;
    roundRectPath(ctx, padX, cursorY, contentW, cardH, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    copy.bullets.forEach((b, i) => {
      const by = cursorY + listPad + 22 + i * rowStep;
      ctx.beginPath();
      ctx.arc(padX + 34, by - 7, 9, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = '#F3F4F6';
      ctx.font = `500 ${isStory ? 28 : 23}px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(b, padX + 60, by, contentW - 90);
    });

    cursorY += cardH + (isStory ? 56 : 28);
    drawCtaPill(ctx, { x: padX, y: Math.min(cursorY, footerY - 98), text: copy.cta, accent, maxW: contentW, height: 70 });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, dark: true, accent });
  }

  // =========================================================================
  // LAYOUT 2: SWISS LIGHT (Formación LLC) — guaranteed zero-overlap spacing
  // =========================================================================
  else if (template.layout === 'swiss-light') {
    ctx.fillStyle = '#F6F4EF';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 18);

    const topY = isStory ? 116 : 74;
    drawTopBrandBar(ctx, { x: padX, y: topY, w: contentW, eyebrow: copy.eyebrow, accent, logoImg, dark: false });

    let cursorY = isStory ? 275 : 172;
    ctx.fillStyle = '#111216';
    ctx.font = `700 ${isStory ? 82 : 56}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW, isStory ? 4 : 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, isStory ? 96 : 66);

    cursorY += isStory ? 32 : 12;
    ctx.fillStyle = '#4A4E5A';
    ctx.font = `400 ${isStory ? 32 : 24}px ${FONT_FAMILY}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW - 20, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 46 : 34);

    // Numbered Swiss step rows dynamically fit above CTA + footer
    cursorY += isStory ? 54 : 22;
    const stepGap = isStory ? 16 : 10;
    const ctaH = isStory ? 74 : 66;
    const ctaY = isStory ? Math.min(cursorY + copy.bullets.length * (104 + stepGap) + 46, footerY - 108) : footerY - ctaH - 26;
    const availableForSteps = isStory ? 380 : Math.max(150, ctaY - cursorY - 24);
    const stepH = isStory
      ? 104
      : Math.min(64, Math.floor((availableForSteps - stepGap * (copy.bullets.length - 1)) / Math.max(1, copy.bullets.length)));

    copy.bullets.forEach((b, i) => {
      const sy = cursorY + i * (stepH + stepGap);
      roundRectPath(ctx, padX, sy, contentW, stepH, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(17, 18, 22, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      roundRectPath(ctx, padX, sy, 10, stepH, 5);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.fillStyle = '#14161D';
      ctx.font = `600 ${isStory ? 27 : 22}px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(b, padX + 32, sy + stepH / 2 + 1, contentW - 56);
    });

    ctx.textBaseline = 'alphabetic';
    drawCtaPill(ctx, { x: padX, y: ctaY, text: copy.cta, accent, maxW: contentW, height: ctaH });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, dark: false, accent });
  }

  // =========================================================================
  // LAYOUT 3: CREDIT GAUGE (Reparación de Crédito)
  // =========================================================================
  else if (template.layout === 'credit-gauge') {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0B0F17');
    bgGrad.addColorStop(1, '#121826');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const topY = isStory ? 115 : 82;
    drawTopBrandBar(ctx, { x: padX, y: topY, w: contentW, eyebrow: copy.eyebrow, accent, logoImg, dark: true });

    // Credit score gauge visual block with clean bottom clearance for 520 / 850
    const gaugeBoxY = isStory ? 200 : 148;
    const gaugeBoxH = isStory ? 390 : 276;
    roundRectPath(ctx, padX, gaugeBoxY, contentW, gaugeBoxH, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.25);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawCreditGauge(ctx, width / 2, gaugeBoxY + gaugeBoxH - (isStory ? 112 : 80), isStory ? 186 : 146, accent, lang);

    let cursorY = gaugeBoxY + gaugeBoxH + (isStory ? 92 : 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isStory ? 74 : 54}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW, 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, isStory ? 88 : 64);

    cursorY += isStory ? 28 : 12;
    ctx.fillStyle = '#B8C0D0';
    ctx.font = `400 ${isStory ? 31 : 23}px ${FONT_FAMILY}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 44 : 34);

    if (isStory) {
      cursorY += 46;
      copy.bullets.forEach((b, i) => {
        ctx.fillStyle = accent;
        ctx.font = `700 26px ${FONT_FAMILY}`;
        ctx.fillText('✓', padX, cursorY + i * 54);
        ctx.fillStyle = '#ECEFF5';
        ctx.font = `500 26px ${FONT_FAMILY}`;
        ctx.fillText(b, padX + 40, cursorY + i * 54, contentW - 44);
      });
      cursorY += copy.bullets.length * 54 + 44;
    } else {
      cursorY += 24;
    }

    drawCtaPill(ctx, { x: padX, y: Math.min(cursorY, footerY - 94), text: copy.cta, accent, maxW: contentW, height: 68 });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, dark: true, accent });
  }

  // =========================================================================
  // LAYOUT 4: LUXURY FRAME (Seguros de Vida)
  // =========================================================================
  else if (template.layout === 'luxury-frame') {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0D1412');
    bgGrad.addColorStop(1, '#101215');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = rgba(accent, 0.35);
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 36, 36, width - 72, height - 72, 24);
    ctx.stroke();

    const topY = isStory ? 116 : 82;
    drawTopBrandBar(ctx, { x: padX, y: topY, w: contentW, eyebrow: copy.eyebrow, accent, logoImg, dark: true });

    ctx.fillStyle = rgba(accent, 0.14);
    ctx.font = `700 180px Georgia, serif`;
    ctx.fillText('“', padX - 12, isStory ? 350 : 254);

    let cursorY = isStory ? 340 : 216;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isStory ? 78 : 56}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW, isStory ? 4 : 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, isStory ? 92 : 66);

    cursorY += isStory ? 34 : 16;
    ctx.fillStyle = '#C7CEC9';
    ctx.font = `400 ${isStory ? 32 : 24}px ${FONT_FAMILY}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW - 20, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 46 : 35);

    cursorY += isStory ? 44 : 22;
    ctx.strokeStyle = rgba(accent, 0.45);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, cursorY);
    ctx.lineTo(padX + 180, cursorY);
    ctx.stroke();

    cursorY += isStory ? 54 : 38;
    const rowGap = isStory ? 60 : 44;
    copy.bullets.forEach((b, i) => {
      const by = cursorY + i * rowGap;
      ctx.fillStyle = accent;
      ctx.font = `700 ${isStory ? 26 : 22}px ${FONT_FAMILY}`;
      ctx.fillText('—', padX, by);
      ctx.fillStyle = '#EAEFEA';
      ctx.font = `500 ${isStory ? 27 : 22}px ${FONT_FAMILY}`;
      ctx.fillText(b, padX + 42, by, contentW - 44);
    });

    const afterList = cursorY + copy.bullets.length * rowGap + (isStory ? 56 : 20);
    drawCtaPill(ctx, { x: padX, y: Math.min(afterList, footerY - 94), text: copy.cta, accent, maxW: contentW, height: 68 });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, dark: true, accent });
  }

  // =========================================================================
  // LAYOUT 5: AUTHORITY COVER (Marca Personal / "Ya soy Broker")
  // =========================================================================
  else if (template.layout === 'authority-cover') {
    ctx.fillStyle = '#0B0B0E';
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.5, height * 0.28, 30, width * 0.5, height * 0.28, 560);
    glow.addColorStop(0, rgba(accent, 0.22));
    glow.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const topY = isStory ? 110 : 78;
    drawTopBrandBar(ctx, { x: padX, y: topY, w: contentW, eyebrow: copy.eyebrow, accent, logoImg, dark: true });

    const portraitSize = isStory ? 410 : 265;
    const portraitX = (width - portraitSize) / 2;
    const portraitY = isStory ? 205 : 148;

    if (photoImg) {
      drawCoverImage(ctx, photoImg, portraitX, portraitY, portraitSize, portraitSize, 36);
      roundRectPath(ctx, portraitX - 5, portraitY - 5, portraitSize + 10, portraitSize + 10, 40);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else {
      roundRectPath(ctx, portraitX, portraitY, portraitSize, portraitSize, 36);
      ctx.fillStyle = '#15161C';
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.65);
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = `700 ${Math.round(portraitSize * 0.34)}px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(brand.name), width / 2, portraitY + portraitSize / 2 - 12);

      ctx.fillStyle = '#8F93A0';
      ctx.font = `500 18px ${FONT_FAMILY}`;
      ctx.fillText(
        lang === 'en' ? 'UPLOAD PHOTO IN BRAND KIT' : 'SUBE TU FOTO EN BRAND KIT',
        width / 2,
        portraitY + portraitSize - 38
      );
    }

    ctx.textBaseline = 'alphabetic';
    let cursorY = portraitY + portraitSize + (isStory ? 84 : 58);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isStory ? 64 : 50}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(brand.name || 'Tu Nombre').slice(0, 28), width / 2, cursorY, contentW);

    cursorY += isStory ? 44 : 36;
    ctx.fillStyle = accent;
    ctx.font = `600 ${isStory ? 28 : 23}px ${FONT_FAMILY}`;
    ctx.fillText(String(brand.role || 'Licensed Financial Broker').slice(0, 48), width / 2, cursorY, contentW);

    cursorY += isStory ? 74 : 52;
    ctx.fillStyle = '#F3F4F6';
    ctx.font = `600 ${isStory ? 52 : 36}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW - 40, 3);
    cursorY = drawLines(ctx, hLines, width / 2, cursorY, isStory ? 64 : 46, 'center');

    cursorY += isStory ? 46 : 22;
    const pills = copy.bullets.slice(0, 4);
    const gap = 14;
    ctx.font = `600 21px ${FONT_FAMILY}`;
    const widths = pills.map((p) => Math.max(150, ctx.measureText(p).width + 46));
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (pills.length - 1);
    let px = (width - Math.min(totalW, contentW)) / 2;

    if (totalW <= contentW) {
      pills.forEach((p, idx) => {
        roundRectPath(ctx, px, cursorY, widths[idx], 48, 24);
        ctx.fillStyle = rgba(accent, 0.14);
        ctx.fill();
        ctx.strokeStyle = rgba(accent, 0.5);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p, px + widths[idx] / 2, cursorY + 25);
        px += widths[idx] + gap;
      });
    }

    ctx.textBaseline = 'alphabetic';
    const barY = height - (isStory ? 230 : 162);
    drawCtaPill(ctx, {
      x: padX,
      y: barY,
      text: `${copy.cta}   ·   ${brand.phone || '+1 (201) 555-0199'}`,
      accent,
      fullWidth: true,
      maxW: contentW,
      height: 76,
    });

    ctx.fillStyle = '#A6AAB6';
    ctx.font = `500 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(brand.handle || 'moswen.app', width / 2, barY + 114);
  }

  // =========================================================================
  // LAYOUT 6: CONVERSION META AD (Cita Gratuita)
  // =========================================================================
  else {
    ctx.fillStyle = '#0F1014';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.fillStyle = rgba(accent, 0.14);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, isStory ? 340 : 210);
    ctx.lineTo(0, isStory ? 440 : 280);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const topY = isStory ? 116 : 80;
    ctx.save();
    ctx.font = `700 21px ${FONT_FAMILY}`;
    const pillText = String(copy.eyebrow || '').toUpperCase();
    const pillW = Math.min(contentW, ctx.measureText(pillText).width + 54);
    roundRectPath(ctx, padX, topY - 12, pillW, 48, 24);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = contrastText(accent);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, padX + pillW / 2, topY + 13, pillW - 24);
    ctx.restore();

    if (logoImg) {
      drawContainLogo(ctx, logoImg, width - padX - 160, topY - 18, 160, 56, 'right');
    }

    let cursorY = isStory ? 285 : 196;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isStory ? 84 : 60}px ${FONT_FAMILY}`;
    const hLines = wrapText(ctx, copy.headline, contentW, isStory ? 4 : 3);
    cursorY = drawLines(ctx, hLines, padX, cursorY, isStory ? 98 : 70);

    cursorY += isStory ? 34 : 14;
    ctx.fillStyle = '#C9CDD8';
    ctx.font = `400 ${isStory ? 33 : 24}px ${FONT_FAMILY}`;
    const sLines = wrapText(ctx, copy.subtitle, contentW, isStory ? 3 : 2);
    cursorY = drawLines(ctx, sLines, padX, cursorY, isStory ? 48 : 35);

    cursorY += isStory ? 56 : 26;
    const rowStep = isStory ? 66 : 48;
    copy.bullets.forEach((b, i) => {
      const by = cursorY + i * rowStep;
      roundRectPath(ctx, padX, by - 25, 34, 34, 9);
      ctx.fillStyle = rgba(accent, 0.2);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = `700 22px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓', padX + 17, by - 1);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `500 ${isStory ? 28 : 23}px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(b, padX + 52, by, contentW - 56);
    });

    const ctaY = Math.min(cursorY + copy.bullets.length * rowStep + (isStory ? 56 : 22), footerY - 96);
    drawCtaPill(ctx, { x: padX, y: ctaY, text: copy.cta, accent, fullWidth: true, maxW: contentW, height: 74 });
    drawBrokerFooter(ctx, { x: padX, y: footerY, w: contentW, h: footerH, brand, photoImg, logoImg, dark: true, accent });
  }

  if (!isPro) {
    drawWatermark(ctx, width, height, lang);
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
