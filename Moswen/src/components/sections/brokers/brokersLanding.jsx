'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiArrowDownSLine,
  RiSparkling2Fill,
  RiWhatsappLine,
} from '@remixicon/react'
import SlideUp from '@/utlits/animations/slideUp'
import { brokersData, site } from '@/utlits/fackData/siteData'
import { readAttribution } from '@/utlits/attribution'

const BrokersLanding = () => {
  const router = useRouter()
  const [selectedPackage, setSelectedPackage] = useState(brokersData.plans[1].interes)
  const [openFaq, setOpenFaq] = useState(0)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const handleSelectPackage = (interes) => {
    setSelectedPackage(interes)
    const target = document.getElementById('reservar')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSending(true)

    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    data.interes = selectedPackage
    data.consentimiento = form.consentimiento.checked ? 'si' : ''
    data.fuente = '/brokers'

    const attr = readAttribution()
    if (attr.ref) data.referido = attr.ref
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach((k) => {
      if (attr[k]) data[k] = attr[k]
    })
    if (attr.landing) data.landing = attr.landing
    if (attr.referrer) data.referrer = attr.referrer

    try {
      const res = await fetch('/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Error en el servidor')
      }
      try {
        sessionStorage.setItem(
          'moswen_lead',
          JSON.stringify({
            nombre: data.nombre,
            email: data.email,
            telefono: data.telefono,
            interes: data.interes,
          })
        )
      } catch (err) {}
      router.push('/gracias')
    } catch (err) {
      setError('No pudimos enviar tu solicitud. Revisa tus datos o escríbenos directo por WhatsApp.')
      setSending(false)
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="moswen-brokers-hero">
        <div className="container">
          <div className="container-inner text-center">
            <SlideUp>
              <span className="moswen-pill">
                <RiSparkling2Fill size={14} /> {brokersData.eyebrow}
              </span>
              <h1>{brokersData.headline}</h1>
              <p className="lead-copy">{brokersData.subheadline}</p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <a href="#paquetes" className="theme-btn">
                  Ver precios Grupo Fundador <i><RiArrowRightUpLine size={16} /></i>
                </a>
                <Link href="/studio" className="moswen-btn-outline">
                  Probar Moswen Studio (Demo) <RiArrowRightUpLine size={15} />
                </Link>
                <a href="#partner" className="moswen-btn-outline">
                  Gana $150 refiriendo LLCs <RiArrowRightUpLine size={15} />
                </a>
              </div>
            </SlideUp>
          </div>
        </div>
      </section>

      {/* 3 Vacíos que resuelve Moswen sin chocar con el kit base */}
      <section className="pb-60">
        <div className="container">
          <div className="container-inner">
            <SlideUp>
              <div className="section-title text-center mb-4">
                <p>Un paso adelante</p>
                <h2>Tu CRM te arranca la semana 1. Moswen te posiciona todo el año.</h2>
              </div>
            </SlideUp>
            <div className="row g-4">
              {brokersData.gaps.map((gap) => (
                <div className="col-lg-4 col-md-6" key={gap.id}>
                  <SlideUp delay={gap.id}>
                    <div className="moswen-gap-card">
                      <span className="moswen-gap-tag">{gap.tag}</span>
                      <h4>{gap.title}</h4>
                      <p>{gap.description}</p>
                    </div>
                  </SlideUp>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Paquetes Piloto */}
      <section id="paquetes" className="pricing-area pb-60">
        <div className="container">
          <div className="container-inner">
            <SlideUp>
              <div className="section-title text-center mb-5">
                <p>Precios piloto de lanzamiento · Enero 2027</p>
                <h2>Elige cómo quieres crecer este Tax Season</h2>
              </div>
            </SlideUp>
            <div className="row g-4 align-items-stretch">
              {brokersData.plans.map((plan, idx) => (
                <div className="col-lg-4 col-md-6" key={plan.id}>
                  <SlideUp delay={idx + 1}>
                    <div className={`moswen-broker-card ${plan.featured ? 'is-featured' : ''}`}>
                      <div className="moswen-broker-card-head">
                        <span className="moswen-plan-badge">{plan.badge}</span>
                        <h3>{plan.title}</h3>
                        <p className="moswen-regular-price">Regular {plan.regularPrice}</p>
                        <div className="moswen-price-row">
                          <span className="moswen-price-amount">{plan.price}</span>
                          <span className="moswen-price-period">{plan.period}</span>
                        </div>
                        <p className="moswen-price-subline">{plan.subline}</p>
                      </div>
                      <div className="moswen-broker-card-body">
                        <ul>
                          {plan.features.map((feat, i) => (
                            <li key={i}>
                              <RiCheckLine size={17} />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                        {plan.checkoutUrl ? (
                          <div>
                            <a
                              href={plan.checkoutUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="theme-btn w-100"
                            >
                              {plan.ctaLabel} <i><RiArrowRightUpLine size={16} /></i>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleSelectPackage(plan.interes)}
                              style={{
                                width: '100%',
                                background: 'transparent',
                                border: 'none',
                                color: '#9f9f9f',
                                fontSize: 13,
                                marginTop: 10,
                                cursor: 'pointer',
                                textDecoration: 'underline',
                              }}
                            >
                              ¿Tienes dudas? Reserva una consulta primero
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectPackage(plan.interes)}
                            className="theme-btn w-100"
                          >
                            {plan.ctaLabel} <i><RiArrowRightUpLine size={16} /></i>
                          </button>
                        )}
                      </div>
                    </div>
                  </SlideUp>
                </div>
              ))}
            </div>
            <p className="text-center mt-4 mb-0" style={{ fontSize: 14, color: '#9f9f9f' }}>
              Todos los precios están en USD. En campañas pagas, el presupuesto de anuncios se paga directamente a Meta.
            </p>
          </div>
        </div>
      </section>

      {/* Programa Moswen Partner (4 ganadores: Cliente LLC + Broker + E360 + Moswen) */}
      <section id="partner" className="pb-60">
        <div className="container">
          <div className="container-inner">
            <SlideUp>
              <div className="moswen-partner-box">
                <span className="moswen-plan-badge">{brokersData.partner.badge}</span>
                <div className="row align-items-center g-4">
                  <div className="col-lg-7">
                    <h2 style={{ color: '#fff', fontSize: 'clamp(24px, 3vw, 34px)', marginBottom: 14 }}>
                      {brokersData.partner.title}
                    </h2>
                    <p style={{ color: '#d0d0d6', fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
                      {brokersData.partner.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectPackage(brokersData.partner.interes)}
                      className="theme-btn"
                    >
                      Quiero entrar a la lista Partner <i><RiArrowRightUpLine size={16} /></i>
                    </button>
                  </div>
                  <div className="col-lg-5">
                    <div className="row g-3">
                      {brokersData.partner.stats.map((st, idx) => (
                        <div className={idx === 2 ? 'col-12' : 'col-sm-6'} key={idx}>
                          <div className="moswen-partner-stat">
                            <strong>{st.value}</strong>
                            <span>{st.label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </SlideUp>
          </div>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="pb-60">
        <div className="container">
          <div className="container-inner">
            <SlideUp>
              <div className="section-title text-center mb-4">
                <p>Preguntas frecuentes</p>
                <h2>Todo claro antes de arrancar</h2>
              </div>
            </SlideUp>
            <div className="row justify-content-center">
              <div className="col-lg-9">
                {brokersData.faqs.map((item, idx) => {
                  const isOpen = openFaq === idx
                  return (
                    <div className={`moswen-faq-item ${isOpen ? 'is-open' : ''}`} key={idx}>
                      <button
                        type="button"
                        className="moswen-faq-btn"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <RiArrowDownSLine size={20} />
                      </button>
                      {isOpen && <p className="moswen-faq-answer">{item.a}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Formulario de reserva conectado a GoHighLevel (/api/crm) */}
      <section id="reservar" className="contact-area pb-60">
        <div className="container">
          <div className="container-inner">
            <SlideUp>
              <div className="section-title text-center mb-5">
                <p>Reserva tu cupo Piloto</p>
                <h2>Asegura tu precio de lanzamiento ahora</h2>
              </div>
            </SlideUp>
            <div className="row justify-content-center">
              <div className="col-lg-9">
                <SlideUp>
                  <div className="contact-form contact-form-area">
                    <form className="contactForm" onSubmit={handleSubmit}>
                      <div className="row">
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-nombre">Nombre completo</label>
                            <input
                              type="text"
                              id="b-nombre"
                              name="nombre"
                              className="form-control"
                              placeholder="Tu nombre"
                              autoComplete="name"
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-email">Correo electrónico</label>
                            <input
                              type="email"
                              id="b-email"
                              name="email"
                              className="form-control"
                              placeholder="tu@correo.com"
                              autoComplete="email"
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-telefono">WhatsApp / Teléfono (EE.UU.)</label>
                            <input
                              type="tel"
                              id="b-telefono"
                              name="telefono"
                              className="form-control"
                              placeholder="+1 (201) 555-0199"
                              autoComplete="tel"
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-interes">Paquete seleccionado</label>
                            <select
                              id="b-interes"
                              name="interes"
                              className="form-control"
                              value={selectedPackage}
                              onChange={(e) => setSelectedPackage(e.target.value)}
                              required
                            >
                              {brokersData.formOptions.paquetes.map((pkg) => (
                                <option key={pkg} value={pkg}>
                                  {pkg}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-especialidad">¿Qué servicio vendes más en enero?</label>
                            <select
                              id="b-especialidad"
                              name="especialidad"
                              className="form-control"
                              defaultValue=""
                              required
                            >
                              <option value="" disabled>
                                Selecciona una opción
                              </option>
                              {brokersData.formOptions.especialidades.map((esp) => (
                                <option key={esp} value={esp}>
                                  {esp}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="col-md-6">
                          <div className="form-group">
                            <label htmlFor="b-idioma">Idioma de tus clientes</label>
                            <select
                              id="b-idioma"
                              name="idioma"
                              className="form-control"
                              defaultValue=""
                              required
                            >
                              <option value="" disabled>
                                Selecciona una opción
                              </option>
                              {brokersData.formOptions.idiomas.map((lang) => (
                                <option key={lang} value={lang}>
                                  {lang}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <input type="hidden" name="pais" value="Estados Unidos" />
                        <div className="col-md-12">
                          <div className="form-group">
                            <label htmlFor="b-detalles">Cuéntanos qué quieres lograr este Tax Season (opcional)</label>
                            <textarea
                              id="b-detalles"
                              name="detalles"
                              className="form-control"
                              rows="3"
                              maxLength={1000}
                              placeholder="Ej. Ya tengo mi subcuenta en GHL y quiero mejorar mi marca y lanzar campañas de taxes en español e inglés."
                            ></textarea>
                          </div>
                        </div>
                        <div className="col-md-12">
                          <label className="moswen-consent" htmlFor="b-consentimiento">
                            <input type="checkbox" id="b-consentimiento" name="consentimiento" required />
                            <span>
                              Acepto que Moswen me contacte por correo y WhatsApp sobre mi reserva, y la{' '}
                              <a href="/privacidad">política de privacidad</a>.
                            </span>
                          </label>
                          <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            className="moswen-honeypot"
                          />
                        </div>
                        <div className="col-md-12">
                          <div className="form-group mb-0 d-flex flex-wrap align-items-center gap-3">
                            {error && (
                              <p role="alert" className="moswen-error w-100">
                                {error}
                              </p>
                            )}
                            <button type="submit" className="theme-btn" disabled={sending}>
                              {sending ? (
                                'Reservando...'
                              ) : (
                                <>
                                  Reservar cupo y agendar <i><RiArrowRightUpLine size={15} /></i>
                                </>
                              )}
                            </button>
                            <a
                              href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                                `Hola Moswen, soy broker y me interesa: ${selectedPackage}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="moswen-btn-outline"
                            >
                              <RiWhatsappLine size={16} /> Hablar por WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </SlideUp>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default BrokersLanding
