import fs from 'fs';
import path from 'path';

let cachedLogoDataUri = null;
function getDivyamLogoDataUri() {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri;
  const candidates = [
    path.resolve(process.cwd(), 'assets', 'divvyam_light.jpeg'),
    path.resolve(process.cwd(), '..', 'web', 'public', 'divvyam_light.jpeg'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const b64 = fs.readFileSync(p).toString('base64');
      cachedLogoDataUri = `data:image/jpeg;base64,${b64}`;
      return cachedLogoDataUri;
    }
  }
  cachedLogoDataUri = '';
  return '';
}

/**
 * Clean, Minimalist, Executive Divyam Certificate Template Generator
 * Matches the official Divyam Fincap Services brand identity (#003375 navy,
 * #C59B27 subtle warm gold hairline accents, #FAFBFC pearl background)
 * and uses the official raster logo (divvyam_light.jpeg).
 */
export const buildDivyamCertificateHtml = ({
  studentName = '[Student Name]',
  studentNameColor = '#003375',
  courseName = '[Course Name]',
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
    : String(completionDate || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));

  const logoDataUri = getDivyamLogoDataUri();

  const sealMarkup = `
    <div class="seal-circle">
      <div class="seal-inner">
        <div class="seal-brand">DIVYAM</div>
        <div class="seal-sub">VERIFIED</div>
      </div>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${certTitle} - ${platformName}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Mrs+Saint+Delafield&family=Newsreader:ital,opsz,wght@0,6..72,600;0,6..72,700;1,6..72,400&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }
    @page { size: A4 landscape; margin: 0; }

    html, body {
      width: 297mm;
      height: 210mm;
      margin: 0;
      padding: 0;
      background: #FAFBFC;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0F172A;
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

    .outer-border {
      position: absolute;
      top: 9.5mm;
      left: 9.5mm;
      right: 9.5mm;
      bottom: 9.5mm;
      border: 2px solid #003375;
      pointer-events: none;
    }

    .inner-border {
      position: absolute;
      top: 12.5mm;
      left: 12.5mm;
      right: 12.5mm;
      bottom: 12.5mm;
      border: 0.8px solid rgba(197, 155, 39, 0.85);
      pointer-events: none;
    }

    .corner {
      position: absolute;
      width: 13mm;
      height: 13mm;
      pointer-events: none;
    }
    .corner-tl { top: 11mm; left: 11mm; border-top: 2px solid #C59B27; border-left: 2px solid #C59B27; }
    .corner-tr { top: 11mm; right: 11mm; border-top: 2px solid #C59B27; border-right: 2px solid #C59B27; }
    .corner-bl { bottom: 11mm; left: 11mm; border-bottom: 2px solid #C59B27; border-left: 2px solid #C59B27; }
    .corner-br { bottom: 11mm; right: 11mm; border-bottom: 2px solid #C59B27; border-right: 2px solid #C59B27; }

    .cert-content {
      position: relative;
      z-index: 10;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      padding: 4mm 16mm 4mm;
    }

    .brand-section {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .brand-logo-img {
      width: 48mm;
      height: auto;
      object-fit: contain;
      mix-blend-mode: multiply;
    }
    .brand-fallback {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 14pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    .cert-body-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: auto 0;
    }

    .cert-main-title {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 24pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 3.5px;
      text-transform: uppercase;
      line-height: 1.1;
    }
    .gold-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 7px auto 0;
      width: 220px;
    }
    .gold-divider-line {
      flex: 1;
      height: 0.8px;
      background: #C59B27;
    }
    .gold-divider-diamond {
      width: 5px;
      height: 5px;
      background: #C59B27;
      transform: rotate(45deg);
    }

    .presented-to {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 11pt;
      font-style: italic;
      color: #64748B;
      margin-top: 5mm;
    }

    .student-name-wrap {
      margin: 2mm 0 1mm;
      width: 100%;
      max-width: 680px;
    }
    .student-name {
      font-family: 'Newsreader', Georgia, serif;
      font-size: 29pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 0.4px;
      line-height: 1.2;
    }
    .name-underline {
      width: 195px;
      height: 1.3px;
      background: #C59B27;
      margin: 4px auto 0;
    }

    .completion-desc {
      font-size: 9.5pt;
      color: #475569;
      max-width: 540px;
      line-height: 1.45;
      margin-top: 3mm;
    }
    .course-title {
      font-family: 'Inter', sans-serif;
      font-size: 15pt;
      font-weight: 700;
      color: #003375;
      letter-spacing: 0.3px;
      margin-top: 2.5mm;
    }
    .custom-note {
      font-size: 8.5pt;
      color: #64748B;
      margin-top: 2mm;
    }

    .footer-section {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding: 0 5mm 1mm;
      margin-top: auto;
    }

    .footer-left {
      text-align: left;
      font-size: 8.5pt;
      color: #64748B;
      line-height: 1.65;
      min-width: 65mm;
    }
    .footer-left strong {
      color: #1E293B;
    }

    .footer-center {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }
    .seal-circle {
      width: 22mm;
      height: 22mm;
      border-radius: 50%;
      border: 1px solid #C59B27;
      background: #FAFBFC;
      padding: 1.2mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .seal-inner {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 0.8px dashed rgba(0, 51, 117, 0.75);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
    .seal-brand {
      font-family: 'Newsreader', Georgia, serif;
      font-weight: 700;
      font-size: 7.5pt;
      color: #003375;
      letter-spacing: 0.8px;
    }
    .seal-sub {
      font-size: 5.5pt;
      font-weight: 700;
      color: #9A7B2C;
      letter-spacing: 1.3px;
      margin-top: 2px;
    }

    .footer-right {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      min-width: 65mm;
    }
    .signature-script {
      font-family: 'Mrs Saint Delafield', cursive;
      font-size: 24pt;
      color: #003375;
      line-height: 1;
      margin-bottom: 1px;
      padding-right: 4px;
    }
    .signature-line {
      width: 48mm;
      height: 0.9px;
      background: #003375;
      margin-bottom: 4px;
    }
    .signatory-name {
      font-size: 9pt;
      font-weight: 700;
      color: #003375;
      line-height: 1.2;
    }
    .signatory-title {
      font-size: 7.5pt;
      color: #64748B;
      line-height: 1.3;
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
        ${logoDataUri
          ? `<img src="${logoDataUri}" class="brand-logo-img" alt="${platformName}" />`
          : `<div class="brand-fallback">${platformName}</div>`}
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
          for successfully completing all professional curriculum and practical assessment requirements for the programme in
        </div>

        <div class="course-title">${courseName}</div>
        ${customNote ? `<div class="custom-note">${customNote}</div>` : ''}
      </div>

      <div class="footer-section">
        <div class="footer-left">
          <div><strong>Date of Issue:</strong> ${dateStr}</div>
          <div><strong>Credential ID:</strong> ${serialNumber}</div>
          <div><strong>Verify at:</strong> ${verificationUrl}</div>
        </div>

        <div class="footer-center">
          ${stampImage ? `<img src="${stampImage}" style="max-width: 22mm; max-height: 22mm; object-fit: contain;" alt="Seal" />` : sealMarkup}
          ${qrCode ? `<img src="${qrCode}" style="max-width: 18mm; max-height: 18mm; object-fit: contain;" alt="QR Code" />` : ''}
        </div>

        <div class="footer-right">
          ${signatureImage
            ? `<img src="${signatureImage}" style="max-height: 11mm; width: auto; object-fit: contain; margin-bottom: 2px;" alt="Signature" />`
            : `<div class="signature-script">Arpit Kabra</div>`}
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
