'use client'

import { useEffect, useRef } from 'react'

/** A fluffy golden cat whose eyes follow the pointer. */
export function Mascot() {
  const svg = useRef<SVGSVGElement>(null)
  const pupils = useRef<SVGGElement>(null)

  useEffect(() => {
    function look(e: PointerEvent) {
      if (!svg.current || !pupils.current) return
      const box = svg.current.getBoundingClientRect()
      const dx = e.clientX - (box.left + box.width / 2)
      const dy = e.clientY - (box.top + box.height / 2)
      const reach = Math.min(1, Math.hypot(dx, dy) / 300) * 3.2
      const angle = Math.atan2(dy, dx)
      pupils.current.setAttribute('transform', `translate(${Math.cos(angle) * reach} ${Math.sin(angle) * reach})`)
    }
    window.addEventListener('pointermove', look)
    return () => window.removeEventListener('pointermove', look)
  }, [])

  return (
    <svg ref={svg} viewBox="0 0 120 120" className="size-28 sm:size-36" aria-hidden="true">
      <path d="M20 50 L24 10 L54 30 Z" fill="#d98e3a" />
      <path d="M100 50 L96 10 L66 30 Z" fill="#d98e3a" />
      <path d="M27 40 L29 20 L44 31 Z" fill="#f7c9a8" />
      <path d="M93 40 L91 20 L76 31 Z" fill="#f7c9a8" />
      <g fill="#e8a54b">
        <circle cx="60" cy="66" r="43" />
        <circle cx="19" cy="74" r="14" />
        <circle cx="101" cy="74" r="14" />
        <circle cx="29" cy="97" r="13" />
        <circle cx="91" cy="97" r="13" />
        <circle cx="60" cy="104" r="14" />
      </g>
      <g stroke="#c9802c" strokeWidth="3" strokeLinecap="round">
        <path d="M60 28 V40" />
        <path d="M49 31 L51 41" />
        <path d="M71 31 L69 41" />
      </g>
      <ellipse cx="60" cy="80" rx="25" ry="19" fill="#fbe0b4" />
      <circle cx="42" cy="63" r="10" fill="#fff" />
      <circle cx="78" cy="63" r="10" fill="#fff" />
      <g ref={pupils}>
        <circle cx="42" cy="63" r="6" fill="#3a2413" />
        <circle cx="78" cy="63" r="6" fill="#3a2413" />
        <circle cx="44" cy="61" r="2" fill="#fff" />
        <circle cx="80" cy="61" r="2" fill="#fff" />
      </g>
      <path d="M55.5 74 H64.5 L60 79.5 Z" fill="#e8798a" strokeLinejoin="round" stroke="#e8798a" strokeWidth="1.5" />
      <g fill="none" stroke="#7a4a22" strokeWidth="2" strokeLinecap="round">
        <path d="M60 80 Q55 88 49 83" />
        <path d="M60 80 Q65 88 71 83" />
        <path d="M36 80 L16 77" />
        <path d="M36 85 L17 89" />
        <path d="M84 80 L104 77" />
        <path d="M84 85 L103 89" />
      </g>
    </svg>
  )
}
