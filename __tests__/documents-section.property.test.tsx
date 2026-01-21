/**
 * Feature: enhanced-application-user-details, Property 9: All documents are rendered with links
 * Validates: Requirements 2.6
 */

import * as fc from "fast-check"
import { render } from "@testing-library/react"
import DocumentsSection from "@/components/applications/documents-section"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for documents array
const documentArbitrary = fc.record({
  id: fc.uuid(),
  document_type: fc.constantFrom("mykad_front", "mykad_back", "sijil"),
  file_url: fc.webUrl(),
  file_name: fc.string({ minLength: 5, maxLength: 50 }).map((name) => `${name}.pdf`),
  file_size: fc.oneof(fc.integer({ min: 1000, max: 10000000 }), fc.constant(null)),
})

const documentsArrayArbitrary = fc.array(documentArbitrary, { minLength: 0, maxLength: 10 }) as fc.Arbitrary<
  ApplicationWithDetails["documents"]
>

describe("Documents Section Rendering", () => {
  test("all documents are rendered", () => {
    fc.assert(
      fc.property(documentsArrayArbitrary, (documents) => {
        const { container } = render(<DocumentsSection documents={documents} />)

        if (documents.length === 0) {
          expect(container.textContent).toContain("No documents uploaded")
        } else {
          // Each document should have its file name in the rendered output
          documents.forEach((doc) => {
            expect(container.textContent).toContain(doc.file_name)
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("all documents have download links", () => {
    fc.assert(
      fc.property(documentsArrayArbitrary, (documents) => {
        const { container } = render(<DocumentsSection documents={documents} />)

        if (documents.length > 0) {
          // Count the number of download links
          const links = container.querySelectorAll('a[href]')
          const downloadLinks = Array.from(links).filter((link) => {
            const href = link.getAttribute("href")
            return documents.some((doc) => doc.file_url === href)
          })

          // Should have at least as many download links as documents
          expect(downloadLinks.length).toBeGreaterThanOrEqual(documents.length)

          // Each document URL should be present in the rendered links
          documents.forEach((doc) => {
            const hasLink = Array.from(links).some((link) => link.getAttribute("href") === doc.file_url)
            expect(hasLink).toBe(true)
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("document count matches array length", () => {
    fc.assert(
      fc.property(documentsArrayArbitrary, (documents) => {
        const { container } = render(<DocumentsSection documents={documents} />)

        if (documents.length > 0) {
          // Verify all document file names are present
          const renderedText = container.textContent || ""
          const foundDocuments = documents.filter((doc) => renderedText.includes(doc.file_name))

          expect(foundDocuments.length).toBe(documents.length)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("empty documents array shows appropriate message", () => {
    const { container } = render(<DocumentsSection documents={[]} />)

    expect(container.textContent).toContain("No documents uploaded")
  })

  test("document types are displayed with labels", () => {
    fc.assert(
      fc.property(documentsArrayArbitrary, (documents) => {
        const { container } = render(<DocumentsSection documents={documents} />)

        const documentTypeLabels: Record<string, string> = {
          mykad_front: "MyKad (Front)",
          mykad_back: "MyKad (Back)",
          sijil: "SIJIL Certificate",
        }

        // Check that document type labels are present for documents that exist
        const uniqueTypes = [...new Set(documents.map((d) => d.document_type))]
        uniqueTypes.forEach((type) => {
          if (documentTypeLabels[type]) {
            expect(container.textContent).toContain(documentTypeLabels[type])
          }
        })

        return true
      }),
      { numRuns: 100 }
    )
  })
})
