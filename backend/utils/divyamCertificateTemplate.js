/**
 * Clean, Minimalist, Executive Divyam Certificate Template Generator
 * Designed to reflect the Divyam Fincap Services brand identity, navy/gold palette, and sun insignia.
 */
export const buildDivyamCertificateHtml = ({
  studentName = 'Student Name',
  studentNameColor = '#003375',
  courseName = 'Corporate Loan Mastery & Credit Analysis',
  completionDate = new Date(),
  serialNumber = 'CERT-20261016-D81A-9321',
  instructorName = 'CA Arpit Suresh Kabra',
  instructorTitle = 'Founder & Lead Instructor',
  platformName = 'Divyam Fincap Services',
  verificationUrl = 'learning.divyamfin.com',
  certTitle = 'Certificate of Completion',
  titleColor = '#003375',
  customNote = '',
  signatureImage = '',
  stampImage = '',
  qrCode = '',
}) => {
  const dateStr = completionDate instanceof Date
    ? completionDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : String(completionDate || new Date().toLocaleDateString());

  const sunRays = [
    [-170, 28.33, 50.18, 15.53, 47.92],
    [-156.7, 29.79, 45.29, 17.85, 40.14],
    [-143.3, 32.36, 40.85, 21.93, 33.09],
    [-130, 35.86, 37.15, 27.50, 27.20],
    [-116.7, 40.12, 34.35, 34.28, 22.74],
    [-103.3, 44.94, 32.59, 41.95, 19.93],
    [-90, 50.00, 32.00, 50.00, 19.00],
    [-76.7, 55.06, 32.59, 58.05, 19.93],
    [-63.3, 59.88, 34.35, 65.72, 22.74],
    [-50, 64.14, 37.15, 72.50, 27.20],
    [-36.7, 67.64, 40.85, 78.07, 33.09],
    [-23.3, 70.21, 45.29, 82.15, 40.14],
    [-10, 71.67, 50.18, 84.47, 47.92],
  ];

  const raysSvg = sunRays
    .map(([a, x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C59B27" stroke-width="3.2" stroke-linecap="round" />`)
    .join('');

  const sunEmblemSvg = `
    <svg viewBox="0 0 100 100" class="brand-logo-svg" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="54" r="14" fill="#003375" />
      ${raysSvg}
    </svg>
  `;

  const sealSvg = `
    <svg viewBox="0 0 100 100" class="seal-svg" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#C59B27" stroke-width="1.2" />
      <circle cx="50" cy="50" r="43" fill="none" stroke="#003375" stroke-width="0.8" stroke-dasharray="2.5 1.5" />
      <circle cx="50" cy="50" r="34" fill="#FAFBFD" stroke="#C59B27" stroke-width="0.8" />
      
      <!-- Mini Divyam Sun Inside Seal -->
      <circle cx="50" cy="40" r="6" fill="#003375" />
      <line x1="50" y1="31" x2="50" y2="28" stroke="#C59B27" stroke-width="1.2" stroke-linecap="round" />
      <line x1="43" y1="34" x2="40" y2="31" stroke="#C59B27" stroke-width="1.2" stroke-linecap="round" />
      <line x1="57" y1="34" x2="60" y2="31" stroke="#C59B27" stroke-width="1.2" stroke-linecap="round" />
      <line x1="38" y1="40" x2="34" y2="40" stroke="#C59B27" stroke-width="1.2" stroke-linecap="round" />
      <line x1="62" y1="40" x2="66" y2="40" stroke="#C59B27" stroke-width="1.2" stroke-linecap="round" />
      
      <text x="50" y="56" font-size="5" font-family="'Cinzel', serif" font-weight="700" fill="#003375" text-anchor="middle" letter-spacing="1">DIVYAM</text>
      <text x="50" y="64" font-size="4" font-family="'Inter', sans-serif" font-weight="600" fill="#C59B27" text-anchor="middle" letter-spacing="1.2">VERIFIED</text>
      
      <circle cx="28" cy="50" r="1.2" fill="#C59B27" />
      <circle cx="72" cy="50" r="1.2" fill="#C59B27" />
    </svg>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Certificate of Completion - Divyam Fincap Services</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap');
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    @page { size: A4 landscape; margin: 0; }
    
    html, body {
      width: 297mm;
      height: 210mm;
      margin: 0;
      padding: 0;
      background: #FAFBFC;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .cert-wrapper {
      position: relative;
      width: 297mm;
      height: 210mm;
      padding: 12mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      background: #FAFBFC;
    }

    /* Minimalist Double Framing */
    .outer-border {
      position: absolute;
      top: 10mm;
      left: 10mm;
      right: 10mm;
      bottom: 10mm;
      border: 2px solid #003375;
      pointer-events: none;
    }

    .inner-border {
      position: absolute;
      top: 13mm;
      left: 13mm;
      right: 13mm;
      bottom: 13mm;
      border: 0.8px solid #C59B27;
      pointer-events: none;
    }

    /* Minimal Corner Accents */
    .corner {
      position: absolute;
      width: 14mm;
      height: 14mm;
      pointer-events: none;
    }
    .corner-tl { top: 11.5mm; left: 11.5mm; border-top: 2px solid #C59B27; border-left: 2px solid #C59B27; }
    .corner-tr { top: 11.5mm; right: 11.5mm; border-top: 2px solid #C59B27; border-right: 2px solid #C59B27; }
    .corner-bl { bottom: 11.5mm; left: 11.5mm; border-bottom: 2px solid #C59B27; border-left: 2px solid #C59B27; }
    .corner-br { bottom: 11.5mm; right: 11.5mm; border-bottom: 2px solid #C59B27; border-right: 2px solid #C59B27; }

    /* Central Content Area */
    .cert-content {
      position: relative;
      z-index: 10;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      padding: 6mm 16mm 4mm;
    }

    .cert-body-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: auto 0;
    }

    .brand-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .brand-logo-svg {
      width: 40px;
      height: 40px;
    }
    .brand-name {
      font-family: 'Cinzel', serif;
      font-size: 13pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 4px;
      text-transform: uppercase;
      margin-top: 1px;
    }
    .brand-tagline {
      font-size: 6.5pt;
      font-weight: 600;
      color: #9A7B2C;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    /* Title & Divider */
    .cert-main-title {
      font-family: 'Cinzel', serif;
      font-size: 20pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin-top: 3.5mm;
    }
    .gold-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 3px auto 0;
      width: 220px;
    }
    .gold-divider-line {
      flex: 1;
      height: 0.8px;
      background: #C59B27;
    }
    .gold-divider-diamond {
      width: 4.5px;
      height: 4.5px;
      background: #C59B27;
      transform: rotate(45deg);
    }

    /* Presentation */
    .presented-to {
      font-size: 9pt;
      font-style: italic;
      color: #64748B;
      letter-spacing: 0.5px;
      margin-top: 3mm;
    }

    /* Student Name - Prominent, Centered, Clean */
    .student-name-wrap {
      margin: 1.5mm 0;
      width: 100%;
      max-width: 650px;
    }
    .student-name {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 26pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 0.5px;
      line-height: 1.2;
    }
    .name-underline {
      width: 160px;
      height: 1.5px;
      background: #C59B27;
      margin: 3px auto 0;
    }

    /* Description & Course Title */
    .completion-desc {
      font-size: 8.5pt;
      color: #475569;
      max-width: 540px;
      line-height: 1.5;
      margin-top: 2mm;
    }
    .course-title {
      font-family: 'Inter', sans-serif;
      font-size: 13.5pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 0.5px;
      margin-top: 2mm;
    }

    /* Footer: 3 Columns */
    .footer-section {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding: 0 4mm 1mm;
      margin-top: auto;
    }

    .footer-left {
      text-align: left;
      font-size: 7.5pt;
      color: #64748B;
      line-height: 1.6;
    }
    .footer-left strong {
      color: #1E293B;
    }

    .footer-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .seal-svg {
      width: 62px;
      height: 62px;
    }

    .footer-right {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }
    .signature-line {
      width: 140px;
      height: 1px;
      background: #003375;
      margin-bottom: 4px;
    }
    .signatory-name {
      font-size: 8.5pt;
      font-weight: 700;
      color: #003375;
      line-height: 1.2;
    }
    .signatory-title {
      font-size: 7pt;
      color: #64748B;
      line-height: 1.2;
    }
  </style>
</head>
<body>
  <div class="cert-wrapper">
    <div class="outer-border"></div>
    <div class="inner-border"></div>
    <div class="corner corner-tl"></div>
    <div class="corner corner-tr"></div>
    <div class="corner corner-bl"></div>
    <div class="corner corner-br"></div>
    
    <div class="cert-content">
      <div class="brand-section">
        ${sunEmblemSvg}
        <div class="brand-name">${platformName}</div>
        <div class="brand-tagline">Academy of Financial &amp; Corporate Excellence</div>
      </div>

      <div class="cert-body-center">
        <div class="cert-main-title" style="color: ${titleColor};">${certTitle}</div>
        <div class="gold-divider">
          <div class="gold-divider-line"></div>
          <div class="gold-divider-diamond"></div>
          <div class="gold-divider-line"></div>
        </div>

        <div class="presented-to">This is proudly presented to</div>

        <div class="student-name-wrap">
          <div class="student-name" style="color: ${studentNameColor};">${studentName}</div>
          <div class="name-underline"></div>
        </div>

        <div class="completion-desc">
          for successfully completing all professional curriculum and practical assessment requirements for the program in
        </div>

        <div class="course-title">${courseName}</div>
      </div>

      <div class="footer-section">
        <div class="footer-left">
          <div><strong>Date of Issue:</strong> ${dateStr}</div>
          <div><strong>Credential ID:</strong> #${serialNumber}</div>
          <div><strong>Verify at:</strong> ${verificationUrl}</div>
        </div>

        <div class="footer-center">
          ${stampImage ? `<img src="${stampImage}" style="max-width: 62px; max-height: 62px; object-fit: contain;" alt="Seal" />` : sealSvg}
        </div>

        <div class="footer-right">
          ${signatureImage ? `<img src="${signatureImage}" style="max-height: 38px; width: auto; object-fit: contain; margin-bottom: 2px;" alt="Signature" />` : ''}
          <div class="signature-line"></div>
          <div class="signatory-name">${instructorName}</div>
          <div class="signatory-title">${instructorTitle}</div>
          <div class="signatory-title">${platformName}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
};
