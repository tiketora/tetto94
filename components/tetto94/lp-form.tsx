// 'use client'

// import { useState } from 'react'
// import { Loader2, CheckCircle2, ArrowRight, Phone } from 'lucide-react'
// import { trackFormSubmit, trackPhoneClick } from '@/lib/gtag'
// import { T94Button } from '@/components/tetto94/ds/t94-button'
// import { T94Field, T94Textarea } from '@/components/tetto94/ds/t94-field'
// import { cn } from '@/lib/utils'

// interface LPFormData {
//   nome_cognome: string
//   telefono: string
//   citta: string
//   messaggio: string
// }

// interface Props {
//   region: string
//   formId: string  // unique per page instance (top/bottom)
//   pageId: string  // e.g. 'lp_veneto' — sent to GA4/Ads for attribution
//   service?: string  // e.g. 'Coibentazione Tetto' — defaults to the rifacimento LPs' original value
//   bare?: boolean  // render without the outer card (when the parent already provides one)
// }

// export default function LPForm({ region, formId, pageId, service = 'Rifacimento Tetto', bare = false }: Props) {
//   const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
//   const [errorMsg, setErrorMsg] = useState('')
//   const [form, setForm] = useState<LPFormData>({
//     nome_cognome: '',
//     telefono: '',
//     citta: '',
//     messaggio: '',
//   })

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setStatus('loading')
//     setErrorMsg('')
//     try {
//       const res = await fetch('/api/contact', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           nome: form.nome_cognome.split(' ')[0] ?? form.nome_cognome,
//           cognome: form.nome_cognome.split(' ').slice(1).join(' ') ?? '',
//           telefono: form.telefono,
//           citta: form.citta,
//           messaggio: form.messaggio,
//           servizio: `${service} — ${region}`,
//         }),
//       })
//       const json = await res.json()
//       if (!res.ok) {
//         setErrorMsg(json.error ?? "Errore durante l'invio. Riprova.")
//         setStatus('error')
//         return
//       }
//       setStatus('success')
//       trackFormSubmit({ service: `${service} — ${region}`, city: form.citta, page_id: pageId })
//     } catch {
//       setErrorMsg('Errore di rete. Controlla la connessione e riprova.')
//       setStatus('error')
//     }
//   }

//   return (
//     <div
//       className={cn(
//         't94-type',
//         !bare && 'rounded-[14px] border border-t94-border bg-white p-5 md:p-8',
//       )}
//     >
//       {status === 'success' ? (
//         <div className="flex flex-col items-center justify-center gap-4 py-10 text-center" role="status">
//           <span className="flex size-16 items-center justify-center rounded-full bg-t94-green/10">
//             <CheckCircle2 className="size-8 text-t94-green" aria-hidden="true" />
//           </span>
//           <h3 className="t94-h3">Richiesta Inviata!</h3>
//           <p className="t94-small max-w-xs">
//             Grazie! Un nostro tecnico ti contatterà entro 24 ore per organizzare il sopralluogo gratuito in {region}.
//           </p>
//           <a
//             href="tel:+393516519363"
//             onClick={() => trackPhoneClick('lp_success')}
//             className="mt-1 inline-flex min-h-[48px] items-center gap-2 font-t94 text-[17px] font-semibold text-t94-red"
//           >
//             <Phone className="size-[18px]" aria-hidden="true" />
//             Oppure chiamaci subito: +39 351 651 9363
//           </a>
//         </div>
//       ) : (
//         <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
//           <T94Field
//             id={`${formId}-nome`}
//             name="nome_cognome"
//             type="text"
//             label="Nome e Cognome"
//             autoComplete="name"
//             required
//             value={form.nome_cognome}
//             onChange={handleChange}
//           />

//           <T94Field
//             id={`${formId}-tel`}
//             name="telefono"
//             type="tel"
//             label="Numero di telefono"
//             autoComplete="tel"
//             inputMode="tel"
//             required
//             value={form.telefono}
//             onChange={handleChange}
//           />

//           <T94Field
//             id={`${formId}-citta`}
//             name="citta"
//             type="text"
//             label="Città"
//             autoComplete="address-level2"
//             required
//             value={form.citta}
//             onChange={handleChange}
//           />

//           <T94Textarea
//             id={`${formId}-msg`}
//             name="messaggio"
//             label="Descrivi il problema"
//             optionalLabel="opzionale"
//             rows={3}
//             value={form.messaggio}
//             onChange={handleChange}
//           />

//           {status === 'error' && errorMsg ? (
//             <div
//               role="alert"
//               className="rounded-t94 border border-t94-red/40 bg-t94-red/5 px-4 py-3 font-t94 text-[15px] text-t94-red"
//             >
//               {errorMsg}
//             </div>
//           ) : null}

//           <T94Button type="submit" fullWidth disabled={status === 'loading'} className="mt-1">
//             {status === 'loading' ? (
//               <>
//                 <Loader2 className="size-5 animate-spin" aria-hidden="true" />
//                 Invio in corso...
//               </>
//             ) : (
//               <>
//                 Richiedi un sopralluogo gratuito
//                 <ArrowRight className="size-5" aria-hidden="true" />
//               </>
//             )}
//           </T94Button>

//           <p className="t94-small text-center">Nessun vincolo · Risposta entro 24 ore · Garanzia 10 anni</p>
//         </form>
//       )}
//     </div>
//   )
// }


'use client'

import { useEffect, useState } from 'react'
import { Loader2, CheckCircle2, ArrowRight, Phone } from 'lucide-react'
import { trackFormSubmit, trackPhoneClick } from '@/lib/gtag'
import { captureGclid, getGclid } from '@/lib/gclid'
import { OTHER_PROVINCE, PROVINCES, SERVICE_NEEDS } from '@/lib/provinces'
import { T94Button } from '@/components/tetto94/ds/t94-button'
import { T94Field } from '@/components/tetto94/ds/t94-field'
import { cn } from '@/lib/utils'

interface Props {
  region: string
  formId: string // unique per page instance (top/bottom)
  pageId: string // e.g. 'lp_veneto' — sent to GA4/Ads for attribution
  service?: string // kept for backwards compatibility with existing page templates
  bare?: boolean // render without the outer card (when the parent already provides one)
}

export default function LPForm({ region, formId, pageId, service = 'Rifacimento Tetto', bare = false }: Props) {
  const [step, setStep] = useState<1 | 2>(1)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [stepError, setStepError] = useState('')
  const [bisogno, setBisogno] = useState('')
  const [provincia, setProvincia] = useState('')
  const [nome, setNome] = useState('')
  const [telefono, setTelefono] = useState('')

  useEffect(() => {
    captureGclid()
  }, [])

  const goNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bisogno) return setStepError('Seleziona di cosa hai bisogno.')
    if (!provincia) return setStepError("Seleziona la provincia dell'immobile.")
    setStepError('')
    setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    const [first, ...rest] = nome.trim().split(/\s+/)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: first ?? nome,
          cognome: rest.join(' '),
          telefono,
          citta: provincia,
          provincia,
          bisogno,
          gclid: getGclid(),
          servizio: `${bisogno} — ${region}`,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setErrorMsg(json.error ?? "Errore durante l'invio. Riprova.")
        setStatus('error')
        return
      }
      setStatus('success')
      trackFormSubmit({ service: `${bisogno} — ${region}`, city: provincia, page_id: pageId })
    } catch {
      setErrorMsg('Errore di rete. Controlla la connessione e riprova.')
      setStatus('error')
    }
  }

  const selectClasses =
    'w-full min-h-[54px] rounded-t94 border border-t94-border bg-white px-4 font-t94 text-[18px] text-t94-text ' +
    'focus-visible:outline-none focus-visible:border-t94-dark focus-visible:ring-2 focus-visible:ring-t94-dark/20'

  return (
    <div className={cn('t94-type', !bare && 'rounded-[14px] border border-t94-border bg-white p-5 md:p-8')}>
      {status === 'success' ? (
        <div className="flex flex-col items-center justify-center gap-4 py-10 text-center" role="status">
          <span className="flex size-16 items-center justify-center rounded-full bg-t94-green/10">
            <CheckCircle2 className="size-8 text-t94-green" aria-hidden="true" />
          </span>
          <h3 className="t94-h3">Richiesta Inviata!</h3>
          <p className="t94-small max-w-xs">
            Grazie! Un nostro tecnico ti contatterà entro 24 ore per organizzare il sopralluogo gratuito in {region}.
          </p>
          <a
            href="tel:+393516519363"
            onClick={() => trackPhoneClick('lp_success')}
            className="mt-1 inline-flex min-h-[48px] items-center gap-2 font-t94 text-[18px] font-bold text-t94-dark"
          >
            <Phone className="size-5" aria-hidden="true" />
            Chiama subito: 351 651 9363
          </a>
        </div>
      ) : step === 1 ? (
        <form id={formId} onSubmit={goNext} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="font-t94 text-[15px] font-semibold text-t94-dark">Di cosa hai bisogno?</legend>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_NEEDS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={bisogno === opt}
                  onClick={() => setBisogno(opt)}
                  className={cn(
                    'min-h-[54px] rounded-t94 border px-3 font-t94 text-[17px] font-semibold transition-colors',
                    bisogno === opt
                      ? 'border-t94-dark bg-t94-dark text-white'
                      : 'border-t94-border bg-white text-t94-dark hover:border-t94-dark',
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-provincia`} className="font-t94 text-[15px] font-semibold text-t94-dark">
              Provincia dell&apos;immobile
            </label>
            <select
              id={`${formId}-provincia`}
              value={provincia}
              onChange={(e) => setProvincia(e.target.value)}
              className={selectClasses}
            >
              <option value="">Seleziona la provincia</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value={OTHER_PROVINCE}>{OTHER_PROVINCE}</option>
            </select>
            {provincia === OTHER_PROVINCE ? (
              <p className="t94-small">Al momento lavoriamo in Veneto, Friuli-Venezia Giulia ed Emilia-Romagna.</p>
            ) : null}
          </div>

          {stepError ? (
            <div role="alert" className="font-t94 text-[15px] text-t94-red">
              {stepError}
            </div>
          ) : null}

          <T94Button type="submit" fullWidth className="mt-1">
            Avanti
            <ArrowRight className="size-5" aria-hidden="true" />
          </T94Button>

          <p className="t94-small text-center">Nessun vincolo · Risposta entro 24 ore · Garanzia 10 anni</p>
        </form>
      ) : (
        <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
          <T94Field
            id={`${formId}-nome`}
            name="nome_cognome"
            type="text"
            label="Nome e Cognome"
            autoComplete="name"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <T94Field
            id={`${formId}-tel`}
            name="telefono"
            type="tel"
            label="Telefono"
            autoComplete="tel"
            inputMode="tel"
            required
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />

          {status === 'error' && errorMsg ? (
            <div
              role="alert"
              className="rounded-t94 border border-t94-red/40 bg-t94-red/5 px-4 py-3 font-t94 text-[15px] text-t94-red"
            >
              {errorMsg}
            </div>
          ) : null}

          <T94Button type="submit" fullWidth disabled={status === 'loading'} className="mt-1">
            {status === 'loading' ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Invio in corso...
              </>
            ) : (
              <>
                Richiedi un sopralluogo gratuito
                <ArrowRight className="size-5" aria-hidden="true" />
              </>
            )}
          </T94Button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="font-t94 text-[15px] font-semibold text-t94-text-secondary underline underline-offset-2"
          >
            Indietro
          </button>
        </form>
      )}
    </div>
  )
}
