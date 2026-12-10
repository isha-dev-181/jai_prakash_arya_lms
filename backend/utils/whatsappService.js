import axios from 'axios';

/**
 * Sanitize and format phone number for WhatsApp API (e.g. 9173340535 -> 919173340535)
 * Defaults to 91 prefix for 10-digit Indian numbers
 */
export const sanitizeWhatsAppNumber = (phoneStr) => {
  if (!phoneStr) return '919173340535';
  let cleaned = String(phoneStr).replace(/[^0-9]/g, '');
  
  // Remove leading 0 if present
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }

  // If 10 digits (standard Indian mobile), prepend 91
  if (cleaned.length === 10) {
    return `91${cleaned}`;
  }

  return cleaned || '919173340535';
};

/**
 * Format new lead details into a clean, professional WhatsApp text message
 */
export const formatLeadWhatsAppMessage = ({
  formTitle = 'Lead Capture Form',
  name = 'New Lead',
  phone = '',
  email = '',
  company = '',
  customData = {},
  createdAt = new Date(),
}) => {
  const istDateStr = new Date(createdAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  let customFieldsText = '';
  if (customData && typeof customData === 'object') {
    const entries = customData instanceof Map ? Array.from(customData.entries()) : Object.entries(customData);
    const filtered = entries.filter(([k, v]) => {
      const kl = k.toLowerCase();
      return !kl.includes('name') && !kl.includes('phone') && !kl.includes('email') && !kl.includes('company') && v;
    });

    if (filtered.length > 0) {
      customFieldsText = '\n' + filtered.map(([k, v]) => `📌 *${k}:* ${v}`).join('\n');
    }
  }

  const message = 
`🔔 *NEW LEAD CAPTURED!*
━━━━━━━━━━━━━━━━━━━━
📋 *Form:* ${formTitle}
👤 *Name:* ${name || 'N/A'}
📞 *Phone:* ${phone || 'Not provided'}
📧 *Email:* ${email || 'Not provided'}
🏢 *Company:* ${company || 'N/A'}${customFieldsText}
⏰ *Time:* ${istDateStr}
━━━━━━━━━━━━━━━━━━━━
_Dr. Jai Prakash Arya Academy Automated Lead Alert_`;

  return message;
};

/**
 * Build direct WhatsApp API link (wa.me / api.whatsapp.com)
 */
export const generateWhatsAppUrl = (targetNumber, message) => {
  const cleanNumber = sanitizeWhatsAppNumber(targetNumber);
  return `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(message)}`;
};

/**
 * Send automated WhatsApp alert to the admin
 * Attempts external gateways (Twilio, Meta Cloud API, CallMeBot, Webhook) if configured,
 * and always produces the direct WhatsApp link.
 */
export const sendAdminWhatsAppNotification = async ({ lead, form }) => {
  try {
    const rawTargetNumber = form?.whatsappNotificationNumber || process.env.ADMIN_WHATSAPP_NUMBER || '91373 91288';
    const cleanNumber = sanitizeWhatsAppNumber(rawTargetNumber);

    const messageText = formatLeadWhatsAppMessage({
      formTitle: form?.title || lead?.source || 'Public Form',
      name: lead?.name || 'New Lead',
      phone: lead?.phone || '',
      email: lead?.email || '',
      company: lead?.company || '',
      customData: lead?.customData || {},
      createdAt: lead?.createdAt || new Date(),
    });

    const whatsappUrl = generateWhatsAppUrl(cleanNumber, messageText);

    // 1. If Twilio WhatsApp credentials are present
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_NUMBER) {
      try {
        const { default: twilio } = await import('twilio');
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
          from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
          to: `whatsapp:+${cleanNumber}`,
          body: messageText,
        });
        console.log(`✅ [Twilio] WhatsApp alert successfully sent to +${cleanNumber}`);
      } catch (twilioErr) {
        console.warn('⚠️ [Twilio] WhatsApp dispatch error:', twilioErr?.message || twilioErr);
      }
    }

    // 2. If Meta WhatsApp Cloud API credentials are present
    if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      try {
        await axios.post(
          `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: cleanNumber,
            type: 'text',
            text: { preview_url: false, body: messageText },
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
              'Content-Type': 'application/json',
            },
            timeout: 5000,
          }
        );
        console.log(`✅ [Meta Cloud API] WhatsApp alert successfully sent to +${cleanNumber}`);
      } catch (metaErr) {
        console.warn('⚠️ [Meta Cloud API] WhatsApp dispatch error:', metaErr?.response?.data || metaErr?.message);
      }
    }

    // 3. If CallMeBot API key is present
    if (process.env.CALLMEBOT_API_KEY) {
      try {
        await axios.get(
          `https://api.callmebot.com/whatsapp.php?phone=+${cleanNumber}&text=${encodeURIComponent(messageText)}&apikey=${process.env.CALLMEBOT_API_KEY}`,
          { timeout: 5000 }
        );
        console.log(`✅ [CallMeBot] WhatsApp alert successfully sent to +${cleanNumber}`);
      } catch (cmbErr) {
        console.warn('⚠️ [CallMeBot] WhatsApp dispatch error:', cmbErr?.message);
      }
    }

    // 4. If Custom Webhook Gateway URL is configured
    if (process.env.WHATSAPP_GATEWAY_URL) {
      try {
        await axios.post(
          process.env.WHATSAPP_GATEWAY_URL,
          {
            to: cleanNumber,
            message: messageText,
            lead: {
              id: lead?._id,
              name: lead?.name,
              phone: lead?.phone,
              email: lead?.email,
              form: form?.title,
            },
          },
          { timeout: 5000 }
        );
        console.log(`✅ [Custom Gateway] WhatsApp webhook triggered for +${cleanNumber}`);
      } catch (gwErr) {
        console.warn('⚠️ [Custom Gateway] WhatsApp dispatch error:', gwErr?.message);
      }
    }

    console.log(`📲 [WHATSAPP ALERT] Lead "${lead?.name}" (${lead?.phone || 'No Phone'}) alert prepared for Admin WhatsApp: +${cleanNumber}`);

    return {
      success: true,
      targetPhone: cleanNumber,
      whatsappUrl,
      messageText,
    };
  } catch (err) {
    console.error('Error in sendAdminWhatsAppNotification:', err);
    return {
      success: false,
      error: err.message,
      whatsappUrl: generateWhatsAppUrl('919173340535', 'New Lead Inquiry'),
      targetPhone: '919173340535',
    };
  }
};
