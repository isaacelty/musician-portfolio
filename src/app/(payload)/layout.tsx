/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */

import type { ServerFunctionClient } from 'payload'

import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'

import configPromise from '@/payload.config'

import { importMap } from './admin/importMap'

import '@payloadcms/next/css'

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({
    ...args,
    config: configPromise,
    importMap,
  })
}

type Props = { children?: React.ReactNode }

const Layout = ({ children }: Props) =>
  RootLayout({
    config: configPromise,
    importMap,
    serverFunction,
    children,
  })

export default Layout
