import React from 'react'
import sanitizeDisplay from '../utils/textSanitize'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const CourseCard = ({ item, className = '', variant = 'course' }) => {
  const { t } = useLanguage()

  const CardContent = (
    <div className={`catalog-card bg-white border border-slate-200/80 hover:border-amber-400 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-6 flex flex-col h-full group relative overflow-hidden ${className}`}>
      {/* Image Wrapper */}
      <div className="relative overflow-hidden mb-5 aspect-[16/10] bg-slate-100 rounded-xl shrink-0">
        <img 
          src={item.image || '/herocard.png'} 
          alt={sanitizeDisplay(item.title)}
          onError={(e) => {
            if (e.currentTarget.dataset.fallbackApplied) return
            e.currentTarget.dataset.fallbackApplied = '1'
            e.currentTarget.src = '/herocard.png'
          }}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {item.isNew && (
          <div className="absolute top-3 right-3 bg-accent text-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider rounded-md shadow-sm z-10 uppercase">
            {t('newBadge') || 'NEW'}
          </div>
        )}
      </div>

      {/* Content Metadata */}
      <div className="flex flex-col flex-grow gap-2.5">
        <span className="text-[11px] font-bold text-accent tracking-wider uppercase">
          {item.category}
        </span>
        
        <h3 className="text-lg md:text-xl text-slate-900 group-hover:text-accent transition-colors duration-300 font-bold tracking-tight leading-snug line-clamp-2">
          {sanitizeDisplay(item.title)}
        </h3>
        
        <p className="text-xs text-slate-600 leading-relaxed mb-3 flex-grow line-clamp-2 font-medium">
          {item.description}
        </p>

        {/* Card Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
          {variant === 'course' ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-base font-extrabold text-slate-900">
                  {item.price}
                </span>
                {item.originalPrice && (
                  <span className="text-xs text-slate-400 line-through">
                    {item.originalPrice}
                  </span>
                )}
              </div>
              <div className="w-9 h-9 flex items-center justify-center border border-slate-200 bg-slate-50 group-hover:bg-accent group-hover:border-accent rounded-full transition-all duration-300 shadow-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-all duration-300 stroke-slate-700 group-hover:stroke-white">
                  <path d="M7 17L17 7M17 7H7M17 7V17" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </>
          ) : (
            <button className="w-full py-3 bg-accent hover:bg-accent/90 text-white rounded-xl text-xs font-bold tracking-wider uppercase shadow-sm transition-all duration-200">
              {item.buttonText || t('registerNow')}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  if (variant === 'course') {
    return (
      <Link to={`/course-detail/${item.id}`} className="block h-full">
        {CardContent}
      </Link>
    )
  }

  return CardContent
}

export default CourseCard
