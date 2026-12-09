import React, { useEffect } from 'react';

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 lg:px-20 max-w-4xl mx-auto min-h-screen">
      <h1 className="text-3xl md:text-5xl text-slate-900 font-extrabold tracking-tight mb-8">
        Privacy Policy
      </h1>
      
      <div className="text-sm md:text-base text-slate-700 leading-relaxed space-y-6">
        <p>
          At Dr. Jai Prakash Arya&apos;s Learning &amp; Mentoring Platform, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our educational services.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">1. Information We Collect</h2>
        <p>
          We may collect personal information that you voluntarily provide to us when expressing an interest in obtaining information about us or our products and services. This may include your name, email address, phone number, and financial information necessary for advisory services.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">2. How We Use Your Information</h2>
        <p>
          We use personal information collected via our website for a variety of business purposes, including:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700">
          <li>To facilitate and deliver requested services to you.</li>
          <li>To respond to user inquiries and offer support.</li>
          <li>To send you marketing and promotional communications (with your consent).</li>
        </ul>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">3. Data Security</h2>
        <p>
          We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">4. Contact Us</h2>
        <p>
          If you have questions or comments about this Privacy Policy, please contact us at jpa.nyks@gmail.com.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
