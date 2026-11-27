import React from 'react'

/**
 * DivyamCertificatePreview - Lightweight, executive A4-landscape certificate preview.
 * Matches Divyam Fincap Services brand identity (#003375 deep navy, #C59B27 subtle
 * warm gold hairline accents, #FAFBFC pearl background) and uses the official
 * raster logo (/divvyam_light.jpeg). Supports both placeholder and live modes.
 */
const DivyamCertificatePreview = ({
  studentName = '[Student Name]',
  courseName = '[Course Name]',
  completionDate = '[Completion Date]',
  serialNumber = '[Credential ID]',
  instructorName = 'CA Arpit Suresh Kabra',
  instructorTitle = 'Founder & Lead Instructor',
  platformName = 'Divyam Fincap Services',
  verificationUrl = 'learning.divyamfin.com',
  certTitle = 'Certificate of Completion',
  signatureImage = '',
  usePlaceholders = false,
  className = '',
}) => {
  const resolvedStudent = usePlaceholders ? '[Student Name]' : (studentName || '[Student Name]')
  const resolvedCourse = usePlaceholders ? '[Course Name]' : (courseName || '[Course Name]')
  const resolvedDate = usePlaceholders ? '[Completion Date]' : (completionDate || '[Completion Date]')
  const resolvedSerial = usePlaceholders ? '[Credential ID]' : (serialNumber || '[Credential ID]')

  const isPlaceholder = (val) => typeof val === 'string' && val.startsWith('[') && val.endsWith(']')

  return (
    <div
      className={`relative w-full aspect-[297/210] bg-[#FAFBFC] text-[#0F172A] overflow-hidden select-none ${className}`}
      style={{ containerType: 'inline-size' }}
      aria-label={`${certTitle} - ${platformName}`}
    >
      {/* Minimalist Double Hairline Framing */}
      <div
        className="absolute pointer-events-none border-[#003375]"
        style={{
          inset: '3.2%',
          borderWidth: '2px',
        }}
      />
      <div
        className="absolute pointer-events-none border-[#C59B27]/85"
        style={{
          inset: '4.4%',
          borderWidth: '1px',
        }}
      />

      {/* Subtle Corner Accents */}
      <div
        className="absolute pointer-events-none border-t-2 border-l-2 border-[#C59B27]"
        style={{ top: '3.8%', left: '3.8%', width: '4.2%', height: '6%' }}
      />
      <div
        className="absolute pointer-events-none border-t-2 border-r-2 border-[#C59B27]"
        style={{ top: '3.8%', right: '3.8%', width: '4.2%', height: '6%' }}
      />
      <div
        className="absolute pointer-events-none border-b-2 border-l-2 border-[#C59B27]"
        style={{ bottom: '3.8%', left: '3.8%', width: '4.2%', height: '6%' }}
      />
      <div
        className="absolute pointer-events-none border-b-2 border-r-2 border-[#C59B27]"
        style={{ bottom: '3.8%', right: '3.8%', width: '4.2%', height: '6%' }}
      />

      {/* Main Content Layer */}
      <div
        className="relative z-10 w-full h-full flex flex-col justify-between items-center text-center"
        style={{ padding: '5.8% 8% 5.2%' }}
      >
        {/* Top Brand Header: Official Raster Logo */}
        <div className="flex flex-col items-center">
          <img
            src="/divvyam_light.jpeg"
            alt="Divyam Fincap Services - Your Trust Is Our Treasure"
            className="object-contain mix-blend-multiply"
            style={{ width: '16.5cqw', height: 'auto' }}
          />
        </div>

        {/* Center Body: Title, Recipient, Course */}
        <div className="flex flex-col items-center justify-center my-auto w-full">
          <h3
            className="font-newsreader font-bold uppercase text-[#003375] leading-none"
            style={{ fontSize: '3.05cqw', letterSpacing: '0.12em' }}
          >
            {certTitle}
          </h3>

          {/* Minimalist Gold Divider with Center Diamond */}
          <div
            className="flex items-center justify-center"
            style={{ width: '26cqw', gap: '1.1cqw', marginTop: '0.9cqw' }}
          >
            <div className="flex-1 bg-[#C59B27]" style={{ height: '1px' }} />
            <div
              className="bg-[#C59B27] rotate-45 shrink-0"
              style={{ width: '0.55cqw', height: '0.55cqw' }}
            />
            <div className="flex-1 bg-[#C59B27]" style={{ height: '1px' }} />
          </div>

          <p
            className="font-newsreader italic text-[#64748B]"
            style={{ fontSize: '1.48cqw', marginTop: '1.6cqw' }}
          >
            This is proudly presented to
          </p>

          {/* Student Name / Placeholder */}
          <div className="w-full flex flex-col items-center" style={{ marginTop: '0.7cqw' }}>
            <div
              className={`font-newsreader font-bold leading-tight px-4 ${
                isPlaceholder(resolvedStudent) ? 'text-[#003375]/85' : 'text-[#003375]'
              }`}
              style={{ fontSize: '3.95cqw', letterSpacing: '0.015em' }}
            >
              {resolvedStudent}
            </div>
            <div
              className="bg-[#C59B27]"
              style={{ width: '24cqw', height: '1.5px', marginTop: '0.45cqw' }}
            />
          </div>

          <p
            className="font-inter text-[#475569] leading-snug"
            style={{
              fontSize: '1.3cqw',
              maxWidth: '64cqw',
              marginTop: '1.35cqw',
            }}
          >
            for successfully completing all professional curriculum and practical assessment
            requirements for the programme in
          </p>

          <div
            className={`font-inter font-bold leading-snug ${
              isPlaceholder(resolvedCourse) ? 'text-[#003375]/85' : 'text-[#003375]'
            }`}
            style={{
              fontSize: '2.05cqw',
              letterSpacing: '0.015em',
              marginTop: '0.8cqw',
              maxWidth: '72cqw',
            }}
          >
            {resolvedCourse}
          </div>
        </div>

        {/* Footer: 3 Balanced Columns */}
        <div
          className="w-full flex items-end justify-between"
          style={{ paddingLeft: '1.5%', paddingRight: '1.5%' }}
        >
          {/* Left: Metadata & Verification */}
          <div
            className="text-left font-inter text-[#64748B] leading-relaxed"
            style={{ fontSize: '1.12cqw', minWidth: '25cqw' }}
          >
            <div>
              <span className="font-semibold text-[#1E293B]">Date of Issue:</span>{' '}
              <span className={isPlaceholder(resolvedDate) ? 'font-mono text-[#003375]/80' : ''}>
                {resolvedDate}
              </span>
            </div>
            <div>
              <span className="font-semibold text-[#1E293B]">Credential ID:</span>{' '}
              <span className={isPlaceholder(resolvedSerial) ? 'font-mono text-[#003375]/80' : 'font-mono'}>
                {resolvedSerial}
              </span>
            </div>
            <div>
              <span className="font-semibold text-[#1E293B]">Verify at:</span> {verificationUrl}
            </div>
          </div>

          {/* Center: Minimalist Verified Crest */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div
              className="rounded-full border border-[#C59B27] flex items-center justify-center bg-[#FAFBFC]"
              style={{ width: '8.2cqw', height: '8.2cqw', padding: '0.42cqw' }}
            >
              <div className="w-full h-full rounded-full border border-dashed border-[#003375]/75 flex flex-col items-center justify-center text-center leading-none">
                <span
                  className="font-newsreader font-bold text-[#003375] tracking-wider uppercase"
                  style={{ fontSize: '0.92cqw' }}
                >
                  DIVYAM
                </span>
                <span
                  className="font-inter font-bold text-[#9A7B2C] uppercase"
                  style={{ fontSize: '0.68cqw', letterSpacing: '0.14em', marginTop: '0.28cqw' }}
                >
                  VERIFIED
                </span>
              </div>
            </div>
          </div>

          {/* Right: Authorised Signatory */}
          <div
            className="text-right flex flex-col items-end font-inter"
            style={{ minWidth: '25cqw' }}
          >
            {signatureImage ? (
              <img
                src={signatureImage}
                alt={`${instructorName} Signature`}
                className="object-contain"
                style={{ maxHeight: '4.2cqw', marginBottom: '0.35cqw' }}
              />
            ) : (
              <div
                className="text-[#003375] leading-none"
                style={{
                  fontFamily: '"Mrs Saint Delafield", cursive',
                  fontSize: '3.2cqw',
                  marginBottom: '0.15cqw',
                  paddingRight: '0.6cqw',
                }}
              >
                Arpit Kabra
              </div>
            )}
            <div className="bg-[#003375]" style={{ width: '18.5cqw', height: '1px', marginBottom: '0.5cqw' }} />
            <div className="font-bold text-[#003375] leading-tight" style={{ fontSize: '1.22cqw' }}>
              {instructorName}
            </div>
            <div className="text-[#64748B] leading-tight" style={{ fontSize: '1.02cqw', marginTop: '0.15cqw' }}>
              {instructorTitle}
            </div>
            <div className="text-[#64748B] leading-tight" style={{ fontSize: '1.02cqw' }}>
              {platformName}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DivyamCertificatePreview
