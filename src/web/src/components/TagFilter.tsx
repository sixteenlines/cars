import { useLayoutEffect, useRef, useState } from 'react'
import { t } from '../i18n'

/**
 * Tag filter under the category chips. Phones: one row that scrolls sideways. Desktop: wraps, but at most
 * two rows until "+N more" is tapped. A selected tag that would be hidden moves to the front, so the
 * active filter always stays visible.
 */
export function TagFilter({ tags, value, onChange }: { tags: string[]; value: string | null; onChange: (tag: string | null) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(0)

  // Count the chips that fall below the two-row cap (0 on phones, where the row doesn't wrap).
  useLayoutEffect(() => {
    const el = row.current
    if (!el || open) return
    const measure = () => {
      const limit = el.clientHeight
      setHidden([...el.children].filter(c => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight > limit + 1).length)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, tags])

  const visibleCount = tags.length - hidden
  const ordered = !open && value && tags.indexOf(value) >= visibleCount
    ? [value, ...tags.filter(x => x !== value)] : tags

  return (
    <div className="tag-filter" role="group" aria-label="Tags">
      <div className="tag-filter-head">
        <span className="tag-filter-label">Tags</span>
        {(open || hidden > 0) && (
          <button type="button" className="tag-filter-more" aria-expanded={open} onClick={() => setOpen(o => !o)}>
            {open ? t('Show less', 'Weniger') : t(`+${hidden} more`, `+${hidden} weitere`)}
          </button>
        )}
      </div>
      <div ref={row} className={`chips${open ? '' : ' capped'}`}>
        {ordered.map(tag => (
          <button key={tag} type="button" className={`chip chip-tag ${value === tag ? 'active' : ''}`}
            onClick={() => onChange(value === tag ? null : tag)}>#{tag}</button>
        ))}
      </div>
    </div>
  )
}
