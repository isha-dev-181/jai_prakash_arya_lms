import React, { useRef, useState } from 'react'
import DivyamLogo from './DivyamLogo'

const VIDEO_TESTIMONIALS = [
  { src: '/vidio/student-testimonial.mp4', label: 'Student Testimonial' },
]

const TestimonialVideoCard = ({ src, label }) => {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const handlePlay = () => {
    const video = videoRef.current
    if (!video) return
    video.play()
    setIsPlaying(true)
  }

  return (
    <div className="w-full max-w-md">
      <div className="relative group rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-950 shadow-md">

        <video
          ref={videoRef}
          src={src}
          className="w-full aspect-video object-cover"
          controls={isPlaying}
          playsInline
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${label}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/40 backdrop-blur-[2px] transition-all duration-300 hover:bg-slate-950/50"
          >
            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 text-accent flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="font-inter text-[10px] font-semibold uppercase tracking-widest text-white/90">
              Play Video
            </span>
          </button>
        )}

      </div>
    </div>
  )
}

const VideoTestimonialSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">

      <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">

        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8 sm:mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-accent text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>Verified / Student Testimonials</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Hear It From Our Students
          </h2>

          <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl font-normal">
            Real experiences from professionals who trained with Divyam Fincap Services and applied it in the field.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
          {VIDEO_TESTIMONIALS.map((video) => (
            <TestimonialVideoCard key={video.src} src={video.src} label={video.label} />
          ))}
        </div>

      </div>
    </section>
  )
}

export default VideoTestimonialSection
