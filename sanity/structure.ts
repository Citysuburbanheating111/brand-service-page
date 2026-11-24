import type {DefaultDocumentNodeResolver, StructureResolver} from 'sanity/structure'
import {BrandPageQcPane} from './brand-page-qc-pane'

// Studio sidebar: only the brand pages. The service pages, areas and settings in the same project are edited in
// the Service Pages Studio, not here.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([S.documentTypeListItem('brandPage').title('Brand pages')])

// Each brand page has its form and the "QC" tab that lists everything locking Publish.
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, {schemaType}) => {
  if (schemaType === 'brandPage') return S.document().views([S.view.form(), S.view.component(BrandPageQcPane).title('QC')])
  return S.document().views([S.view.form()])
}
