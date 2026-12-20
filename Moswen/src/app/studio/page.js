import React from 'react'
import MoswenStudio from '@/components/studio/moswenStudio'

const title = 'Moswen Studio | Generador Auto-Brand para Brokers'
const description =
  'Sube tu logo, foto y datos una sola vez y genera campañas profesionales en español e inglés para Taxes 2027, LLCs, crédito y seguros en segundos.'

export const metadata = {
  title,
  description,
  alternates: { canonical: '/studio' },
  openGraph: {
    type: 'website',
    siteName: 'Moswen Designs',
    locale: 'es_419',
    title,
    description,
  },
}

const StudioPage = () => <MoswenStudio />

export default StudioPage
