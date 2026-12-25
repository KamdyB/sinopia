import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { rng, scrapClips } from '../lib/shapes'
import { scratch } from '../lib/sound'

// Production port of the supplied kit's paper-scrap component.
export default function Scrap({ id, shape = 'jag', tear = 0, side = 'l', seed = 1, variant = 'scrap', children }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current, p = el.firstElementChild
    const apply = () => {
      const { clip, c0, ox } = scrapClips(shape, tear, seed * 11 + 5, el.offsetWidth, el.offsetHeight, side)
      p.style.setProperty('--clip', clip); p.style.setProperty('--c0', c0); p.style.setProperty('--ox', ox + '%'); p.style.setProperty('--rot', (side === 'l' ? 14 : -14) + 'deg')
    }
    apply()
    const ro = new ResizeObserver(apply); ro.observe(el)
    return () => ro.disconnect()
  }, [shape, tear, seed, side])
  useEffect(() => {
    const el = ref.current, r = rng(seed * 7)
    el.style.setProperty('--sd', (7 + r() * 4).toFixed(1) + 's'); el.style.setProperty('--dl', (-r() * 6).toFixed(1) + 's')
    el.style.setProperty('--amp', (1 + tear * 3.2).toFixed(1) + 'px'); el.style.setProperty('--gap', Math.round(8 + tear * 26) + 'px')
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { setOn(true); scratch(0.6, 0.05); io.disconnect() } }), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const cls = (variant === 'final' ? 'final' : 'scrap ' + side) + (shape === 'hex' ? ' hex' : '') + (shape === 'heart' ? ' heart' : '') + (on ? ' on' : '')
  return <div ref={ref} id={id} className={cls}><div className="paper"><div className="in">{children}</div></div></div>
}
