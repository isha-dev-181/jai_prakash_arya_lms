import React from "react";

export interface CertificateTemplateElement {
  content?: string;
  font_size?: number | string;
  font_color?: string;
  styles?: string;
  font_weight_bold?: boolean;
  text_center?: boolean;
  enable?: boolean;
  image?: string;
  image_size?: string | number;
  position_x?: number;
  position_y?: number;
  position?: { x: number; y: number };
}

export interface CertificateTemplateRecord {
  _id: string;
  title: string;
  type?: string;
  status?: string;
  image?: string;
  createdAt?: string;
  elements?: Record<string, CertificateTemplateElement>;
}

interface CertificateTemplatePreviewProps {
  template?: CertificateTemplateRecord | null;
  assetBaseUrl: string;
  courseTitle?: string;
  recipientName?: string;
  instructorName?: string;
  instructorTitle?: string;
  organizationName?: string;
  customImageUrl?: string;
  disabled?: boolean;
}

function parseInlineStyles(styles?: string): React.CSSProperties {
  if (!styles) return {};
  const parsed: Record<string, string> = {};
  styles.split(";").forEach((rule) => {
    const colonIdx = rule.indexOf(":");
    if (colonIdx === -1) return;
    const prop = rule.slice(0, colonIdx).trim();
    const val = rule.slice(colonIdx + 1).trim();
    if (!prop || !val) return;
    const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    parsed[camel] = val;
  });
  return parsed as React.CSSProperties;
}

function buildAssetUrl(baseUrl: string, filePath?: string): string {
  if (!filePath) return "";
  if (
    filePath.startsWith("http://") ||
    filePath.startsWith("https://") ||
    filePath.startsWith("blob:") ||
    filePath.startsWith("data:")
  ) {
    return filePath;
  }
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanPath = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  return `${cleanBase}/${cleanPath}`;
}

/**
 * Dynamically previews the selected CertificateTemplate (either custom-background
 * coordinate template or built-in Divyam HTML template) inside Course Settings.
 */
const CertificateTemplatePreview: React.FC<CertificateTemplatePreviewProps> = ({
  template,
  assetBaseUrl,
  courseTitle = "[Course Name]",
  recipientName = "[Student Name]",
  instructorName = "Dr. Jai Prakash Arya",
  instructorTitle = "Founder & Lead Instructor",
  organizationName = "Dr. Jai Prakash Arya LMS",
  customImageUrl = "",
  disabled = false,
}) => {
  if (disabled) {
    return (
      <div className="w-full max-w-3xl mx-auto rounded-xl border border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/40 p-8 text-center">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Certificates are currently disabled for this course.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Enable &quot;Certificate Available&quot; to preview and issue certificates upon completion.
        </p>
      </div>
    );
  }

  if (customImageUrl) {
    return (
      <div className="w-full max-w-3xl mx-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-2 shadow-md">
        <img
          src={buildAssetUrl(assetBaseUrl, customImageUrl)}
          alt="Custom Course Certificate"
          className="w-full h-auto rounded-lg object-contain"
        />
      </div>
    );
  }

  const formattedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Case 1: Selected template uses a background image + positioned elements (800x600 coordinate space)
  if (template?.image) {
    const bgSrc = buildAssetUrl(assetBaseUrl, template.image);
    const elements = template.elements || {};

    return (
      <div
        className="relative w-full max-w-3xl mx-auto aspect-[4/3] bg-[#FAFBFC] rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden select-none"
        style={{ containerType: "inline-size" }}
      >
        <img
          src={bgSrc}
          alt={template.title}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
        />

        {Object.entries(elements).map(([key, el]) => {
          if (!el || !el.enable) return null;

          const x = el.position?.x ?? el.position_x ?? 0;
          const y = el.position?.y ?? el.position_y ?? 0;
          const leftPct = (x / 800) * 100;
          const topPct = (y / 600) * 100;

          if (
            el.image ||
            key === "platform_signature" ||
            key === "stamp" ||
            key === "qr_code"
          ) {
            if (!el.image) return null;
            const imgSizeCqw = ((parseInt(String(el.image_size || 128), 10) / 800) * 100).toFixed(2);
            return (
              <img
                key={key}
                src={buildAssetUrl(assetBaseUrl, el.image)}
                alt={key}
                style={{
                  position: "absolute",
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${imgSizeCqw}cqw`,
                  height: "auto",
                  transform: el.text_center ? "translateX(-50%)" : "none",
                  zIndex: 10,
                }}
              />
            );
          }

          const rawContent = el.content || "";
          const resolved = rawContent
            .replace(/\[student_name\]/g, recipientName || "[Student Name]")
            .replace(/\[course_name\]/g, courseTitle || "[Course Name]")
            .replace(/\[instructor_name\]/g, instructorName || "Dr. Jai Prakash Arya")
            .replace(/\[platform_name\]/g, organizationName || "Dr. Jai Prakash Arya LMS")
            .replace(/\[serial_number\]/g, "CERT-JPA-PREVIEW")
            .replace(/\[date\]/g, formattedDate);

          const rawFontSize = parseInt(String(el.font_size || 16), 10);
          const fontSizeCqw = (rawFontSize * 0.125).toFixed(3);
          const customCss = parseInlineStyles(el.styles);

          return (
            <div
              key={key}
              style={{
                position: "absolute",
                left: `${leftPct}%`,
                top: `${topPct}%`,
                color: el.font_color || "#0B315B",
                fontWeight: el.font_weight_bold ? "bold" : "normal",
                textAlign: el.text_center ? "center" : "left",
                transform: el.text_center ? "translateX(-50%)" : "none",
                maxWidth: el.text_center ? "88%" : "48%",
                lineHeight: 1.35,
                zIndex: 10,
                ...customCss,
                fontSize: `${fontSizeCqw}cqw`,
              }}
            >
              {resolved}
            </div>
          );
        })}
      </div>
    );
  }

  // Case 2: Built-in HTML Divyam template (image === "") rendered via divyamCertificateTemplate.js
  const elements = template?.elements || {};
  const titleText = elements.title?.content?.trim() || "Certificate of Completion";
  const titleColor = elements.title?.font_color || "#0B315B";
  const studentColor = elements.student_name?.font_color || "#0B315B";
  const verifyHint = elements.hint?.content
    ? elements.hint.content.replace(/^Verify at\s*/i, "").trim()
    : "jpa.nyks@gmail.com";

  return (
    <div
      className="relative w-full max-w-3xl mx-auto aspect-[297/210] bg-[#FAFBFC] text-[#0F172A] rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden select-none"
      style={{ containerType: "inline-size" }}
    >
      {/* Double Hairline Frame */}
      <div
        className="absolute pointer-events-none border-[#0B315B]"
        style={{ inset: "3.2%", borderWidth: "2px" }}
      />
      <div
        className="absolute pointer-events-none border-[#C59B27]/85"
        style={{ inset: "4.4%", borderWidth: "1px" }}
      />
      <div
        className="absolute pointer-events-none border-t-2 border-l-2 border-[#C59B27]"
        style={{ top: "3.8%", left: "3.8%", width: "4.2%", height: "6%" }}
      />
      <div
        className="absolute pointer-events-none border-t-2 border-r-2 border-[#C59B27]"
        style={{ top: "3.8%", right: "3.8%", width: "4.2%", height: "6%" }}
      />
      <div
        className="absolute pointer-events-none border-b-2 border-l-2 border-[#C59B27]"
        style={{ bottom: "3.8%", left: "3.8%", width: "4.2%", height: "6%" }}
      />
      <div
        className="absolute pointer-events-none border-b-2 border-r-2 border-[#C59B27]"
        style={{ bottom: "3.8%", right: "3.8%", width: "4.2%", height: "6%" }}
      />

      <div
        className="relative z-10 w-full h-full flex flex-col justify-between items-center text-center"
        style={{ padding: "5.5% 8% 5%" }}
      >
        <img
          src="/images/logo/divvyam_light.jpeg"
          alt="Dr. Jai Prakash Arya LMS"
          className="object-contain mix-blend-multiply"
          style={{ width: "16.5cqw", height: "auto" }}
        />

        <div className="flex flex-col items-center justify-center my-auto w-full">
          <div
            className="font-bold uppercase leading-none"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "3.05cqw",
              letterSpacing: "0.12em",
              color: titleColor,
            }}
          >
            {titleText}
          </div>
          <div
            className="flex items-center justify-center"
            style={{ width: "26cqw", gap: "1.1cqw", marginTop: "0.9cqw" }}
          >
            <div className="flex-1 bg-[#C59B27]" style={{ height: "1px" }} />
            <div
              className="bg-[#C59B27] rotate-45 shrink-0"
              style={{ width: "0.55cqw", height: "0.55cqw" }}
            />
            <div className="flex-1 bg-[#C59B27]" style={{ height: "1px" }} />
          </div>

          <p
            className="italic text-[#64748B]"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "1.48cqw",
              marginTop: "1.6cqw",
            }}
          >
            {elements.body?.content || "This is proudly presented to"}
          </p>

          <div
            className="font-bold leading-tight"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "3.9cqw",
              color: studentColor,
              marginTop: "0.7cqw",
            }}
          >
            {recipientName || "[Student Name]"}
          </div>
          <div
            className="bg-[#C59B27]"
            style={{ width: "24cqw", height: "1.5px", marginTop: "0.45cqw" }}
          />

          <p
            className="text-[#475569] leading-snug"
            style={{ fontSize: "1.3cqw", maxWidth: "64cqw", marginTop: "1.3cqw" }}
          >
            for successfully completing all professional curriculum and practical assessment
            requirements for the programme in
          </p>

          <div
            className="font-bold text-[#0B315B] leading-snug"
            style={{ fontSize: "2.05cqw", marginTop: "0.8cqw", maxWidth: "74cqw" }}
          >
            {courseTitle || "[Course Name]"}
          </div>
        </div>

        <div className="w-full flex items-end justify-between px-[1.5%]">
          <div
            className="text-left text-[#64748B] leading-relaxed"
            style={{ fontSize: "1.1cqw", minWidth: "25cqw" }}
          >
            <div>
              <strong className="text-[#1E293B]">Date of Issue:</strong> {formattedDate}
            </div>
            <div>
              <strong className="text-[#1E293B]">Credential ID:</strong> CERT-JPA-PREVIEW
            </div>
            <div>
              <strong className="text-[#1E293B]">Verify at:</strong> {verifyHint}
            </div>
          </div>

          <div
            className="rounded-full border border-[#C59B27] flex items-center justify-center bg-[#FAFBFC] shrink-0"
            style={{ width: "8.2cqw", height: "8.2cqw", padding: "0.42cqw" }}
          >
            <div className="w-full h-full rounded-full border border-dashed border-[#0B315B]/75 flex flex-col items-center justify-center text-center leading-none">
              <span
                className="font-bold text-[#0B315B] tracking-wider uppercase"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "0.92cqw" }}
              >
                JPA LMS
              </span>
              <span
                className="font-bold text-[#9A7B2C] uppercase"
                style={{ fontSize: "0.68cqw", letterSpacing: "0.14em", marginTop: "0.28cqw" }}
              >
                VERIFIED
              </span>
            </div>
          </div>

          <div
            className="text-right flex flex-col items-end"
            style={{ minWidth: "25cqw" }}
          >
            <div
              className="text-[#0B315B] leading-none"
              style={{
                fontFamily: '"Mrs Saint Delafield", cursive',
                fontSize: "3.2cqw",
                marginBottom: "0.15cqw",
                paddingRight: "0.6cqw",
              }}
            >
              Dr. Jai Prakash Arya
            </div>
            <div
              className="bg-[#0B315B]"
              style={{ width: "18.5cqw", height: "1px", marginBottom: "0.5cqw" }}
            />
            <div className="font-bold text-[#0B315B] leading-tight" style={{ fontSize: "1.22cqw" }}>
              {elements.instructor_name?.content && elements.instructor_name.content !== "[instructor_name]"
                ? elements.instructor_name.content
                : instructorName}
            </div>
            <div className="text-[#64748B] leading-tight" style={{ fontSize: "1.02cqw", marginTop: "0.15cqw" }}>
              {instructorTitle}
            </div>
            <div className="text-[#64748B] leading-tight" style={{ fontSize: "1.02cqw" }}>
              {elements.platform_name?.content && elements.platform_name.content !== "[platform_name]"
                ? elements.platform_name.content
                : organizationName}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplatePreview;
