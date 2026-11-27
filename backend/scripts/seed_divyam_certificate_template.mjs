import mongoose from 'mongoose';
import { ServerConfig } from '../config/server.config.js';
import CertificateTemplate from '../models/CertificateTemplate.js';
import User from '../models/user.js';

const TEMPLATE_TITLE = 'Divyam Official Executive Certificate';

async function run() {
  try {
    await mongoose.connect(ServerConfig.mongoURI);
    console.log('Connected to MongoDB');

    const adminUser = await User.findOne({ role: 'admin' }).select('_id').lean()
      || await User.findOne().select('_id').lean();

    if (!adminUser) {
      throw new Error('No user found in database to assign as created_by');
    }

    const templatePayload = {
      locale: 'EN',
      title: TEMPLATE_TITLE,
      type: 'course',
      status: 'publish',
      image: 'uploads/divyam_certificate_bg.png',
      template_contents: '<div class="certificate-template-container"></div>',
      created_by: adminUser._id,
      elements: {
        title: {
          content: 'Certificate of Completion',
          font_size: 22,
          font_color: '#003375',
          styles: "font-family: 'Cinzel', Georgia, serif; text-transform: uppercase; letter-spacing: 2px; white-space: nowrap;",
          font_weight_bold: true,
          text_center: true,
          enable: true,
          position_x: 400,
          position_y: 168,
          draggable: false,
        },
        body: {
          content: 'This is proudly presented to',
          font_size: 14,
          font_color: '#64748B',
          styles: "font-family: 'Playfair Display', Georgia, serif; font-style: italic;",
          font_weight_bold: false,
          text_center: true,
          enable: true,
          position_x: 400,
          position_y: 224,
          draggable: true,
        },
        student_name: {
          content: '[student_name]',
          font_size: 30,
          font_color: '#003375',
          styles: "font-family: 'Playfair Display', Georgia, serif;",
          font_weight_bold: true,
          text_center: true,
          enable: true,
          position_x: 400,
          position_y: 254,
          draggable: true,
        },
        completion_text: {
          content: 'for successfully completing all professional curriculum and practical assessment requirements for the programme in',
          font_size: 12,
          font_color: '#475569',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: false,
          text_center: true,
          enable: true,
          position_x: 400,
          position_y: 322,
          draggable: true,
        },
        subtitle: {
          content: '[course_name]',
          font_size: 17,
          font_color: '#003375',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: true,
          text_center: true,
          enable: true,
          position_x: 400,
          position_y: 368,
          draggable: true,
        },
        date: {
          content: 'Date of Issue: [date]',
          font_size: 11,
          font_color: '#475569',
          styles: "font-family: 'Inter', sans-serif;",
          display_date: 'textual',
          font_weight_bold: false,
          text_center: false,
          enable: true,
          position_x: 48,
          position_y: 495,
          draggable: true,
        },
        user_certificate_additional: {
          content: 'Credential ID: [serial_number]',
          font_size: 11,
          font_color: '#64748B',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: false,
          text_center: false,
          enable: true,
          position_x: 48,
          position_y: 515,
          draggable: true,
        },
        hint: {
          content: 'Verify at: learning.divyamfin.com',
          font_size: 11,
          font_color: '#64748B',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: false,
          text_center: false,
          enable: true,
          position_x: 48,
          position_y: 535,
          draggable: true,
        },
        instructor_name: {
          content: 'CA Arpit Suresh Kabra',
          font_size: 12,
          font_color: '#003375',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: true,
          text_center: true,
          enable: true,
          position_x: 640,
          position_y: 499,
          draggable: true,
        },
        platform_name: {
          content: 'Founder & Lead Instructor • Divyam Fincap Services',
          font_size: 10,
          font_color: '#64748B',
          styles: "font-family: 'Inter', sans-serif;",
          font_weight_bold: false,
          text_center: true,
          enable: true,
          position_x: 640,
          position_y: 518,
          draggable: true,
        },
        platform_signature: {
          content: '[platform_signature]',
          image: '',
          image_size: '128',
          enable: false,
          position_x: 640,
          position_y: 455,
          draggable: true,
        },
        stamp: {
          content: '[stamp]',
          image: '',
          image_size: '128',
          enable: false,
          position_x: 400,
          position_y: 480,
          draggable: true,
        },
        qr_code: {
          content: '[qr_code]',
          image_size: '128',
          enable: false,
          position_x: 400,
          position_y: 480,
          draggable: true,
        },
      },
    };

    const existing = await CertificateTemplate.findOne({ title: TEMPLATE_TITLE });
    let doc;
    if (existing) {
      Object.assign(existing, templatePayload);
      doc = await existing.save();
      console.log('Updated existing template:', doc._id.toString());
    } else {
      doc = await CertificateTemplate.create(templatePayload);
      console.log('Created new template:', doc._id.toString());
    }

    const allTemplates = await CertificateTemplate.find({}, 'title type status image').lean();
    console.log('All Certificate Templates in DB:', JSON.stringify(allTemplates, null, 2));
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
