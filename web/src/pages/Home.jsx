import React from 'react'
import Hero from '../components/Hero'
import ProfessionalCredentials from '../components/ProfessionalCredentials'
import WhyUsSection from '../components/WhyUsSection'
import AboutTrainerSection from '../components/AboutTrainerSection'
import VideoTestimonialSection from '../components/VideoTestimonialSection'
import ProgrammeSection from '../components/ProgrammeSection'
import IntendedParticipantsSection from '../components/IntendedParticipantsSection'
import IndustryChallengeSection from '../components/IndustryChallengeSection'
import DistinguishingFeaturesSection from '../components/DistinguishingFeaturesSection'
import CommonQuestionsSection from '../components/CommonQuestionsSection'
import EnrollmentSection from '../components/EnrollmentSection'

const Home = ({ isLoaded }) => {
  return (
    <div className="w-full bg-slate-50 min-h-screen">
      <Hero isLoaded={isLoaded} />
      <ProfessionalCredentials />
      <WhyUsSection />
      <AboutTrainerSection />
      <VideoTestimonialSection />
      <ProgrammeSection />
      <IntendedParticipantsSection />
      <IndustryChallengeSection />
      <DistinguishingFeaturesSection />
      <CommonQuestionsSection />
      <EnrollmentSection />
    </div>
  )
}

export default Home
