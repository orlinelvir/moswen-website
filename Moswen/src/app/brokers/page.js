import React from 'react'
import BrokersLanding from '@/components/sections/brokers/brokersLanding'

const title = 'Moswen para Brokers | Marca, Contenido y Leads para Tax Season 2027'
const description =
  'Contenido continuo en español e inglés, upgrade profesional sobre tu web IA en GoHighLevel, edición de video y campañas Meta Ads para brokers de taxes, LLCs, crédito y seguros.'

export const metadata = {
  title,
  description,
  alternates: { canonical: '/brokers' },
  openGraph: {
    type: 'website',
    siteName: 'Moswen Designs',
    locale: 'es_419',
    title,
    description,
  },
}

const BrokersPage = () => <BrokersLanding />

export default BrokersPage
