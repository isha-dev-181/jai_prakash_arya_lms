import React, { useEffect } from 'react';

const TermsAndConditions = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 lg:px-20 max-w-4xl mx-auto min-h-screen">
      <h1 className="font-newsreader italic text-4xl md:text-5xl text-amber-700 font-bold mb-8">
        Terms & Conditions
      </h1>
      
      <div className="font-jetbrains text-sm md:text-base text-slate-700 leading-relaxed space-y-6">
        <p>
          Welcome to Divyam Fincap Services. These terms and conditions outline the rules and regulations for the use of our website and services.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">1. Acceptance of Terms</h2>
        <p>
          By accessing this website, we assume you accept these terms and conditions in full. Do not continue to use Divyam Fincap Services' website if you do not accept all of the terms and conditions stated on this page.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">2. Services Provided</h2>
        <p>
          Divyam Fincap Services is a financial advisory firm specializing in capital solutions and wealth management. The information provided on this website is for general informational purposes only and does not constitute formal financial advice.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">3. Intellectual Property</h2>
        <p>
          Unless otherwise stated, Divyam Fincap Services owns the intellectual property rights for all material on this website. All intellectual property rights are reserved. You may view and/or print pages from the website for your own personal use subject to restrictions set in these terms and conditions.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">4. Limitation of Liability</h2>
        <p>
          In no event shall Divyam Fincap Services, nor any of its officers, directors and employees, be held liable for anything arising out of or in any way connected with your use of this website whether such liability is under contract.
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions;
