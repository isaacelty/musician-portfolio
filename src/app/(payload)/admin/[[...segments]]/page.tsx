/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */

import { RootPage } from '@payloadcms/next/views'

import { importMap } from '../importMap'

import configPromise from '@/payload.config'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}

const Page = ({ params, searchParams }: Args) =>
  RootPage({ config: configPromise, importMap, params, searchParams })

export default Page
