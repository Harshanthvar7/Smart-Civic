"use client"

import React, { useEffect, useState, useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

const SVG_ICONS = [
  <path key="drop" d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>,
  <polygon key="zap" points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
  <path key="trash" d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>,
  <g key="pin"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></g>,
  <g key="hammer"><path d="M15 12l-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15L22 10.64"/><path d="M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></g>,
  <g key="building"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01"/></g>,
  <path key="power" d="M2 22h20M12 2v20M8 22l4-15 4 15M4 8h16M4 14h16"/>,
  <g key="street"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></g>,
  <polygon key="star" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  <path key="badge" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  <path key="fire" d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
  <path key="gear" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
]

interface IconProps {
  id: number
  Svg: React.ReactNode
  x: number
  y: number
  size: number
  rotation: number
  floatOffsetX: number
  floatOffsetY: number
}

function MagneticIcon({ icon, mousePos }: { icon: IconProps, mousePos: { x: number, y: number } }) {
  const iconRef = useRef<HTMLDivElement>(null)

  // Use MotionValues to avoid React re-renders on every frame
  const magX = useMotionValue(0)
  const magY = useMotionValue(0)
  const magRot = useMotionValue(0)

  // Add smooth spring physics
  const springConfig = { stiffness: 100, damping: 20 }
  const x = useSpring(magX, springConfig)
  const y = useSpring(magY, springConfig)
  const rotate = useSpring(magRot, springConfig)

  useEffect(() => {
    if (!iconRef.current) return
    const rect = iconRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    const dx = mousePos.x - centerX
    const dy = mousePos.y - centerY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < 200) {
      magX.set(dx * 0.15)
      magY.set(dy * 0.15)
      magRot.set(15)
    } else {
      magX.set(0)
      magY.set(0)
      magRot.set(0)
    }
  }, [mousePos, magX, magY, magRot])

  return (
    <motion.div
      className="absolute text-white opacity-[0.03]"
      style={{
        left: `${icon.x}%`,
        top: `${icon.y}%`,
        width: icon.size,
        height: icon.size,
      }}
      animate={{
        x: [0, icon.floatOffsetX, -icon.floatOffsetX, 0],
        y: [0, -icon.floatOffsetY, icon.floatOffsetY, 0],
      }}
      transition={{
        duration: 90 + (icon.id * 5),
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <motion.div
        ref={iconRef}
        style={{
          x,
          y,
          rotate: rotate as any
        }}
        className="w-full h-full transform"
      >
        <motion.div
           animate={{ rotate: [icon.rotation, icon.rotation + 25, icon.rotation - 10, icon.rotation] }}
           transition={{ duration: 90 + (icon.id * 5), repeat: Infinity, ease: "linear" }}
           className="w-full h-full"
        >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full drop-shadow-sm">
            {icon.Svg}
            </svg>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function LiveBackground() {
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 })
  const [icons, setIcons] = useState<IconProps[]>([])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  useEffect(() => {
    const generated: IconProps[] = []
    for (let i = 0; i < 30; i++) {
        generated.push({
            id: i,
            Svg: SVG_ICONS[i % SVG_ICONS.length],
            x: Math.random() * 95,
            y: Math.random() * 95,
            size: 40 + Math.random() * 60, // 40px to 100px
            rotation: Math.random() * 360,
            floatOffsetX: 100 + Math.random() * 150,
            floatOffsetY: 100 + Math.random() * 150
        })
    }
    setIcons(generated)
  }, [])

  if (icons.length === 0) return null

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      {icons.map((icon) => (
        <MagneticIcon key={icon.id} icon={icon} mousePos={mousePos} />
      ))}
    </div>
  )
}
