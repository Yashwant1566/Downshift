import { useEffect, useId, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Layers, RotateCcw, Table2 } from 'lucide-react'
import { money, percentChange, signed } from '../lib/estimates.js'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'
import './CostStack.css'

/** @typedef {import('../lib/estimates.js').Rows} Rows */

// Each plate has a top, two bevels and a lit edge. Geometry stays fixed during playback.
const face = 'M148 4 Q160 -2 172 4 L312 70 Q328 78 312 86 L172 152 Q160 158 148 152 L8 86 Q-8 78 8 70Z'
const edge = 'M0 78 Q0 82 8 86 L148 152 Q160 158 172 152 L312 86 Q320 82 320 78'

/** @param {{index: number}} props */
function Plate({ index }) {
  const uid = useId()
  return (
    <div className={`plate tone-${index}`} aria-hidden="true">
      <svg viewBox="0 0 320 182" fill="none">
        <defs>
          <linearGradient id={uid + 'surface'} x2="0.5" y2="1">
            <stop stopColor="var(--light)" />
            <stop offset="1" stopColor="var(--top)" />
          </linearGradient>
          <linearGradient id={uid + 'sides'}>
            <stop stopColor="var(--side)" />
            <stop offset=".46" stopColor="var(--side)" />
            <stop offset=".5" stopColor="var(--rim)" />
            <stop offset=".55" stopColor="var(--shade)" />
            <stop offset="1" stopColor="var(--shade)" />
          </linearGradient>
        </defs>
        <g fill="var(--color-ink)" stroke="var(--color-ink)" strokeLinejoin="round"
          transform="translate(8 38) scale(.95)" pointerEvents="none">
          <path d={face} strokeWidth="30" opacity=".02" />
          <path d={face} strokeWidth="20" opacity=".035" />
          <path d={face} strokeWidth="10" opacity=".055" />
          <path d={face} opacity=".085" />
        </g>
        <path d="M0 78 H320 V103 Q320 107 312 111 L172 177 Q160 183 148 177 L8 111 Q0 107 0 103Z"
          fill={`url(#${uid}sides)`} />
        <path d={face} fill={`url(#${uid}surface)`} />
        <path d={edge} stroke="white" strokeOpacity=".45" strokeWidth="1.6" />
        <path d={edge} transform="translate(0 22)" stroke="white" strokeOpacity=".13" />
        <g transform="matrix(1 .47 0 1 20 104)" fill="white">
          <circle r="2.5" /><circle cx="10" r="2.5" opacity=".7" /><circle cx="20" r="2.5" opacity=".4" />
        </g>
        <path d="M273 116 300 103" stroke="white" strokeOpacity=".62" strokeWidth="3" strokeLinecap="round" />
        {index === 0 && <path fill="white" d="M110 53 160 68 210 53V69L160 84 110 69ZM110 76 160 91 210 76V92L160 107 110 92Z" />}
      </svg>
    </div>
  )
}

/** @param {{total: number, reduced: boolean}} props */
function Counter({ total, reduced }) {
  const element = useRef(/** @type {HTMLSpanElement | null} */ (null))
  const amount = useRef(total)
  useEffect(() => {
    const update = (/** @type {number} */ value) => {
      amount.current = value
      if (element.current) element.current.textContent = money(value)
    }
    if (reduced || amount.current === total) {
      update(total)
      return
    }
    const count = animate(amount.current, total, { duration: 0.38, ease: 'easeOut', onUpdate: update })
    return () => count.stop()
  }, [total, reduced])
  return <span ref={element} aria-hidden="true" />
}

/** @param {{rows: Rows, step: number}} props */
function Ledger({ rows, step }) {
  return (
    <table className="ledger">
      <caption className="sr-only">Monthly cost after each step in US dollars</caption>
      <thead><tr><th scope="col">Step</th><th scope="col">Change</th><th scope="col">Monthly</th></tr></thead>
      <tbody>
        {rows.map(({ key, label, total, change }, i) => (
          <tr key={key} aria-current={step === i ? 'step' : undefined}>
            <th scope="row">{label}</th>
            <td className={change < 0 ? 'text-savings' : ''}>{i ? signed(change) : '—'}</td>
            <td>{money(total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** @param {{ rows: Rows, variant: 'example' | 'preview' | 'results' }} props */
export function CostStack({ rows, variant }) {
  const reduced = !!useReducedMotion()
  const last = rows.length - 1
  const [table, setTable] = useState(false)
  const stack = useRef(/** @type {HTMLElement | null} */ (null))
  const [playback, setPlayback] = useState(variant === 'results' && !reduced ? 'waiting' : 'idle')
  const [position, setPosition] = useState(playback === 'waiting' ? 0 : last)
  const step = reduced && playback !== 'idle' ? last : position
  const start = rows[0].total
  const total = rows[step].total
  const change = percentChange(start, total)
  const id = useId()

  useEffect(() => {
    if (playback === 'idle') return
    // On mobile the figures come first. Save the one reveal until the stack is in view.
    if (playback === 'waiting' && !reduced && stack.current && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio >= 0.6) setPlayback('running')
      }, { threshold: 0.6 })
      observer.observe(stack.current)
      return () => observer.disconnect()
    }
    const timer = window.setTimeout(() => {
      if (reduced || position === last) {
        setPlayback('idle')
        setPosition(last)
      } else setPosition(position + 1)
    }, reduced ? 0 : 540)
    return () => window.clearTimeout(timer)
  }, [playback, position, last, reduced])

  function replay() {
    setTable(false)
    setPlayback(reduced ? 'idle' : 'running')
    setPosition(reduced ? last : 0)
  }

  return (
    <section ref={stack} className={`cost-stack stack-${variant}`} aria-labelledby={id}>
      <div className="stack-toolbar">
        <h2 id={id} className={variant === 'example' ? 'example-label' : 'stack-title'}>
          {variant === 'example' ? 'Example' : variant === 'preview' ? 'Live preview' : 'Cost stack'}
        </h2>
        <div className="flex items-center gap-1">
          {!reduced && !table && (
            <button type="button" className="tool" onClick={replay}>
              <RotateCcw size={15} /> Replay
            </button>
          )}
          {!reduced && !table && <span className="mx-1 h-4 w-px bg-line" />}
          <button type="button" className="tool" onClick={() => setTable(!table)}>
            {table ? <Layers size={16} /> : <Table2 size={16} />}
            {table ? 'Stack' : 'Table'}
          </button>
        </div>
      </div>

      <div className="diagram">
        {table ? <Ledger rows={rows} step={step} /> : (
          <>
            <div className="drafting-grid" aria-hidden="true" />
            <p id={id + '-help'} className="sr-only">
              Select a layer to apply all changes through that step. Select it again to undo that step.
            </p>
            {rows.slice(1).map(({ key, change, label }, i) => {
              const active = step > i
              const selected = step === i + 1
              const committed = key === 'committed'
              return (
                <div key={key} className={`layer ${committed ? 'capacity' : ''}`}
                  style={{ top: `calc(var(--pitch) * ${i} + ${committed ? '2cqw' : '0px'})` }}>
                  <label htmlFor={id + key} aria-hidden="true" className="plate-position"
                    style={{
                      zIndex: last - i,
                      transform: active ? 'none' : `translate3d(14%, ${(last - i - 1) * 17}%, 0)`,
                    }}>
                    <Plate index={i} />
                  </label>
                  <button type="button" id={id + key} className="callout" aria-describedby={id + '-help'}
                    aria-labelledby={id + key + '-text'}
                    aria-pressed={active} aria-current={selected ? 'step' : undefined}
                    onClick={() => { setPlayback('idle'); setPosition(selected ? i : i + 1) }}>
                    <span className="leader" aria-hidden="true" />
                    <span className="callout-copy" id={id + key + '-text'}>
                      <span className="step-name">
                        {label}{committed && <span className="sr-only"> capacity discount of {PRODUCT_CONFIG.committedCapacityDiscountPercent}%</span>}
                      </span>
                      <strong className={change < 0 ? 'text-savings' : ''}>{signed(change)}</strong>
                    </span>
                  </button>
                </div>
              )
            })}
          </>
        )}
      </div>

      <div className="stack-bill">
        <span className="bill-label">Monthly cost</span>
        <div className="bill-figures">
          <span className="old-total">{money(start)}</span>
          <ArrowRight size={19} className="shrink-0 text-muted" />
          <strong><Counter total={total} reduced={reduced} /><span className="sr-only">{money(total)}</span></strong>
          {change && <span className={`bill-change ${total < start ? 'saving' : ''}`}>
            {total < start ? <ArrowDownRight size={16} /> : total > start ? <ArrowUpRight size={16} /> : null}
            {change.replace('-', '')}<span className="sr-only">{total < start ? ' lower' : total > start ? ' higher' : ' change'}</span>
          </span>}
        </div>
      </div>
      <span className="sr-only" role="status">
        {playback === 'idle' && `${rows[step].label}, ${money(total)} per month`}
      </span>
    </section>
  )
}
