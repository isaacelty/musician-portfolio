import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor } from '../access'

const SIZES = [
  { name: 'card', width: 640, height: 640 },
  { name: 'detail', width: 1080, height: 1080 },
  { name: 'hero', width: 1920, height: 1080 },
]

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: isOwnerOrEditor,
    delete: isOwnerOrEditor,
    read: () => true,
    update: isOwnerOrEditor,
  },
  upload: {
    mimeTypes: ['image/*', 'audio/*', 'application/pdf', 'application/zip'],
    disableLocalStorage: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    imageSizes: SIZES,
    adminThumbnail: 'card',
    focalPoint: false,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      // Alt required for images; validated in beforeChange hook (AC-10.2.3)
    },
    {
      name: 'kind',
      type: 'select',
      options: ['image', 'audio', 'document'],
      defaultValue: 'image',
      admin: { hidden: true },
    },
    {
      name: 'waveformPeaks',
      type: 'json',
      admin: { hidden: true }, // precomputed peaks for audio previews
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const file = req.files?.file
        const single = Array.isArray(file) ? file[0] : file
        const mime: string = (data?.mimeType as string) || (single as { mimetype?: string } | undefined)?.mimetype || 'image'
        data.kind = mime.startsWith('audio') ? 'audio' : mime.startsWith('image') ? 'image' : 'document'
        if (data.kind === 'image') {
          if (!data.alt || !String(data.alt).trim()) {
            throw new Error('Alt text is required for all images (accessibility + SEO).')
          }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, data, req, operation }) => {
        // Precompute waveform peaks for audio previews (AC-3.2.2)
        if (data?.kind === 'audio' && operation === 'create') {
          try {
            const peaks = await computePeaksFromBuffer(req)
            if (peaks && req.payload) {
              await req.payload.update({
                collection: 'media',
                id: doc.id,
                data: { waveformPeaks: peaks },
              })
            }
          } catch {
            // peak computation is best-effort; player falls back to a flat bar
          }
        }
        return doc
      },
    ],
  },
}

async function computePeaksFromBuffer(req: any): Promise<number[] | null> {
  const file = req.files?.file
  if (!file?.data?.length) return null
  // 64 buckets of RMS-ish energy from the raw buffer (approximation is fine for the visual)
  const data: Buffer = file.data
  const buckets = 64
  const size = Math.floor(data.length / buckets)
  if (size === 0) return null
  const peaks: number[] = []
  for (let i = 0; i < buckets; i++) {
    let sum = 0
    for (let j = 0; j < size; j++) {
      const v = data[i * size + j]
      sum += v * v
    }
    peaks.push(Math.min(1, Math.sqrt(sum / size) / 60))
  }
  return peaks
}
