'use client'

/**
 * Global next/image loader (see images.loaderFile in next.config.mjs).
 *
 * Photos are resized and converted by the CDN that stores them (Sanity),
 * so they don't go through — or count towards the limits of — Vercel's
 * Image Optimization.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}): string {
  if (src.startsWith('https://cdn.sanity.io/images/')) {
    const url = new URL(src)
    url.searchParams.set('auto', 'format') // AVIF/WebP where supported
    url.searchParams.set('fit', 'max') // never upscale
    url.searchParams.set('w', String(width))
    url.searchParams.set('q', String(quality ?? 85))
    return url.toString()
  }

  if (src.startsWith('https://framerusercontent.com/images/')) {
    // Legacy fallback images; Framer only offers these fixed sizes
    const size = [512, 1024, 2048, 4096].find((s) => s >= width) ?? 4096
    const url = new URL(src)
    url.searchParams.set('scale-down-to', String(size))
    return url.toString()
  }

  // Local files in /public are served as they are
  return src
}
