import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

const AboutUs = () => {
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 lg:px-20 max-w-5xl mx-auto min-h-screen">
      <h1 className="font-newsreader italic text-4xl md:text-6xl text-amber-700 font-bold mb-8">
        About Us
      </h1>
      
      <div className="font-jetbrains text-sm md:text-base text-slate-700 leading-relaxed space-y-6">
        <p className="text-xl font-bold text-slate-900 mb-6">
          Integrated Financial Advisory for Growth, Capital & Wealth
        </p>
        
        <p>
          Divyam Fincap Services is a Chartered Accountant-led financial advisory firm specialising in end-to-end capital solutions and wealth management.
        </p>
        
        <p>
          We partner with businesses and individuals to deliver structured, scalable, and result-oriented financial outcomes across the entire lifecycle from raising capital to managing and growing wealth.
        </p>
        
        <p>
          With over 15+ years of experience, we bring institutional-level expertise combined with a relationship-driven approach, ensuring that every solution is aligned with client objectives and market realities.
        </p>
      </div>
    </div>
  );
};

export default AboutUs;
