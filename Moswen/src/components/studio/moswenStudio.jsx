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
} from '@remixicon/react'
import {
  BRAND_COLOR_PRESETS,
  DEFAULT_BRAND_KIT,
  FOUNDER_ACCESS_CODES,
  STUDIO_FORMATS,
  STUDIO_TEMPLATES,
} from '@/studio/templates'
import { renderStudioCanvas, triggerPngDownload } from '@/studio/renderCanvas'
import { brokersData } from '@/utlits/fackData/siteData'

const STORAGE_BRAND_KEY = 'moswen_studio_brand_v1'
const STORAGE_PRO_KEY = 'moswen_studio_pro_v1'

function resizeUploadedImage(file, maxSide = 900) {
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
  const [activeId, setActiveId] = useState(STUDIO_TEMPLATES[0].id)
  const [formatId, setFormatId] = useState('square')
  const [lang, setLang] = useState('es')
  const [panelTab, setPanelTab] = useState('brand')
  const [overridesMap, setOverridesMap] = useState({})
  const [isPro, setIsPro] = useState(false)
  const [showUnlock, setShowUnlock] = useState(false)
  const [accessCode, setAccessCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [exportingPack, setExportingPack] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const activeTemplate = STUDIO_TEMPLATES.find((t) => t.id === activeId) || STUDIO_TEMPLATES[0]
  const activeFormat = STUDIO_FORMATS[formatId] || STUDIO_FORMATS.square
  const overrideKey = `${activeTemplate.id}:${lang}`
  const activeOverrides = overridesMap[overrideKey] || {}
  const baseCopy = activeTemplate.copy[lang] || activeTemplate.copy.es
  const proClubUrl = brokersData.plans[0]?.checkoutUrl || '/brokers'

  // Hydrate saved Brand Kit and Pro status from localStorage
  useEffect(() => {
    try {
      const savedBrand = JSON.parse(localStorage.getItem(STORAGE_BRAND_KEY) || 'null')
      if (savedBrand && typeof savedBrand === 'object') {
        setBrand((prev) => ({ ...prev, ...savedBrand }))
      }
      if (localStorage.getItem(STORAGE_PRO_KEY) === 'true') {
        setIsPro(true)
      }
    } catch (e) {}
  }, [])

  // Persist Brand Kit edits safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BRAND_KEY, JSON.stringify(brand))
    } catch (e) {
      // If storage quota exceeded due to large image, persist text fields only
      try {
        localStorage.setItem(
          STORAGE_BRAND_KEY,
          JSON.stringify({ ...brand, photoDataUrl: '', logoDataUrl: '' })
        )
      } catch (err) {}
    }
  }, [brand])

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
        overrides: activeOverrides,
        isPro,
      })
    }
    draw()
    return () => {
      cancelled = true
    }
  }, [activeTemplate, activeFormat, lang, brand, activeOverrides, isPro])

  const updateBrand = (key, value) => {
    setBrand((prev) => ({ ...prev, [key]: value }))
  }

  const updateOverride = (field, value) => {
    setOverridesMap((prev) => ({
      ...prev,
      [overrideKey]: {
        ...(prev[overrideKey] || {}),
        [field]: value,
      },
    }))
  }

  const resetCurrentCopy = () => {
    setOverridesMap((prev) => {
      const next = { ...prev }
      delete next[overrideKey]
      return next
    })
  }

  const handleImageUpload = async (e, field) => {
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

  const handleDownloadCurrent = async () => {
    if (!canvasRef.current) return
    await renderStudioCanvas(canvasRef.current, {
      template: activeTemplate,
      format: activeFormat,
      lang,
      brand,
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
            <span className="ms-beta-tag">MOSWEN STUDIO · v0.1</span>
            <h1>Auto-Brand Studio para Brokers</h1>
          </div>

          <div className="ms-toolbar-controls">
            {/* Format Switcher */}
            <div className="ms-segmented" role="group" aria-label="Formato de salida">
              {Object.values(STUDIO_FORMATS).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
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
          {/* Left Panel: Brand Kit & Text Editor */}
          <aside className="ms-sidebar">
            <div className="ms-panel-tabs">
              <button
                type="button"
                className={panelTab === 'brand' ? 'is-active' : ''}
                onClick={() => setPanelTab('brand')}
              >
                1. Mi Marca
              </button>
              <button
                type="button"
                className={panelTab === 'copy' ? 'is-active' : ''}
                onClick={() => setPanelTab('copy')}
              >
                2. Editar Textos
              </button>
            </div>

            {panelTab === 'brand' ? (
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
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'photoDataUrl')} />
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
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'logoDataUrl')} />
                      </label>
                    )}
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
            ) : (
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
                    rows={3}
                    value={activeOverrides.subtitle ?? baseCopy.subtitle}
                    onChange={(e) => updateOverride('subtitle', e.target.value)}
                  />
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

          {/* Center Stage: Live High-Res Artboard + Export Bar */}
          <div className="ms-stage">
            <div className="ms-stage-header">
              <div>
                <span className="ms-stage-cat">{activeTemplate.category[lang]}</span>
                <h2>{activeTemplate.name[lang]}</h2>
              </div>
              <span className="ms-res-meta">{activeFormat.sublabel} px · PNG HD</span>
            </div>

            <div className={`ms-canvas-frame ${formatId === 'story' ? 'is-story' : 'is-square'}`}>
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
          </div>
        </div>

        {/* Bottom Template Selector Strip */}
        <div className="ms-templates-section">
          <div className="ms-templates-head">
            <h3>Campañas listas para tu Brand Kit (1 clic)</h3>
            <span>Todas se adaptan al instante a tu nombre, foto, color e idioma ({lang.toUpperCase()})</span>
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
