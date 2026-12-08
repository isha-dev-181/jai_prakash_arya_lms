import fs from 'fs';
import path from 'path';
import pdfLib from 'pdf-lib';

const { PDFDocument, rgb, StandardFonts } = pdfLib;

// Landscape A4 Dimensions
const W = 842, H = 595;

export const generateCertificatePDF = async ({ template, certificateData }) => {
  try {
    if (!certificateData) throw new Error('Missing certificateData');

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([W, H]);

    let f, bf;
    try {
      f = await pdfDoc.embedFont(StandardFonts.Helvetica);
      bf = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    } catch (e) {
      throw new Error(`Font error: ${e.message}`);
    }

    // Clean Divyam Theme Color Palette
    const navy = rgb(0.0, 0.20, 0.46);      // #003375 Deep Corporate Navy
    const gold = rgb(0.77, 0.61, 0.15);      // #C59B27 Warm Gold
    const slate = rgb(0.28, 0.33, 0.41);     // #475569 Slate
    const muted = rgb(0.39, 0.45, 0.55);     // #64748B Muted
    const light = rgb(0.60, 0.65, 0.72);     // #94A3B8 Light
    const cream = rgb(0.98, 0.984, 0.99);    // #FAFBFC Crisp Pearl / Off-White
    const cx = W / 2;

    // 1. Soft Pearl Background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: W,
      height: H,
      color: cream,
    });

    // 2. Custom Background Image if template has one
    if (template?.image) {
      const ip = path.join(process.cwd(), template.image.replace(/\\/g, '/'));
      if (fs.existsSync(ip)) {
        try {
          const bytes = fs.readFileSync(ip);
          const ext = path.extname(ip).toLowerCase();
          const img = ext === '.png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
          page.drawImage(img, { x: 0, y: 0, width: W, height: H });
        } catch (e) {
          console.warn('Could not embed custom template background image:', e.message);
        }
      }
    }

    // 3. Minimalist Double Border
    // Outer Deep Navy Border
    page.drawRectangle({
      x: 26,
      y: 26,
      width: W - 52,
      height: H - 52,
      borderColor: navy,
      borderWidth: 2,
    });

    // Inner Warm Gold Hairline Border
    page.drawRectangle({
      x: 34,
      y: 34,
      width: W - 68,
      height: H - 68,
      borderColor: gold,
      borderWidth: 0.8,
    });

    // Corner Accents (Subtle geometric framing)
    const cornerSize = 14;
    const inset = 30;
    // Top-Left
    page.drawLine({ start: { x: inset, y: H - inset }, end: { x: inset + cornerSize, y: H - inset }, thickness: 2, color: gold });
    page.drawLine({ start: { x: inset, y: H - inset }, end: { x: inset, y: H - inset - cornerSize }, thickness: 2, color: gold });
    // Top-Right
    page.drawLine({ start: { x: W - inset, y: H - inset }, end: { x: W - inset - cornerSize, y: H - inset }, thickness: 2, color: gold });
    page.drawLine({ start: { x: W - inset, y: H - inset }, end: { x: W - inset, y: H - inset - cornerSize }, thickness: 2, color: gold });
    // Bottom-Left
    page.drawLine({ start: { x: inset, y: inset }, end: { x: inset + cornerSize, y: inset }, thickness: 2, color: gold });
    page.drawLine({ start: { x: inset, y: inset }, end: { x: inset, y: inset + cornerSize }, thickness: 2, color: gold });
    // Bottom-Right
    page.drawLine({ start: { x: W - inset, y: inset }, end: { x: W - inset - cornerSize, y: inset }, thickness: 2, color: gold });
    page.drawLine({ start: { x: W - inset, y: inset }, end: { x: W - inset, y: inset + cornerSize }, thickness: 2, color: gold });

    // Precise centering helper
    const drawCentered = (text, y, size, font, color, charSpacing = 0) => {
      const width = font.widthOfTextAtSize(text, size) + (text.length - 1) * charSpacing;
      page.drawText(text, {
        x: cx - width / 2,
        y,
        size,
        font,
        color,
      });
    };

    // 4. Divyam Sun Emblem (Header)
    const sunY = 525;
    page.drawCircle({ x: cx, y: sunY, size: 8, color: navy });

    // 13 Radiating Rays around Sun
    const rayAngles = [-170, -156.7, -143.3, -130, -116.7, -103.3, -90, -76.7, -63.3, -50, -36.7, -23.3, -10];
    for (const deg of rayAngles) {
      const rad = (deg * Math.PI) / 180;
      page.drawLine({
        start: { x: cx + 11 * Math.cos(rad), y: sunY + 11 * Math.sin(rad) },
        end: { x: cx + 18 * Math.cos(rad), y: sunY + 18 * Math.sin(rad) },
        thickness: 1.6,
        color: gold,
      });
    }

    // 5. Header Brand Title
    const platform = certificateData.platform_name || 'DIVYAM FINCAP SERVICES';
    drawCentered(platform.toUpperCase(), 492, 13, bf, navy);
    drawCentered('ACADEMY OF FINANCIAL & CORPORATE EXCELLENCE', 478, 7, f, gold);

    // 6. Certificate Main Title
    drawCentered('CERTIFICATE OF COMPLETION', 438, 21, bf, navy);

    // Gold Divider line with central diamond
    page.drawLine({ start: { x: cx - 110, y: 427 }, end: { x: cx - 10, y: 427 }, thickness: 0.8, color: gold });
    page.drawLine({ start: { x: cx + 10, y: 427 }, end: { x: cx + 110, y: 427 }, thickness: 0.8, color: gold });
    page.drawRectangle({ x: cx - 3, y: 424, width: 6, height: 6, color: gold, rotate: { type: 'degrees', angle: 45 } });

    // 7. Presentation Line
    drawCentered('This is proudly presented to', 396, 10.5, f, muted);

    // 8. Student Name (Centerpiece - Dynamic & Editable)
    const studentName = certificateData.student_name || 'Distinguished Graduate';
    drawCentered(studentName, 348, 28, bf, navy);

    // Gold Accent Underline
    const nameWidth = Math.min(bf.widthOfTextAtSize(studentName, 28) + 40, 360);
    page.drawLine({
      start: { x: cx - nameWidth / 2, y: 338 },
      end: { x: cx + nameWidth / 2, y: 338 },
      thickness: 1.2,
      color: gold,
    });

    // 9. Completion Text
    drawCentered('for successfully completing all professional curriculum and practical assessment requirements for the program in', 308, 9, f, slate);

    // 10. Course Title
    const courseName = certificateData.course_name || 'Corporate Loan Mastery & Credit Analysis';
    drawCentered(courseName, 280, 15, bf, navy);

    // 11. Footer Section (Left: Issue Date & ID, Center: Verified Crest, Right: Signature)
    const footerY = 95;

    // Date
    let dateStr = 'October 16, 2026';
    if (certificateData.completion_date) {
      const d = certificateData.completion_date instanceof Date ? certificateData.completion_date : new Date(certificateData.completion_date);
      dateStr = !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : String(certificateData.completion_date);
    }

    // Left Column: Date, ID, Verify
    page.drawText(`Date of Issue: ${dateStr}`, { x: 55, y: footerY + 22, size: 8, font: f, color: slate });
    const serial = certificateData.serial_number || 'CERT-20261016-D81A';
    page.drawText(`Credential ID: #${serial}`, { x: 55, y: footerY + 9, size: 7.5, font: f, color: muted });
    page.drawText('Verify at: learning.divyamfin.com', { x: 55, y: footerY - 4, size: 7.5, font: f, color: light });

    // Center Column: Minimalist Verified Seal
    const sealX = cx;
    const sealY = footerY + 10;
    page.drawCircle({ x: sealX, y: sealY, size: 24, borderColor: gold, borderWidth: 1.2, color: cream });
    page.drawCircle({ x: sealX, y: sealY, size: 20, borderColor: navy, borderWidth: 0.8 });
    page.drawCircle({ x: sealX, y: sealY, size: 7, color: navy });

    // Right Column: Signature
    const sigLineX = W - 220;
    page.drawLine({ start: { x: sigLineX, y: footerY + 24 }, end: { x: sigLineX + 165, y: footerY + 24 }, thickness: 0.8, color: navy });

    const instructor = certificateData.instructor_name || 'CA Arpit Suresh Kabra';
    page.drawText(instructor, { x: sigLineX, y: footerY + 11, size: 9, font: bf, color: navy });
    page.drawText('Founder & Lead Instructor', { x: sigLineX, y: footerY - 1, size: 7.5, font: f, color: muted });
    page.drawText('Divyam Fincap Services', { x: sigLineX, y: footerY - 12, size: 7.5, font: f, color: muted });

    const bytes = await pdfDoc.save();
    const fn = `certificate-${Date.now()}.pdf`;
    const fp = `uploads/${fn}`;
    const dir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(process.cwd(), fp), bytes);
    return fp;
  } catch (error) {
    console.error('Certificate Error in generateCertificatePDF:', error);
    throw new Error(`Certificate generation failed: ${error.message}`);
  }
};
