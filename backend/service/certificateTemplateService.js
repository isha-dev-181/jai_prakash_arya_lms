import CertificateTemplateRepository from '../repository/certificateTemplateRepository.js';

const DEFAULT_ELEMENT_DEFAULTS = {
  title: { content: 'Certificate of Completion', font_size: 32, font_color: '#003375', enable: true },
  subtitle: { content: 'Awarded for Excellence', font_size: 18, font_color: '#C59B27', text_center: true, enable: true },
  body: { content: 'This is proudly presented to', font_size: 14, font_color: '#64748B', text_center: true, enable: true },
  student_name: { content: '[student_name]', font_size: 26, font_color: '#003375', font_weight_bold: true, text_center: true, enable: true },
  completion_text: {
    content: 'for successfully completing the course.',
    font_size: 16,
    font_color: '#475569',
    text_center: true,
    enable: true,
  },
  date: { content: '[date]', display_date: 'textual', font_size: 12, font_color: '#64748B', enable: true },
  qr_code: { content: '[qr_code]', image_size: '192', enable: false },
  hint: { content: 'Verify at learning.divyamfin.com', font_size: 11, font_color: '#64748B', enable: true },
  instructor_name: { content: '[instructor_name]', font_size: 14, font_color: '#003375', enable: true },
  platform_name: { content: '[platform_name]', font_size: 14, font_color: '#003375', enable: true },
  user_certificate_additional: { content: '[user_certificate_additional]', enable: false },
  platform_signature: { content: '[platform_signature]', image_size: '128', enable: false },
  stamp: { content: '[stamp]', image_size: '128', enable: false },
};

function normalizeTemplateElements(elements = {}) {
  const normalized = {};
  for (const [key, defaults] of Object.entries(DEFAULT_ELEMENT_DEFAULTS)) {
    normalized[key] = { ...defaults, ...(elements[key] || {}) };
  }
  return normalized;
}

function withNormalizedElements(template) {
  if (!template) return template;
  return {
    ...template,
    elements: normalizeTemplateElements(template.elements),
  };
}

class CertificateTemplateService {
  constructor() {
    this.certificateTemplateRepository = new CertificateTemplateRepository();
  }

 async createCertificateTemplate(data, userId) {
    try {
      const templateData = {
        ...data,
        created_by: userId,
      };
      return await this.certificateTemplateRepository.create(templateData);
    } catch (error) {
      throw new Error(`Error creating certificate template: ${error.message}`);
    }
  }

  async getCertificateTemplate(id) {
    try {
      const template = await this.certificateTemplateRepository.findById(id);
      if (!template) {
        throw new Error('Certificate template not found');
      }
      return withNormalizedElements(template);
    } catch (error) {
      throw new Error(`Error fetching certificate template: ${error.message}`);
    }
  }

  async getAllCertificateTemplates(page = 1, limit = 10) {
    try {
      const [templates, totalCount] = await Promise.all([
        this.certificateTemplateRepository.findAll(page, limit),
        this.certificateTemplateRepository.countAll(),
      ]);
      return {
        templates: templates.map(withNormalizedElements),
        totalCount,
      };
    } catch (error) {
      throw new Error(`Error fetching certificate templates: ${error.message}`);
    }
  }

  async updateCertificateTemplate(id, data, userId) {
    try {
      const template = await this.certificateTemplateRepository.findById(id);
      if (!template) {
        throw new Error('Certificate template not found');
      }
      const updateData = {
        ...data,
        updated_by: userId,
      };
      return await this.certificateTemplateRepository.update(id, updateData);
    } catch (error) {
      throw new Error(`Error updating certificate template: ${error.message}`);
    }
  }

  async deleteCertificateTemplate(id) {
    try { 
      const template = await this.certificateTemplateRepository.findById(id);
      if (!template) {
        throw new Error('Certificate template not found');
      }
      return await this.certificateTemplateRepository.destroy(id);
    } catch (error) {
      throw new Error(`Error deleting certificate template: ${error.message}`);
    }
  }
}

export default CertificateTemplateService;