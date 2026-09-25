import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

export const ScrollStackItem = ({
  children,
  index = 0,
  total = 3,
  progress,
  topOffset = 100,
  stackGap = 24,
  scaleStep = 0.04,
  itemClassName = '',
  style = {}
}) => {
  const targetScale = 1 - (total - 1 - index) * scaleStep

  // Define progress interval where this card scales down as subsequent cards overlay it
  const rangeStart = total > 1 ? index * (1 / (total + 0.2)) : 0
  const rangeEnd = total > 1 ? Math.min(1, rangeStart + (1 / (total + 0.2))) : 1

  // Fallback if progress isn't passed directly
  const fallbackScroll = useScroll()
  const activeProgress = progress || fallbackScroll.scrollYProgress

  const scale = useTransform(
    activeProgress,
    [rangeStart, rangeEnd],
    [1, targetScale]
  )

  const opacity = useTransform(
    activeProgress,
    [rangeStart, rangeEnd],
    [1, index === total - 1 ? 1 : 0.95]
  )

  const cardTop = topOffset + index * stackGap

  return (
    <div
      className="sticky flex items-center justify-center w-full"
      style={{
        top: `${cardTop}px`,
        marginBottom: index < total - 1 ? '40px' : '0px',
        zIndex: index + 10
      }}
    >
      <motion.div
        style={{
          scale,
          opacity,
          transformOrigin: 'top center',
          ...style
        }}
        className={`scroll-stack-card relative w-full rounded-3xl md:rounded-[36px] bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.08)] p-6 sm:p-8 md:p-10 will-change-transform ${itemClassName}`.trim()}
      >
        {children}
      </motion.div>
    </div>
  )
}

const ScrollStack = ({
  children,
  className = '',
  topOffset = 100,
  stackGap = 24,
  scaleStep = 0.04
}) => {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  })

  const validChildren = React.Children.toArray(children).filter(Boolean)
  const total = validChildren.length

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className}`.trim()}
      style={{
        // Allows adequate scroll travel distance for each card to stack sequentially
        minHeight: `${Math.max(140, total * 55 + 30)}vh`
      }}
    >
      <div className="relative w-full flex flex-col items-center">
        {validChildren.map((child, index) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, {
              key: child.key || index,
              index,
              total,
              progress: scrollYProgress,
              topOffset,
              stackGap,
              scaleStep
            })
          }
          return child
        })}
      </div>
    </div>
  )
}

export default ScrollStack
