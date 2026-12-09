import React from 'react'
import Hero from '../components/Hero'
import HeroCredibilityStrip from '../components/HeroCredibilityStrip'
import ProgrammeSection from '../components/ProgrammeSection'
import AboutTrainerSection from '../components/AboutTrainerSection'
import IndustryChallengeSection from '../components/IndustryChallengeSection'
import WhyUsSection from '../components/WhyUsSection'
import VideoTestimonialSection from '../components/VideoTestimonialSection'
import CommonQuestionsSection from '../components/CommonQuestionsSection'
import EnrollmentSection from '../components/EnrollmentSection'

const Home = ({ isLoaded }) => {
  return (
    <div className="w-full bg-[#F3F6FB] min-h-screen">
      <Hero isLoaded={isLoaded} />
      <HeroCredibilityStrip />
      <ProgrammeSection />
      <AboutTrainerSection />
      <IndustryChallengeSection />
      <WhyUsSection />
      <VideoTestimonialSection />
      <CommonQuestionsSection />
      <EnrollmentSection />
    </div>
  )
}

export default Home
