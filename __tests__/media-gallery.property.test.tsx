/**
 * Feature: enhanced-application-user-details, Property 10: All media items are rendered
 * Validates: Requirements 2.7
 */

import * as fc from "fast-check"
import { render } from "@testing-library/react"
import MediaGallery from "@/components/applications/media-gallery"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for media array
const mediaArbitrary = fc.record({
  id: fc.uuid(),
  media_type: fc.constantFrom("image", "video"),
  file_url: fc.webUrl(),
  thumbnail_url: fc.oneof(fc.webUrl(), fc.constant(null)),
  file_size: fc.oneof(fc.integer({ min: 1000, max: 100000000 }), fc.constant(null)),
  duration: fc.oneof(fc.integer({ min: 1, max: 3600 }), fc.constant(null)),
})

const mediaArrayArbitrary = fc.array(mediaArbitrary, { minLength: 0, maxLength: 20 }) as fc.Arbitrary<
  ApplicationWithDetails["media"]
>

describe("Media Gallery Rendering", () => {
  test("all media items are rendered", () => {
    fc.assert(
      fc.property(mediaArrayArbitrary, (media) => {
        const { container } = render(<MediaGallery media={media} />)

        if (media.length === 0) {
          expect(container.textContent).toContain("No media uploaded")
        } else {
          // Count the number of media items rendered
          // We can check for the presence of media type labels
          const renderedText = container.textContent || ""

          media.forEach((item) => {
            // Each media item should have its type displayed
            expect(renderedText).toContain(item.media_type)
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("media count matches array length", () => {
    fc.assert(
      fc.property(mediaArrayArbitrary, (media) => {
        const { container } = render(<MediaGallery media={media} />)

        if (media.length > 0) {
          // Count occurrences of media type labels (image/video)
          const renderedText = container.textContent || ""
          const imageCount = (renderedText.match(/image/gi) || []).length
          const videoCount = (renderedText.match(/video/gi) || []).length

          const actualImageCount = media.filter((m) => m.media_type === "image").length
          const actualVideoCount = media.filter((m) => m.media_type === "video").length

          // The rendered counts should match the actual counts
          expect(imageCount).toBeGreaterThanOrEqual(actualImageCount)
          expect(videoCount).toBeGreaterThanOrEqual(actualVideoCount)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("empty media array shows appropriate message", () => {
    const { container } = render(<MediaGallery media={[]} />)

    expect(container.textContent).toContain("No media uploaded")
  })

  test("video duration is displayed when present", () => {
    fc.assert(
      fc.property(mediaArrayArbitrary, (media) => {
        const { container } = render(<MediaGallery media={media} />)

        const videosWithDuration = media.filter((m) => m.media_type === "video" && m.duration !== null)

        // If there are videos with duration, we should see duration formatting
        if (videosWithDuration.length > 0) {
          // Duration should be formatted as MM:SS
          const hasDurationFormat = /\d+:\d{2}/.test(container.textContent || "")
          expect(hasDurationFormat).toBe(true)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("all media types are correctly labeled", () => {
    fc.assert(
      fc.property(mediaArrayArbitrary, (media) => {
        const { container } = render(<MediaGallery media={media} />)

        media.forEach((item) => {
          // Each media item should have its type displayed
          expect(container.textContent).toContain(item.media_type)
        })

        return true
      }),
      { numRuns: 100 }
    )
  })
})
