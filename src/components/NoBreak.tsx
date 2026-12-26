import { Fragment } from 'react'

/**
 * Keeps number ranges and verse references ("3-11", "56-58", "15th-13th", "1:16-17") from splitting across two lines
 * at the hyphen, and lets a line end after a slash ("Supremacy/sufficiency"). Display only: the text itself is
 * never changed.
 */
const RANGE = /(\S*\d(?:st|nd|rd|th)?[-–]\d\S*)/g

export function NoBreak({ text }: { text: string }) {
  const parts = text.split(RANGE)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part.split(/\/(?=[a-z])/i).map((piece, j) =>
            j === 0 ? (
              piece
            ) : (
              <Fragment key={j}>
                /<wbr />
                {piece}
              </Fragment>
            ),
          )
        ),
      )}
    </>
  )
}
