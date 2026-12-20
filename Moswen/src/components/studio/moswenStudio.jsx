'use client'
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  RiDownload2Line,
  RiStackLine,
  RiUpload2Line,
  RiDeleteBin6Line,
  RiLockUnlockLine,
  RiLock2Line,
  RiRefreshLine,
  RiArrowRightUpLine,
  RiCloseLine,
  RiCheckLine,
  RiFileCopyLine,
  RiWhatsappLine,
} from '@remixicon/react'
import {
  BRAND_COLOR_PRESETS,
  DEFAULT_BRAND_KIT,
  DEFAULT_STYLE_OPTIONS,
  FOUNDER_ACCESS_CODES,
  HEADLINE_SCALES,
  STUDIO_FONTS,
  STUDIO_FORMATS,
  STUDIO_TEMPLATES,
  STUDIO_THEMES,
  formatCaption,
} from '@/studio/templates'
import { renderStudioCanvas, triggerPngDownload } from '@/studio/renderCanvas'
import { brokersData } from '@/utlits/fackData/siteData'

const STORAGE_BRAND_KEY = 'moswen_studio_brand_v2'
const STORAGE_STYLE_KEY = 'moswen_studio_style_v2'
const STORAGE_PRO_KEY = 'moswen_studio_pro_v1'

function resizeUploadedImage(file, maxSide = 1000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.round(img.width * ratio)
        const h = Math.round(img.height * ratio)
        const off = document.createElement('canvas')
        off.width = w
        off.height = h
        const ctx = off.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        const isPng = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/svg+xml'
        resolve(off.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.9))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

const MoswenStudio = () => {
  const canvasRef = useRef(null)
  const [brand, setBrand] = useState(DEFAULT_BRAND_KIT)
  const [styleOpts, setStyleOpts] = useState(DEFAULT_STYLE_OPTIONS)
  const [activeId, setActiveId] = useState(STUDIO_TEMPLATES[0].id)
  const [formatId, setFormatId] = useState('portrait')
  const [lang, setLang] = useState('es')
  const [panelTab, setPanelTab] = useState('brand')
  const [overridesMap, setOverridesMap] = useState({})
  const [isPro, setIsPro] = useState(false)
  const [showUnlock, setShowUnlock] = useState(false)
  const [accessCode, setAccessCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [exportingPack, setExportingPack] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [copiedCaption, setCopiedCaption] = useState(false)

  const activeTemplate = STUDIO_TEMPLATES.find((t) => t.id === activeId) || STUDIO_TEMPLATES[0]
  const activeFormat = STUDIO_FORMATS[formatId] || STUDIO_FORMATS.portrait
  const overrideKey = `${activeTemplate.id}:${lang}`
  const activeOverrides = overridesMap[overrideKey] || {}
  const baseCopy = activeTemplate.copy[lang] || activeTemplate.copy.es
  const currentBullets = Array.isArray(activeOverrides.bullets) ? activeOverrides.bullets : baseCopy.bullets || []
  const proClubUrl = brokersData.plans[0]?.checkoutUrl || '/brokers'
  const readyCaption = formatCaption(activeTemplate, lang, brand)

  // Hydrate saved Brand Kit, Style & Pro status from localStorage
  useEffect(() => {
    try {
      const savedBrand = JSON.parse(localStorage.getItem(STORAGE_BRAND_KEY) || 'null')
      if (savedBrand && typeof savedBrand === 'object') {
        setBrand((prev) => ({ ...prev, ...savedBrand }))
      }
      const savedStyle = JSON.parse(localStorage.getItem(STORAGE_STYLE_KEY) || 'null')
      if (savedStyle && typeof savedStyle === 'object') {
        setStyleOpts((prev) => ({ ...prev, ...savedStyle }))
      }
      if (localStorage.getItem(STORAGE_PRO_KEY) === 'true') {
        setIsPro(true)
      }
    } catch (e) {}
  }, [])

  // Persist Brand Kit
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BRAND_KEY, JSON.stringify(brand))
    } catch (e) {
      try {
        localStorage.setItem(
          STORAGE_BRAND_KEY,
          JSON.stringify({ ...brand, photoDataUrl: '', logoDataUrl: '' })
        )
      } catch (err) {}
    }
  }, [brand])

  // Persist Style options
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STYLE_KEY, JSON.stringify(styleOpts))
    } catch (e) {
      try {
        localStorage.setItem(STORAGE_STYLE_KEY, JSON.stringify({ ...styleOpts, bgPhotoDataUrl: '' }))
      } catch (err) {}
    }
  }, [styleOpts])

  // Re-render live Canvas whenever any parameter changes
  useEffect(() => {
    let cancelled = false
    const draw = async () => {
      if (!canvasRef.current || cancelled) return
      await renderStudioCanvas(canvasRef.current, {
        template: activeTemplate,
        format: activeFormat,
        lang,
        brand,
        style: styleOpts,
        overrides: activeOverrides,
        isPro,
      })
    }
    draw()
    return () => {
      cancelled = true
    }
  }, [activeTemplate, activeFormat, lang, brand, styleOpts, activeOverrides, isPro])

  const updateBrand = (key, value) => setBrand((prev) => ({ ...prev, [key]: value }))
  const updateStyle = (key, value) => setStyleOpts((prev) => ({ ...prev, [key]: value }))

  const updateOverride = (field, value) => {
    setOverridesMap((prev) => ({
      ...prev,
      [overrideKey]: {
        ...(prev[overrideKey] || {}),
        [field]: value,
      },
    }))
  }

  const updateBullet = (index, value) => {
    const nextBullets = [...currentBullets]
    nextBullets[index] = value
    updateOverride('bullets', nextBullets)
  }

  const resetCurrentCopy = () => {
    setOverridesMap((prev) => {
      const next = { ...prev }
      delete next[overrideKey]
      return next
    })
  }

  const handleBrandImageUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await resizeUploadedImage(file, field === 'logoDataUrl' ? 600 : 900)
      updateBrand(field, dataUrl)
    } catch (err) {
      setStatusMsg('No se pudo cargar esa imagen. Intenta con PNG o JPG.')
    }
    e.target.value = ''
  }

  const handleBgPhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await resizeUploadedImage(file, 1400)
      updateStyle('bgPhotoDataUrl', dataUrl)
    } catch (err) {
      setStatusMsg('No se pudo cargar la foto de fondo. Intenta con JPG o PNG.')
    }
    e.target.value = ''
  }

  const handleDownloadCurrent = async () => {
    if (!canvasRef.current) return
    await renderStudioCanvas(canvasRef.current, {
      template: activeTemplate,
      format: activeFormat,
      lang,
      brand,
      style: styleOpts,
      overrides: activeOverrides,
      isPro,
    })
    const slug = `${activeTemplate.id}-${formatId}-${lang}.png`
    triggerPngDownload(canvasRef.current, `moswen-${slug}`)
    setStatusMsg(`Descargado: moswen-${slug}`)
    setTimeout(() => setStatusMsg(''), 3000)
  }

  const handleDownloadAllPack = async () => {
    if (exportingPack) return
    setExportingPack(true)
    setStatusMsg('Generando pack completo (6 artes HD)...')
    try {
      const offscreen = document.createElement('canvas')
      for (let i = 0; i < STUDIO_TEMPLATES.length; i++) {
        const tpl = STUDIO_TEMPLATES[i]
        const key = `${tpl.id}:${lang}`
        await renderStudioCanvas(offscreen, {
          template: tpl,
          format: activeFormat,
          lang,
          brand,
          style: styleOpts,
          overrides: overridesMap[key] || {},
          isPro,
        })
        triggerPngDownload(offscreen, `moswen-${i + 1}-${tpl.id}-${formatId}-${lang}.png`)
        await new Promise((r) => setTimeout(r, 260))
      }
      setStatusMsg('Pack completo de 6 diseños descargado.')
    } finally {
      setExportingPack(false)
      setTimeout(() => setStatusMsg(''), 4000)
    }
  }

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(readyCaption)
      setCopiedCaption(true)
      setTimeout(() => setCopiedCaption(false), 2500)
    } catch (err) {
      setStatusMsg('Selecciona y copia el texto manualmente.')
    }
  }

  const handleUnlockSubmit = (e) => {
    e.preventDefault()
    const clean = accessCode.trim().toUpperCase()
    if (FOUNDER_ACCESS_CODES.includes(clean)) {
      setIsPro(true)
      try {
        localStorage.setItem(STORAGE_PRO_KEY, 'true')
      } catch (err) {}
      setShowUnlock(false)
      setAccessCode('')
      setCodeError('')
      setStatusMsg('Moswen Pro Club activado: descargas HD sin marca de agua.')
      setTimeout(() => setStatusMsg(''), 4500)
    } else {
      setCodeError('Clave no válida. Verifica tu código de miembro Fundador o activa Pro Club.')
    }
  }

  return (
    <section className="ms-studio-page">
      <div className="container">
        {/* Top Studio Toolbar */}
        <div className="ms-toolbar">
          <div className="ms-toolbar-title">
            <span className="ms-beta-tag">MOSWEN STUDIO · v0.2</span>
            <h1>Auto-Brand Studio para Brokers</h1>
          </div>

          <div className="ms-toolbar-controls">
            {/* 4 Formats Switcher */}
            <div className="ms-segmented" role="group" aria-label="Formato de salida">
              {Object.values(STUDIO_FORMATS).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  title={`${fmt.title} (${fmt.sublabel})`}
                  className={formatId === fmt.id ? 'is-active' : ''}
                  onClick={() => setFormatId(fmt.id)}
                >
                  {fmt.label}
                </button>
              ))}
            </div>

            {/* Language Switcher */}
            <div className="ms-segmented" role="group" aria-label="Idioma del diseño">
              <button type="button" className={lang === 'es' ? 'is-active' : ''} onClick={() => setLang('es')}>
                ES
              </button>
              <button type="button" className={lang === 'en' ? 'is-active' : ''} onClick={() => setLang('en')}>
                EN
              </button>
            </div>

            {/* Pro / Demo Trigger */}
            {isPro ? (
              <span className="ms-pro-pill">
                <RiLockUnlockLine size={15} /> Pro Club Activo
              </span>
            ) : (
              <button type="button" className="ms-unlock-btn" onClick={() => setShowUnlock(true)}>
                <RiLock2Line size={15} /> Quitar marca de agua
              </button>
            )}
          </div>
        </div>

        {/* Main Studio Workspace Grid */}
        <div className="ms-workspace">
          {/* Left Panel: 3 Guardrailed Tabs (Marca · Diseño · Textos) */}
          <aside className="ms-sidebar">
            <div className="ms-panel-tabs ms-tabs-3">
              <button
                type="button"
                className={panelTab === 'brand' ? 'is-active' : ''}
                onClick={() => setPanelTab('brand')}
              >
                1. Marca
              </button>
              <button
                type="button"
                className={panelTab === 'style' ? 'is-active' : ''}
                onClick={() => setPanelTab('style')}
              >
                2. Diseño
              </button>
              <button
                type="button"
                className={panelTab === 'copy' ? 'is-active' : ''}
                onClick={() => setPanelTab('copy')}
              >
                3. Textos
              </button>
            </div>

            {/* TAB 1: MI MARCA */}
            {panelTab === 'brand' && (
              <div className="ms-panel-body">
                <div className="ms-field">
                  <label htmlFor="ms-name">Nombre o Agencia</label>
                  <input
                    id="ms-name"
                    type="text"
                    value={brand.name}
                    onChange={(e) => updateBrand('name', e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    maxLength={40}
                  />
                </div>

                <div className="ms-field">
                  <label htmlFor="ms-role">Cargo / Licencia</label>
                  <input
                    id="ms-role"
                    type="text"
                    value={brand.role}
                    onChange={(e) => updateBrand('role', e.target.value)}
                    placeholder="Ej. Tax Strategist · Financial Broker"
                    maxLength={56}
                  />
                </div>

                <div className="ms-field-row">
                  <div className="ms-field">
                    <label htmlFor="ms-phone">WhatsApp / Teléfono</label>
                    <input
                      id="ms-phone"
                      type="text"
                      value={brand.phone}
                      onChange={(e) => updateBrand('phone', e.target.value)}
                      placeholder="+1 (201) 555-0199"
                      maxLength={28}
                    />
                  </div>
                  <div className="ms-field">
                    <label htmlFor="ms-handle">Web o @Instagram</label>
                    <input
                      id="ms-handle"
                      type="text"
                      value={brand.handle}
                      onChange={(e) => updateBrand('handle', e.target.value)}
                      placeholder="@tumarca"
                      maxLength={34}
                    />
                  </div>
                </div>

                {/* Color Palette */}
                <div className="ms-field">
                  <label>Color principal de tu marca</label>
                  <div className="ms-swatches">
                    {BRAND_COLOR_PRESETS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        aria-label={c.name}
                        className={`ms-swatch ${brand.accentColor.toLowerCase() === c.hex.toLowerCase() ? 'is-selected' : ''}`}
                        style={{ backgroundColor: c.hex }}
                        onClick={() => updateBrand('accentColor', c.hex)}
                      />
                    ))}
                    <label className="ms-swatch-custom" title="Color personalizado">
                      <input
                        type="color"
                        value={brand.accentColor}
                        onChange={(e) => updateBrand('accentColor', e.target.value)}
                        aria-label="Elegir color personalizado"
                      />
                      <span>+</span>
                    </label>
                  </div>
                </div>

                {/* Uploads: Photo & Logo */}
                <div className="ms-upload-grid">
                  <div className="ms-upload-box">
                    <span className="ms-upload-label">Foto del Broker</span>
                    {brand.photoDataUrl ? (
                      <div className="ms-upload-preview">
                        <img src={brand.photoDataUrl} alt="Foto del broker" />
                        <button
                          type="button"
                          className="ms-remove-img"
                          onClick={() => updateBrand('photoDataUrl', '')}
                          title="Quitar foto"
                        >
                          <RiDeleteBin6Line size={14} />
                        </button>
                      </div>
                    ) : (
                      <label className="ms-upload-trigger">
                        <RiUpload2Line size={16} /> Subir foto
                        <input type="file" accept="image/*" onChange={(e) => handleBrandImageUpload(e, 'photoDataUrl')} />
                      </label>
                    )}
                  </div>

                  <div className="ms-upload-box">
                    <span className="ms-upload-label">Tu Logo (PNG)</span>
                    {brand.logoDataUrl ? (
                      <div className="ms-upload-preview is-logo">
                        <img src={brand.logoDataUrl} alt="Logo de marca" />
                        <button
                          type="button"
                          className="ms-remove-img"
                          onClick={() => updateBrand('logoDataUrl', '')}
                          title="Quitar logo"
                        >
                          <RiDeleteBin6Line size={14} />
                        </button>
                      </div>
                    ) : (
                      <label className="ms-upload-trigger">
                        <RiUpload2Line size={16} /> Subir logo
                        <input type="file" accept="image/*" onChange={(e) => handleBrandImageUpload(e, 'logoDataUrl')} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Photo Framing Sliders (shown when broker uploaded a photo) */}
                {brand.photoDataUrl && (
                  <div className="ms-framing-box">
                    <div className="ms-slider-row">
                      <label htmlFor="ms-zoom">
                        Zoom de foto <span>{Math.round((brand.photoZoom || 1) * 100)}%</span>
                      </label>
                      <input
                        id="ms-zoom"
                        type="range"
                        min="1"
                        max="1.6"
                        step="0.05"
                        value={brand.photoZoom || 1}
                        onChange={(e) => updateBrand('photoZoom', parseFloat(e.target.value))}
                      />
                    </div>
                    <div className="ms-slider-row">
                      <label htmlFor="ms-offsety">
                        Encuadre vertical <span>{brand.photoOffsetY > 0 ? `+${brand.photoOffsetY}` : brand.photoOffsetY || 0}%</span>
                      </label>
                      <input
                        id="ms-offsety"
                        type="range"
                        min="-30"
                        max="30"
                        step="2"
                        value={brand.photoOffsetY || 0}
                        onChange={(e) => updateBrand('photoOffsetY', parseInt(e.target.value, 10))}
                      />
                    </div>
                  </div>
                )}

                {/* Visibility Toggles */}
                <div className="ms-field">
                  <label>Elementos visibles en el diseño</label>
                  <div className="ms-toggle-chips">
                    <button
                      type="button"
                      className={`ms-chip ${brand.showPhoto !== false ? 'is-on' : ''}`}
                      onClick={() => updateBrand('showPhoto', brand.showPhoto === false)}
                    >
                      Foto / Avatar
                    </button>
                    <button
                      type="button"
                      className={`ms-chip ${brand.showLogo !== false ? 'is-on' : ''}`}
                      onClick={() => updateBrand('showLogo', brand.showLogo === false)}
                    >
                      Logo
                    </button>
                    <button
                      type="button"
                      className={`ms-chip ${brand.showPhone !== false ? 'is-on' : ''}`}
                      onClick={() => updateBrand('showPhone', brand.showPhone === false)}
                    >
                      Teléfono
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="ms-reset-link"
                  onClick={() => setBrand(DEFAULT_BRAND_KIT)}
                >
                  <RiRefreshLine size={14} /> Restaurar datos de ejemplo
                </button>
              </div>
            )}

            {/* TAB 2: DISEÑO (Guardrailed Versatility) */}
            {panelTab === 'style' && (
              <div className="ms-panel-body">
                <div className="ms-field">
                  <label>Estilo de fondo</label>
                  <div className="ms-choice-grid ms-cols-2">
                    {STUDIO_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`ms-choice-btn ${styleOpts.theme === t.id && !styleOpts.bgPhotoDataUrl ? 'is-active' : ''}`}
                        onClick={() => {
                          updateStyle('theme', t.id)
                          if (styleOpts.bgPhotoDataUrl) updateStyle('bgPhotoDataUrl', '')
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Background Photo + Smart Overlay */}
                <div className="ms-field">
                  <label>Foto de fondo personalizada (opcional)</label>
                  {styleOpts.bgPhotoDataUrl ? (
                    <div className="ms-framing-box">
                      <div className="ms-upload-preview" style={{ height: 74 }}>
                        <img src={styleOpts.bgPhotoDataUrl} alt="Fondo personalizado" />
                        <button
                          type="button"
                          className="ms-remove-img"
                          onClick={() => updateStyle('bgPhotoDataUrl', '')}
                          title="Quitar foto de fondo"
                        >
                          <RiDeleteBin6Line size={14} />
                        </button>
                      </div>
                      <div className="ms-slider-row">
                        <label htmlFor="ms-overlay">
                          Oscurecimiento del fondo <span>{Math.round((styleOpts.bgOverlay ?? 0.68) * 100)}%</span>
                        </label>
                        <input
                          id="ms-overlay"
                          type="range"
                          min="0.3"
                          max="0.85"
                          step="0.05"
                          value={styleOpts.bgOverlay ?? 0.68}
                          onChange={(e) => updateStyle('bgOverlay', parseFloat(e.target.value))}
                        />
                      </div>
                    </div>
                  ) : (
                    <label className="ms-upload-trigger">
                      <RiUpload2Line size={16} /> Subir foto de fondo (oficina, familia...)
                      <input type="file" accept="image/*" onChange={handleBgPhotoUpload} />
                    </label>
                  )}
                </div>

                {/* Curated Typography */}
                <div className="ms-field">
                  <label>Tipografía curada</label>
                  <div className="ms-font-list">
                    {STUDIO_FONTS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`ms-font-btn ${styleOpts.fontPreset === f.id ? 'is-active' : ''}`}
                        onClick={() => updateStyle('fontPreset', f.id)}
                      >
                        <strong style={{ fontFamily: f.heading }}>{f.label}</strong>
                        <span>{f.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Headline Scale */}
                <div className="ms-field">
                  <label>Tamaño del titular</label>
                  <div className="ms-choice-grid ms-cols-3">
                    {HEADLINE_SCALES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`ms-choice-btn ${styleOpts.headlineScale === s.id ? 'is-active' : ''}`}
                        onClick={() => updateStyle('headlineScale', s.id)}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="ms-reset-link"
                  onClick={() => setStyleOpts(DEFAULT_STYLE_OPTIONS)}
                >
                  <RiRefreshLine size={14} /> Restaurar estilo por defecto
                </button>
              </div>
            )}

            {/* TAB 3: EDITAR TEXTOS & BULLETS */}
            {panelTab === 'copy' && (
              <div className="ms-panel-body">
                <div className="ms-field">
                  <label htmlFor="ms-eyebrow">Etiqueta superior</label>
                  <input
                    id="ms-eyebrow"
                    type="text"
                    value={activeOverrides.eyebrow ?? baseCopy.eyebrow}
                    onChange={(e) => updateOverride('eyebrow', e.target.value)}
                  />
                </div>
                <div className="ms-field">
                  <label htmlFor="ms-headline">Titular principal</label>
                  <textarea
                    id="ms-headline"
                    rows={3}
                    value={activeOverrides.headline ?? baseCopy.headline}
                    onChange={(e) => updateOverride('headline', e.target.value)}
                  />
                </div>
                <div className="ms-field">
                  <label htmlFor="ms-subtitle">Subtítulo / Descripción</label>
                  <textarea
                    id="ms-subtitle"
                    rows={2}
                    value={activeOverrides.subtitle ?? baseCopy.subtitle}
                    onChange={(e) => updateOverride('subtitle', e.target.value)}
                  />
                </div>

                {/* Editable Bullets + Show/Hide Toggle */}
                <div className="ms-field">
                  <div className="ms-label-between">
                    <label>Puntos clave / Beneficios</label>
                    <button
                      type="button"
                      className={`ms-mini-toggle ${styleOpts.showBullets !== false ? 'is-on' : ''}`}
                      onClick={() => updateStyle('showBullets', styleOpts.showBullets === false)}
                    >
                      {styleOpts.showBullets !== false ? 'Visibles' : 'Ocultos'}
                    </button>
                  </div>
                  {styleOpts.showBullets !== false && (
                    <div className="ms-bullets-editor">
                      {currentBullets.map((b, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={b}
                          onChange={(e) => updateBullet(idx, e.target.value)}
                          placeholder={`Punto ${idx + 1} (déjalo vacío para ocultar)`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="ms-field">
                  <label htmlFor="ms-cta">Texto del botón CTA</label>
                  <input
                    id="ms-cta"
                    type="text"
                    value={activeOverrides.cta ?? baseCopy.cta}
                    onChange={(e) => updateOverride('cta', e.target.value)}
                  />
                </div>
                <button type="button" className="ms-reset-link" onClick={resetCurrentCopy}>
                  <RiRefreshLine size={14} /> Restaurar textos originales de esta plantilla
                </button>
              </div>
            )}
          </aside>

          {/* Center Stage: Live High-Res Artboard + Export Bar + Ready Caption */}
          <div className="ms-stage">
            <div className="ms-stage-header">
              <div>
                <span className="ms-stage-cat">{activeTemplate.category[lang]}</span>
                <h2>{activeTemplate.name[lang]}</h2>
              </div>
              <span className="ms-res-meta">
                {activeFormat.title} · {activeFormat.sublabel} px
              </span>
            </div>

            <div className={`ms-canvas-frame is-${formatId}`}>
              <canvas ref={canvasRef} className="ms-canvas" />
            </div>

            <div className="ms-export-bar">
              <button type="button" className="theme-btn" onClick={handleDownloadCurrent}>
                <RiDownload2Line size={16} /> Descargar PNG HD
              </button>
              <button
                type="button"
                className="moswen-btn-outline"
                onClick={handleDownloadAllPack}
                disabled={exportingPack}
              >
                <RiStackLine size={16} /> {exportingPack ? 'Generando 6 artes...' : 'Descargar Pack Completo (6)'}
              </button>
              {statusMsg && <span className="ms-status-note">{statusMsg}</span>}
            </div>

            {/* Ready-to-Post Caption + Hashtags */}
            <div className="ms-caption-box">
              <div className="ms-caption-head">
                <div>
                  <span className="ms-stage-cat">COPY LISTO PARA PUBLICAR ({lang.toUpperCase()})</span>
                  <h4>Descripción + Hashtags personalizados con tus datos</h4>
                </div>
                <div className="ms-caption-actions">
                  <button type="button" className="ms-copy-btn" onClick={handleCopyCaption}>
                    {copiedCaption ? (
                      <>
                        <RiCheckLine size={15} /> ¡Copiado!
                      </>
                    ) : (
                      <>
                        <RiFileCopyLine size={15} /> Copiar texto
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(readyCaption)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ms-wa-share"
                    title="Compartir texto por WhatsApp"
                  >
                    <RiWhatsappLine size={15} /> WhatsApp
                  </a>
                </div>
              </div>
              <pre className="ms-caption-text">{readyCaption}</pre>
            </div>
          </div>
        </div>

        {/* Bottom Template Selector Strip */}
        <div className="ms-templates-section">
          <div className="ms-templates-head">
            <h3>Campañas listas para tu Brand Kit (1 clic)</h3>
            <span>Todas se adaptan al instante a tu nombre, foto, estilo e idioma ({lang.toUpperCase()})</span>
          </div>
          <div className="ms-templates-grid">
            {STUDIO_TEMPLATES.map((tpl) => {
              const selected = tpl.id === activeTemplate.id
              return (
                <button
                  key={tpl.id}
                  type="button"
                  className={`ms-tpl-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => setActiveId(tpl.id)}
                >
                  <div className="ms-tpl-top">
                    <span className="ms-tpl-cat">{tpl.category[lang]}</span>
                    {selected && <RiCheckLine size={16} className="ms-tpl-check" />}
                  </div>
                  <strong>{tpl.name[lang]}</strong>
                  <p>{tpl.copy[lang].headline}</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Subtle Upsell Strip to Moswen Pro Club */}
        {!isPro && (
          <div className="ms-upsell-strip">
            <div>
              <strong>¿Quieres 25+ plantillas nuevas cada mes y descargas HD sin marca de agua?</strong>
              <p>Únete al Grupo Fundador de Moswen Pro Club y congela tu precio en $39/mes de por vida.</p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <a
                href={proClubUrl}
                target={proClubUrl.startsWith('http') ? '_blank' : undefined}
                rel={proClubUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="theme-btn"
              >
                Activar Pro Club — $39/mes <i><RiArrowRightUpLine size={16} /></i>
              </a>
              <Link href="/brokers" className="moswen-btn-outline">
                Ver todos los planes
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Pro Club Unlock Modal */}
      {showUnlock && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" aria-label="Desbloquear Moswen Pro Club">
          <div className="ms-modal-card">
            <button
              type="button"
              className="ms-modal-close"
              aria-label="Cerrar"
              onClick={() => {
                setShowUnlock(false)
                setCodeError('')
              }}
            >
              <RiCloseLine size={20} />
            </button>
            <span className="ms-beta-tag">MOSWEN PRO CLUB</span>
            <h3>Descarga en HD sin marca de agua</h3>
            <p className="ms-modal-sub">
              Si ya eres miembro Fundador de Moswen Pro Club, ingresa tu clave de acceso para activar el modo limpio al instante.
            </p>
            <form onSubmit={handleUnlockSubmit}>
              <div className="ms-field">
                <label htmlFor="ms-code">Clave de Miembro Fundador</label>
                <input
                  id="ms-code"
                  type="text"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="Ingresa tu clave (ej. MOSWEN2027)"
                  autoFocus
                />
              </div>
              {codeError && <p className="moswen-error" style={{ fontSize: 13 }}>{codeError}</p>}
              <button type="submit" className="theme-btn w-100">
                Activar mi clave de miembro
              </button>
            </form>
            <div className="ms-modal-divider">
              <span>¿Aún no eres miembro?</span>
            </div>
            <a
              href={proClubUrl}
              target={proClubUrl.startsWith('http') ? '_blank' : undefined}
              rel={proClubUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="moswen-btn-outline w-100 justify-content-center"
            >
              Unirme a Moswen Pro Club ($39/mes) <RiArrowRightUpLine size={15} />
            </a>
          </div>
        </div>
      )}
    </section>
  )
}

export default MoswenStudio
