import React from 'react'

/**
 * DivyamLogo - Crisp vector Sun emblem for Divyam Fincap Services
 * Features 13 radiating rays and a central sun disc within a curved squircle badge.
 */
const DivyamLogo = ({
  size = 'w-10 h-10',
  variant = 'badge',
  className = '',
  rounded = 'rounded-xl',
  showGlow = false
}) => {
  // 13 radiant rays around the sun
  const rayAngles = [-170, -156.7, -143.3, -130, -116.7, -103.3, -90, -76.7, -63.3, -50, -36.7, -23.3, -10]
  const cx = 50
  const cy = 54
  const rIn = 22
  const rOut = 35

  const sunSvg = (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full p-[14%] transition-transform duration-300 group-hover:scale-105"
    >
      {/* Central Sun Disc */}
      <circle cx={cx} cy={cy} r="15" fill="currentColor" />

      {/* 13 Radiating Rays */}
      {rayAngles.map((angleDeg, idx) => {
        const rad = (angleDeg * Math.PI) / 180
        const x1 = (cx + rIn * Math.cos(rad)).toFixed(2)
        const y1 = (cy + rIn * Math.sin(rad)).toFixed(2)
        const x2 = (cx + rOut * Math.cos(rad)).toFixed(2)
        const y2 = (cy + rOut * Math.sin(rad)).toFixed(2)

        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )

  if (variant === 'icon') {
    return (
      <div className={`relative flex items-center justify-center text-[#003375] ${size} ${className}`}>
        {sunSvg}
      </div>
    )
  }

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 bg-gradient-to-br from-[#003d8c] via-[#003375] to-[#002252] text-white shadow-md border border-white/20 transition-all duration-300 overflow-hidden ${rounded} ${size} ${className}`}
    >
      {/* Subtle top specular sheen */}
      <div className="absolute inset-x-0 top-0 h-[45%] bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />

      {/* Vector Sun Mark */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {sunSvg}
      </div>

      {showGlow && (
        <div className="absolute inset-0 bg-blue-400/10 blur-sm pointer-events-none" />
      )}
    </div>
  )
}

export default DivyamLogo
