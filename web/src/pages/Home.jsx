import Hero from '../components/Hero'
import WhyUsSection from '../components/WhyUsSection'
import AboutPreviewSection from '../components/AboutPreviewSection'
import LogoMarquee from '../components/LogoMarquee'
import StackingBanners from '../components/StackingBanners'
import GrowthSection from '../components/GrowthSection'
import CourseSlider from '../components/CourseSlider'

const Home = ({ isLoaded }) => {
  return (
    <div className="w-full">
      <Hero isLoaded={isLoaded} />
      <WhyUsSection />
      <AboutPreviewSection />
      <LogoMarquee />
      <CourseSlider />
      <StackingBanners />
      <GrowthSection />
    </div>
  )
}

export default Home
