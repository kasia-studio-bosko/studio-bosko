'use client'

import { useState, FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import type { FormQuestion } from '@/lib/sanity/queries'

/**
 * fieldIds that are always rendered as hardcoded contact fields above the
 * dynamic question list.  Any CMS question whose fieldId matches one of these
 * (case-insensitive) is silently skipped to prevent duplicates when Sanity
 * Studio has those fields in the formQuestions array.
 */
const RESERVED_FIELD_IDS = new Set(['firstname', 'lastname', 'email'])

/** Same check as app/api/inquire/route.ts */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Hardcoded fallback questions — rendered only when Sanity is unreachable
 * and no CMS questions are provided.  Mirrors the original static form.
 */
const FALLBACK_QUESTIONS: FormQuestion[] = [
  { fieldId: 'phone',       fieldType: 'tel',      label: '',  required: false, options: [] },
  { fieldId: 'address',     fieldType: 'text',     label: '',  required: false, options: [] },
  { fieldId: 'serviceType', fieldType: 'select',   label: '',  required: true,  options: [] },
  { fieldId: 'investment',  fieldType: 'select',   label: '',  required: true,  options: [] },
  { fieldId: 'description', fieldType: 'textarea', label: '',  required: false, options: [] },
]

interface InquireFormProps {
  /** Dynamic questions from the CMS.  undefined = CMS unavailable; [] = intentionally empty. */
  formQuestions?: FormQuestion[]
  /** Override labels for the fixed contact fields */
  labelFirstName?: string
  labelLastName?: string
  labelEmail?: string
  labelSubmit?: string
  /** @deprecated Legacy fallback — only used when formQuestions is undefined */
  serviceOptions?: string[]
  /** @deprecated Legacy fallback — only used when formQuestions is undefined */
  budgetOptions?: string[]
}

export default function InquireForm({
  formQuestions,
  labelFirstName,
  labelLastName,
  labelEmail,
  labelSubmit,
  serviceOptions: legacyServiceOptions,
  budgetOptions:  legacyBudgetOptions,
}: InquireFormProps = {}) {
  const t = useTranslations('inquire')
  const router = useRouter()

  const [firstName,     setFirstName]     = useState('')
  const [lastName,      setLastName]      = useState('')
  const [email,         setEmail]         = useState('')
  const [dynamicFields, setDynamicFields] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  // fieldId -> error message, filled when someone tries to send an incomplete form
  const [errors, setErrors] = useState<Record<string, string>>({})

  const clearError = (fieldId: string) =>
    setErrors((prev) => {
      if (!prev[fieldId]) return prev
      const next = { ...prev }
      delete next[fieldId]
      return next
    })

  const setField = (fieldId: string, value: string) => {
    setDynamicFields((prev) => ({ ...prev, [fieldId]: value }))
    clearError(fieldId)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const form = e.currentTarget as HTMLFormElement

    // Every question marked with * must be answered (spaces don't count)
    const found: Record<string, string> = {}
    if (!firstName.trim()) found.firstName = t('errorRequired')
    if (!lastName.trim())  found.lastName  = t('errorRequired')
    if (!email.trim())     found.email     = t('errorRequired')
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = t('errorEmail')
    for (const q of questions) {
      if (q.required && !(dynamicFields[q.fieldId] ?? '').trim()) found[q.fieldId] = t('errorRequired')
    }
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setStatus('idle')
      // Take the visitor to the first unanswered question
      const first = Array.from(form.elements).find(
        (el) => (el as HTMLInputElement).name in found
      ) as HTMLElement | undefined
      first?.focus()
      return
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...dynamicFields, firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() }),
      })
      if (res.ok) {
        router.push('/thankyou')
        return
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const inputClass =
    'w-full bg-transparent border-b border-[#ede8e2]/25 py-3.5 text-[15px] font-cadiz text-[#ede8e2] placeholder:text-[#ede8e2]/40 focus:outline-none focus:border-[#ede8e2]/70 transition-colors duration-200'

  const selectClass =
    'w-full bg-transparent border-b border-[#ede8e2]/25 py-3.5 text-[15px] font-cadiz text-[#ede8e2] focus:outline-none focus:border-[#ede8e2]/70 transition-colors duration-200 appearance-none cursor-pointer'

  const errorProps = (fieldId: string) =>
    errors[fieldId]
      ? { 'aria-invalid': true, 'aria-describedby': `${fieldId}-error` }
      : {}
  const errorBorder = (fieldId: string) => (errors[fieldId] ? '!border-red-400' : '')
  const errorText = (fieldId: string) =>
    errors[fieldId] ? (
      <p id={`${fieldId}-error`} className="mt-2 text-sm font-cadiz text-red-400">
        {errors[fieldId]}
      </p>
    ) : null

  // Decide which questions to render
  // formQuestions == null  → CMS unavailable or field not set → use legacy fallback
  // formQuestions === []   → CMS says: no extra questions
  // formQuestions.length>0 → render CMS questions
  // Note: GROQ returns null (not undefined) for unset array fields
  const useLegacy = formQuestions == null

  // Safely coerce t.raw() array values — returns [] if key is missing or null at build time
  const rawSvcOpts = Array.isArray(legacyServiceOptions ?? t.raw('serviceOptions'))
    ? (legacyServiceOptions ?? (t.raw('serviceOptions') as string[]))
    : ([] as string[])
  const rawBudgetOpts = Array.isArray(legacyBudgetOptions ?? t.raw('budgetOptions'))
    ? (legacyBudgetOptions ?? (t.raw('budgetOptions') as string[]))
    : ([] as string[])

  const questions: FormQuestion[] = (useLegacy
    ? FALLBACK_QUESTIONS.map((q) => {
        // Hydrate labels + options from translation keys for the legacy fallback
        if (q.fieldId === 'phone')       return { ...q, label: t('formPhone') }
        if (q.fieldId === 'address')     return { ...q, label: t('formAddress') }
        if (q.fieldId === 'serviceType') return {
          ...q,
          label:   t('serviceLabel'),
          options: rawSvcOpts.map((l) => ({ label: l })),
        }
        if (q.fieldId === 'investment')  return {
          ...q,
          label:   t('budgetLabel'),
          options: rawBudgetOpts.map((l) => ({ label: l })),
        }
        if (q.fieldId === 'description') return { ...q, label: t('messageLabel') }
        return q
      })
    : (formQuestions ?? [])
  // Strip any CMS question that duplicates a hardcoded contact field
  ).filter((q) => !RESERVED_FIELD_IDS.has(q.fieldId.toLowerCase()))

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>

      {/* ── Fixed contact fields ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <input
            type="text"
            name="firstName"
            value={firstName}
            onChange={(e) => { setFirstName(e.target.value); clearError('firstName') }}
            placeholder={`${labelFirstName ?? t('formFirstName')}*`}
            required
            className={`${inputClass} ${errorBorder('firstName')}`}
            {...errorProps('firstName')}
            autoComplete="given-name"
          />
          {errorText('firstName')}
        </div>
        <div>
          <input
            type="text"
            name="lastName"
            value={lastName}
            onChange={(e) => { setLastName(e.target.value); clearError('lastName') }}
            placeholder={`${labelLastName ?? t('formLastName')}*`}
            required
            className={`${inputClass} ${errorBorder('lastName')}`}
            {...errorProps('lastName')}
            autoComplete="family-name"
          />
          {errorText('lastName')}
        </div>
      </div>

      <div>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); clearError('email') }}
          placeholder={`${labelEmail ?? t('formEmail')}*`}
          required
          className={`${inputClass} ${errorBorder('email')}`}
          {...errorProps('email')}
          autoComplete="email"
        />
        {errorText('email')}
      </div>

      {/* ── Dynamic questions from CMS ── */}
      {(questions ?? []).map((q) => {
        const value       = dynamicFields[q.fieldId] ?? ''
        const placeholder = q.required ? `${q.label}*` : q.label

        if (q.fieldType === 'textarea') {
          return (
            <div key={q.fieldId}>
            <textarea
              name={q.fieldId}
              value={value}
              onChange={(e) => setField(q.fieldId, e.target.value)}
              placeholder={placeholder}
              required={q.required}
              rows={6}
              className={`${inputClass} resize-none ${errorBorder(q.fieldId)}`}
              {...errorProps(q.fieldId)}
            />
            {errorText(q.fieldId)}
            </div>
          )
        }

        if (q.fieldType === 'select') {
          const opts = q.options ?? []
          return (
            <div key={q.fieldId}>
            <div className="relative">
              <select
                name={q.fieldId}
                value={value}
                onChange={(e) => setField(q.fieldId, e.target.value)}
                required={q.required}
                className={`${selectClass} ${!value ? 'text-[#ede8e2]/40' : ''} ${errorBorder(q.fieldId)}`}
                {...errorProps(q.fieldId)}
              >
                <option value="" disabled className="bg-[#2d1d17] text-[#ede8e2]">
                  {placeholder}
                </option>
                {opts.map((opt) => (
                  <option key={opt.label} value={opt.label} className="bg-[#2d1d17] text-[#ede8e2]">
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[#ede8e2]/40">
                ↓
              </div>
            </div>
            {errorText(q.fieldId)}
            </div>
          )
        }

        // text | tel
        return (
          <div key={q.fieldId}>
          <input
            type={q.fieldType}
            name={q.fieldId}
            value={value}
            onChange={(e) => setField(q.fieldId, e.target.value)}
            placeholder={placeholder}
            required={q.required}
            className={`${inputClass} ${errorBorder(q.fieldId)}`}
            autoComplete={q.fieldType === 'tel' ? 'tel' : undefined}
            {...errorProps(q.fieldId)}
          />
          {errorText(q.fieldId)}
          </div>
        )
      })}

      {/* ── Submit ── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={status === 'loading'}
          className="btn-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'loading' ? '…' : (labelSubmit ?? t('submitButton'))}
        </button>
        {Object.keys(errors).length > 0 && (
          <p role="alert" className="text-sm font-cadiz text-red-400">
            {t('errorIncomplete')}
          </p>
        )}
        {status === 'error' && (
          <p className="text-sm font-cadiz text-red-400">
            {t('formError')}
          </p>
        )}
      </div>

    </form>
  )
}
