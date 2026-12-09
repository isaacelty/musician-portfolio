import configPromise from '@/payload.config'
import { getPayload } from 'payload'

let instance: Awaited<ReturnType<typeof getPayload>> | null = null

export const getPayloadClient = async () => {
  if (!instance) {
    instance = await getPayload({ config: configPromise })
  }
  return instance
}

/** Safe wrapper: returns null instead of throwing when the DB is unreachable.
 *  Used during static-generation at build time on hosts that have no DB. */
export const getPayloadSafe = async () => {
  try {
    return await getPayloadClient()
  } catch {
    return null
  }
}
