import React, { useEffect } from 'react';

const RefundPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="pt-32 pb-20 px-6 md:px-12 lg:px-20 max-w-4xl mx-auto min-h-screen">
      <h1 className="font-newsreader italic text-4xl md:text-5xl text-amber-700 font-bold mb-8">
        Refund Policy
      </h1>

      <div className="font-jetbrains text-sm md:text-base text-slate-700 leading-relaxed space-y-6">
        <p>
          Thank you for choosing Divyam Fincap Services. We are committed to providing you with the highest quality of service.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">1. Advisory Services</h2>
        <p>
          As our primary offerings are financial advisory and wealth management services, fees charged for consultations, analysis, and advisory work are generally non-refundable once the service has been rendered.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">2. Subscription or Digital Products</h2>
        <p>
          For any digital products, courses, or subscription services purchased through our platform, you may request a refund within 7 days of your purchase if you are unsatisfied with the material provided.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">3. Refund Process</h2>
        <p>
          To initiate a refund request, please contact us at info@divyamfin.com with your transaction details and the reason for your request. Our team will review your request within 5-7 business days.
        </p>

        <h2 className="text-xl font-bold text-slate-900 mt-8 mb-4">4. Exceptions</h2>
        <p>
          We reserve the right to decline a refund request if there is evidence of abuse of our refund policy or if the service has been substantially completed.
        </p>
      </div>
    </div>
  );
};

export default RefundPolicy;
