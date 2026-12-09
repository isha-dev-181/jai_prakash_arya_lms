import React from 'react'

/**
 * JPALogo - Official brand emblem for Dr. Jai Prakash Arya (Life Coach & Leadership Mentor)
 */
const JPALogo = ({
  size = 'w-12 h-12',
  variant = 'icon',
  className = '',
  rounded = 'rounded-xl',
  darkText = true,
}) => {
  if (variant === 'horizontal') {
    return (
      <div className={`inline-flex items-center gap-3.5 group ${className}`}>
        <img
          src="/jpa-logo.png"
          alt="Dr. Jai Prakash Arya"
          className={`shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 ${darkText ? '' : 'bg-white p-1.5 rounded-xl'} ${size}`}
        />
        <div className="flex flex-col leading-tight">
          <span className={`font-extrabold tracking-tight text-base sm:text-lg ${darkText ? 'text-[#0B315B]' : 'text-white'}`}>
            Dr. Jai Prakash Arya
          </span>
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#D6A63D]">
            Learn. Grow. Lead.
          </span>
        </div>
      </div>
    )
  }

  return (
    <img
      src="/jpa-logo.png"
      alt="Dr. Jai Prakash Arya"
      className={`shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 ${rounded} ${size} ${className}`}
    />
  )
}

export default JPALogo
