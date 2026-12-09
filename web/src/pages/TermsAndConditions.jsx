import React, { useEffect } from 'react';

const TermsAndConditions = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 lg:px-20 max-w-4xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-5xl text-slate-900 font-extrabold tracking-tight mb-8">
        Terms & Conditions
      </h1>
      
      <div className="text-sm md:text-base text-slate-700 leading-relaxed space-y-6">
        <p>
          Welcome to Dr. Jai Prakash Arya&apos;s Learning &amp; Mentoring Platform. These terms and conditions outline the rules and regulations for the use of our website and educational services.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">1. Acceptance of Terms</h2>
        <p>
          By accessing this website, we assume you accept these terms and conditions in full. Do not continue to use this website if you do not accept all of the terms and conditions stated on this page.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">2. Services Provided</h2>
        <p>
          Dr. Jai Prakash Arya provides educational courses, life coaching, leadership mentoring, and academic guidance. The information provided on this website is for educational and mentoring purposes.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">3. Intellectual Property</h2>
        <p>
          Unless otherwise stated, Dr. Jai Prakash Arya owns the intellectual property rights for all material on this website. All intellectual property rights are reserved. You may view and/or print pages from the website for your own personal use subject to restrictions set in these terms and conditions.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">4. Limitation of Liability</h2>
        <p>
          In no event shall Dr. Jai Prakash Arya or associated contributors be held liable for anything arising out of or in any way connected with your use of this website whether such liability is under contract.
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions;
