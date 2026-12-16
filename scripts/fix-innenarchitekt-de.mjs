/**
 * Studio Bosko — Remove protected German titles from all CMS content (Nov 2026)
 *
 * "Innenarchitekt/in" is a protected professional title in Germany (Architektengesetz),
 * and "Innenarchitektur" as a service label can be read as claiming it. This scans every
 * Sanity document (published + drafts) for those terms and replaces them with
 * "Interior Design" wording. Anything it can't map is listed as UNMATCHED for manual review.
 *
 * Usage:
 *   node scripts/fix-innenarchitekt-de.mjs            # dry run, prints every change
 *   node scripts/fix-innenarchitekt-de.mjs --commit   # writes to Sanity
 *
 * Requirements:
 *   SANITY_API_READ_TOKEN in .env.local must have Editor / Write role.
 */

import { createClient } from '@sanity/client'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ── Load .env.local ───────────────────────────────────────────────────────────
try {
  const raw = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
  for (const line of raw.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    const k = t.slice(0, i).trim()
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[k]) process.env[k] = v
  }
} catch {}

const COMMIT = process.argv.includes('--commit')

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ysq1y4zp',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_READ_TOKEN,
  useCdn: false,
  perspective: 'raw',
})

// Longest / most specific phrases first.
const TABLE = [
  [
    "studierte Innenarchitektur",
    "studierte Interior Design"
  ],
  [
    "das gesamte Spektrum der Innenarchitektur ab",
    "das gesamte Spektrum des Interior Designs ab"
  ],
  [
    "Full-Service-Innenarchitektur für",
    "Full-Service-Interior-Design für"
  ],
  [
    "Ein Full-Service-Innenarchitekt übernimmt",
    "Ein Full-Service-Interior-Designer übernimmt"
  ],
  [
    "Full-Service-Innenarchitekt",
    "Full-Service-Interior-Designer"
  ],
  [
    "Full-Service Innenarchitektur",
    "Full-Service Interior Design"
  ],
  [
    "Umfassende Wohnraum-Innenarchitektur von Studio Bosko",
    "Umfassendes Interior Design für Wohnräume von Studio Bosko"
  ],
  [
    "Umfassende Innenarchitektur",
    "Umfassendes Interior Design"
  ],
  [
    "Ganzheitliche Innenarchitektur",
    "Ganzheitliches Interior Design"
  ],
  [
    "Vollständige Innenarchitekturprojekte",
    "Vollständige Interior-Design-Projekte"
  ],
  [
    "Vollständige Innenarchitektur",
    "Vollständiges Interior Design"
  ],
  [
    "einer in Berlin ansässigen Innenarchitektin",
    "einer in Berlin ansässigen Interior Designerin"
  ],
  [
    "einer Innenarchitektin",
    "einer Interior Designerin"
  ],
  [
    "Innenarchitektin Kasia Kronberger",
    "Interior Designerin Kasia Kronberger"
  ],
  [
    "Raumplanung und Innenarchitektur über",
    "Raumplanung und Grundrissgestaltung über"
  ],
  [
    "Innenarchitektur und Raumplanung",
    "Raumkonzept und Raumplanung"
  ],
  [
    "Innenarchitektur, Material- und Ausstattungsspezifikation",
    "Interior Design, Material- und Ausstattungsspezifikation"
  ],
  [
    "Innenarchitektur- und Einrichtungskonzepte",
    "Interior-Design- und Einrichtungskonzepte"
  ],
  [
    "Innenarchitekturstudio",
    "Interior-Design-Studio"
  ],
  [
    "Innenarchitektur-Studio",
    "Interior-Design-Studio"
  ],
  [
    "Innenarchitektur Studio",
    "Interior-Design-Studio"
  ],
  [
    "Innenarchitekturprojekt",
    "Interior-Design-Projekt"
  ],
  [
    "Innenarchitektur-Projekt",
    "Interior-Design-Projekt"
  ],
  [
    "Innenarchitektur Projekte",
    "Interior-Design-Projekte"
  ],
  [
    "Innenarchitektur-Leistungen",
    "Interior-Design-Leistungen"
  ],
  [
    "Innenarchitektur-Honorare",
    "Interior-Design-Honorare"
  ],
  [
    "Innenarchitektur-Beratung",
    "Interior-Design-Beratung"
  ],
  [
    "Was kostet Innenarchitektur",
    "Was kostet Interior Design"
  ],
  [
    "ob Innenarchitektur den Aufwand",
    "ob Interior Design den Aufwand"
  ],
  [
    "durchdachte Architekturplanung",
    "durchdachte Raumplanung"
  ]
]

const TERM = /Innenarchitekt|Architekturplanung/

function fix(s) {
  let out = s
  for (const [a, b] of TABLE) out = out.split(a).join(b)
  return out
}

// Walk a document and collect { path, before, after } for every string containing TERM.
function walk(node, path, hits) {
  if (typeof node === 'string') {
    if (TERM.test(node)) hits.push({ path, before: node, after: fix(node) })
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => {
      const seg = item && typeof item === 'object' && item._key ? `[_key=="${item._key}"]` : `[${i}]`
      walk(item, path + seg, hits)
    })
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('_')) continue
      walk(v, path ? `${path}.${k}` : k, hits)
    }
  }
}

const docs = await client.fetch(`*[!(_type match "sanity.*") && !(_type in ["system.group"])]`)
let changed = 0, unmatched = 0
const tx = client.transaction()

for (const doc of docs) {
  const hits = []
  walk(doc, '', hits)
  if (!hits.length) continue
  const set = {}
  for (const h of hits) {
    console.log(`\n${doc._id} (${doc._type}) → ${h.path}\n  - ${h.before}\n  + ${h.after}`)
    if (TERM.test(h.after)) { unmatched++; console.log('  !! UNMATCHED — review manually') }
    if (h.after !== h.before) { set[h.path] = h.after; changed++ }
  }
  if (Object.keys(set).length) tx.patch(doc._id, (p) => p.set(set))
}

console.log(`\n${changed} field(s) to change, ${unmatched} unmatched.`)
if (COMMIT && changed) {
  await tx.commit()
  console.log('Committed to Sanity. Vercel/ISR may take a few minutes to show it.')
} else if (!COMMIT) {
  console.log('Dry run. Re-run with --commit to write.')
}
