'use client'

import { motion } from 'framer-motion'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { ReactNode } from 'react'

interface AnimatedCardProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  hover?: boolean
  glow?: boolean
}

export function AnimatedCard({ 
  children, 
  className = '', 
  delay = 0, 
  direction = 'up',
  hover = true,
  glow = false
}: AnimatedCardProps) {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 })

  const directionVariants = {
    up: { y: 50, opacity: 0 },
    down: { y: -50, opacity: 0 },
    left: { x: -50, opacity: 0 },
    right: { x: 50, opacity: 0 }
  }

  const hoverEffects = hover ? {
    scale: 1.02,
    y: -5,
    transition: { duration: 0.3, ease: "easeOut" }
  } : {}

  const glowEffect = glow ? {
    boxShadow: [
      "0 0 0 rgba(59, 130, 246, 0)",
      "0 0 30px rgba(59, 130, 246, 0.3)",
      "0 0 0 rgba(59, 130, 246, 0)"
    ]
  } : {}

  return (
    <motion.div
      ref={elementRef as any}
      initial={directionVariants[direction]}
      animate={isVisible ? { 
        x: 0, 
        y: 0, 
        opacity: 1,
        ...glowEffect
      } : directionVariants[direction]}
      whileHover={hoverEffects}
      transition={{ 
        duration: 0.6, 
        delay,
        ease: "easeOut",
        ...(glow && { boxShadow: { duration: 2, repeat: Infinity } })
      }}
      className={`${className} cursor-pointer`}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedSection({ 
  children, 
  className = '',
  stagger = 0.1
}: {
  children: ReactNode
  className?: string
  stagger?: number
}) {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.1 })

  return (
    <motion.section
      ref={elementRef as any}
      initial={{ opacity: 0 }}
      animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: stagger
            }
          }
        }}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
      >
        {children}
      </motion.div>
    </motion.section>
  )
}

export function FloatingElement({ 
  children, 
  className = '',
  intensity = 1 
}: {
  children: ReactNode
  className?: string
  intensity?: number
}) {
  return (
    <motion.div
      animate={{
        y: [-10 * intensity, 10 * intensity, -10 * intensity],
        rotate: [-1 * intensity, 1 * intensity, -1 * intensity]
      }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
} 