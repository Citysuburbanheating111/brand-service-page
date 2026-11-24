'use client'

// The brand pages Studio, built into the site at /brands/studio. Same project (boolyxr0) and brandPage schema as
// the Service Pages Studio, plus a Presentation tab that shows each page as it will look, drafts included.
import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {defineDocuments, defineLocations, presentationTool} from 'sanity/presentation'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './sanity/schemaTypes'
import {defaultDocumentNode, structure} from './sanity/structure'

const projectId = process.env.NEXT_SANITY_PROJECT_ID || 'boolyxr0'
const dataset = process.env.NEXT_SANITY_DATASET || 'production'

// A page's `path` (/carrier/furnace-repair-chicago/) is served under /brands.
const pagePath = (path?: string) => (path ? `/brands${path}` : '/brands/')

export default defineConfig({
  name: 'default',
  title: 'City & Suburban brand pages',
  projectId,
  dataset,
  basePath: '/brands/studio',
  plugins: [
    structureTool({structure, defaultDocumentNode}),
    presentationTool({
      previewUrl: {initial: '/brands/', previewMode: {enable: '/brands/api/draft-mode/enable/', disable: '/brands/api/draft-mode/disable/'}},
      resolve: {
        mainDocuments: defineDocuments([
          {route: '/brands/:brand/:slug/', filter: `_type == "brandPage" && path == "/" + $brand + "/" + $slug + "/"`},
        ]),
        locations: {
          brandPage: defineLocations({
            select: {title: 'title', path: 'path'},
            resolve: (doc) => ({
              locations: [
                {title: doc?.title || 'Brand page', href: pagePath(doc?.path)},
                {title: 'All brands', href: '/brands/'},
              ],
            }),
          }),
        },
      },
    }),
    visionTool(),
  ],
  schema: {types: schemaTypes},
})
