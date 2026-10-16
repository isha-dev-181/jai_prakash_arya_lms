import Lead from '../models/Lead.js';
import LeadForm from '../models/LeadForm.js';
import LeadStage from '../models/LeadStage.js';
import { sendAdminWhatsAppNotification } from '../utils/whatsappService.js';

/**
 * Get leads with summary stats and stage filtering
 */
export const getLeads = async (req, res) => {
  try {
    const { search = '', stage = '', source = '' } = req.query;

    const query = { isDeleted: false };
    if (stage) query.stage = stage;
    if (source) query.source = source;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { source: { $regex: search, $options: 'i' } },
      ];
    }

    const leads = await Lead.find(query).sort({ createdAt: -1 });

    // Aggregate statistics
    const allLeads = await Lead.find({ isDeleted: false });
    const totalLeads = allLeads.length;

    const pipelineValue = allLeads
      .filter(l => l.stage !== 'CLOSED LOST')
      .reduce((acc, curr) => acc + (curr.value || 0), 0);

    const wonDealsLeads = allLeads.filter(l => l.stage === 'CLOSED WON');
    const wonDeals = wonDealsLeads.length;

    const wonRevenue = wonDealsLeads.reduce((acc, curr) => acc + (curr.value || 0), 0);

    const conversionRate = totalLeads > 0 ? Math.round((wonDeals / totalLeads) * 100) : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalLeads,
        pipelineValue,
        wonDeals,
        wonRevenue,
        conversionRate,
      },
      leads,
    });
  } catch (error) {
    console.error('Error in getLeads:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch leads.' });
  }
};

/**
 * Create a new lead manually
 */
export const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, stage, value, source, rating, notes } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Lead name is required.' });
    }

    const newLead = new Lead({
      name,
      email: email || '',
      phone: phone || '',
      company: company || '',
      stage: stage || 'NEW LEAD',
      value: value ? Number(value) : 0,
      source: source || 'Direct',
      rating: rating ? Number(rating) : 0,
      notes: notes ? [{ text: notes, createdAt: new Date() }] : [],
      activityLogs: [{
        action: 'Lead Created',
        details: `Lead created manually via Admin Panel. Stage: ${stage || 'NEW LEAD'}`,
        performedBy: req.user?.name || req.user?.email || 'Admin',
        createdAt: new Date(),
      }],
    });

    await newLead.save();

    return res.status(201).json({ success: true, lead: newLead });
  } catch (error) {
    console.error('Error in createLead:', error);
    return res.status(500).json({ success: false, message: 'Failed to create lead.' });
  }
};

/**
 * Update existing lead details or stage
 */
export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    // Check if stage changed
    if (updateData.stage && updateData.stage !== lead.stage) {
      lead.activityLogs.push({
        action: 'Stage Changed',
        details: `Stage updated from "${lead.stage}" to "${updateData.stage}"`,
        performedBy: req.user?.name || req.user?.email || 'Admin',
        createdAt: new Date(),
      });
    }

    // Apply updates
    Object.assign(lead, updateData);
    await lead.save();

    return res.status(200).json({ success: true, lead });
  } catch (error) {
    console.error('Error in updateLead:', error);
    return res.status(500).json({ success: false, message: 'Failed to update lead.' });
  }
};

/**
 * Delete a lead
 */
export const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    await Lead.findByIdAndUpdate(id, { isDeleted: true });
    return res.status(200).json({ success: true, message: 'Lead deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteLead:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete lead.' });
  }
};

// ==========================================
// LEAD CAPTURE FORMS CONTROLLERS
// ==========================================

/**
 * Get all active lead forms
 */
export const getLeadForms = async (req, res) => {
  try {
    const forms = await LeadForm.find({ isDeleted: false }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, forms });
  } catch (error) {
    console.error('Error in getLeadForms:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch lead forms.' });
  }
};

/**
 * Get single lead form by ID (Public accessible)
 */
export const getLeadFormById = async (req, res) => {
  try {
    const { id } = req.params;
    const form = await LeadForm.findOne({ _id: id, isDeleted: false });

    if (!form) {
      return res.status(404).json({ success: false, message: 'Lead capture form not found.' });
    }

    return res.status(200).json({ success: true, form });
  } catch (error) {
    console.error('Error in getLeadFormById:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch form details.' });
  }
};

/**
 * Create a lead capture form
 */
export const createLeadForm = async (req, res) => {
  try {
    const { title, description, fields, submitButtonText, themeColor, position, badgeText, successMessage, redirectUrl, whatsappNotificationNumber, sendWhatsAppAlert } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Form title is required.' });
    }

    const defaultFields = [
      { id: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'Enter your full name' },
      { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'Enter your email address' },
    ];

    const newForm = new LeadForm({
      title,
      description: description || '',
      fields: fields && fields.length > 0 ? fields : defaultFields,
      submitButtonText: submitButtonText || 'Submit Request',
      themeColor: themeColor || 'brand',
      position: position || 'center',
      badgeText: badgeText || '',
      successMessage: successMessage || 'Form submitted successfully! Thank you for reaching out.',
      redirectUrl: redirectUrl || '',
      whatsappNotificationNumber: whatsappNotificationNumber || '9173340535',
      sendWhatsAppAlert: sendWhatsAppAlert !== undefined ? sendWhatsAppAlert : true,
    });

    await newForm.save();

    return res.status(201).json({ success: true, form: newForm });
  } catch (error) {
    console.error('Error in createLeadForm:', error);
    return res.status(500).json({ success: false, message: 'Failed to create form.' });
  }
};

/**
 * Update lead form configuration
 */
export const updateLeadForm = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedForm = await LeadForm.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedForm) {
      return res.status(404).json({ success: false, message: 'Form not found.' });
    }

    return res.status(200).json({ success: true, form: updatedForm });
  } catch (error) {
    console.error('Error in updateLeadForm:', error);
    return res.status(500).json({ success: false, message: 'Failed to update form.' });
  }
};

/**
 * Soft delete a lead form
 */
export const deleteLeadForm = async (req, res) => {
  try {
    const { id } = req.params;
    await LeadForm.findByIdAndUpdate(id, { isDeleted: true });
    return res.status(200).json({ success: true, message: 'Form deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteLeadForm:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete form.' });
  }
};

/**
 * Submit public lead form endpoint (No authentication required)
 */
export const submitPublicLeadForm = async (req, res) => {
  try {
    const { formId } = req.params;
    const formData = req.body || {};

    const form = await LeadForm.findOne({ _id: formId, isDeleted: false });
    if (!form || !form.isActive) {
      return res.status(404).json({ success: false, message: 'Form is currently unavailable.' });
    }

    let name = '';
    let email = '';
    let phone = '';
    let company = '';

    const customData = {};

    // Intelligently extract values matching form field definitions
    if (form.fields && Array.isArray(form.fields)) {
      for (const field of form.fields) {
        const val = formData[field.id] !== undefined ? formData[field.id] : formData[field.label];
        if (val !== undefined && val !== null && val !== '') {
          customData[field.label] = val;
          const labelLower = (field.label || '').toLowerCase();
          const typeLower = (field.type || '').toLowerCase();

          if (!name && (labelLower.includes('name') || field.id === 'name')) {
            name = String(val);
          } else if (!email && (labelLower.includes('email') || typeLower === 'email' || field.id === 'email')) {
            email = String(val);
          } else if (!phone && (labelLower.includes('phone') || labelLower.includes('mobile') || labelLower.includes('contact') || field.id === 'phone')) {
            phone = String(val);
          } else if (!company && (labelLower.includes('company') || labelLower.includes('organization') || field.id === 'company')) {
            company = String(val);
          }
        }
      }
    }

    // Fallbacks if not matched via fields array
    if (!name) name = formData.name || formData['Full Name'] || formData.fullName || Object.values(formData)[0] || 'New Lead';
    if (!email) email = formData.email || formData['Email Address'] || '';
    if (!phone) phone = formData.phone || formData['Phone Number'] || '';
    if (!company) company = formData.company || '';

    // Create lead entry automatically
    const newLead = new Lead({
      name,
      email,
      phone,
      company,
      stage: 'NEW LEAD',
      value: 0,
      source: form.title || 'Web Form',
      formId: form._id,
      customData,
      activityLogs: [{
        action: 'Form Submitted',
        details: `Captured from web form: "${form.title}"`,
        performedBy: 'Public Web Visitor',
        createdAt: new Date(),
      }],
    });

    await newLead.save();

    // Increment submissions count on form
    form.submissionsCount = (form.submissionsCount || 0) + 1;
    await form.save();

    // Trigger automated WhatsApp notification to Admin (Default: 9173340535)
    let whatsappResult = null;
    try {
      if (form.sendWhatsAppAlert !== false) {
        whatsappResult = await sendAdminWhatsAppNotification({
          lead: newLead,
          form,
        });

        if (whatsappResult?.whatsappUrl) {
          newLead.activityLogs.push({
            action: 'WhatsApp Notification Triggered',
            details: `Automated WhatsApp alert generated for Admin (${whatsappResult.targetPhone})`,
            performedBy: 'System',
            createdAt: new Date(),
          });
          await newLead.save();
        }
      }
    } catch (waErr) {
      console.error('WhatsApp notification dispatch error:', waErr);
    }

    return res.status(200).json({
      success: true,
      message: form.successMessage || 'Form submitted successfully! Thank you for reaching out.',
      redirectUrl: form.redirectUrl || null,
      whatsappUrl: whatsappResult?.whatsappUrl || null,
      adminPhone: whatsappResult?.targetPhone || '91373 91288',
      leadId: newLead._id,
    });
  } catch (error) {
    console.error('Error in submitPublicLeadForm:', error);
    return res.status(500).json({ success: false, message: 'Unable to process submission.' });
  }
};

// ==========================================
// LEAD STAGE SECTIONS CONTROLLERS
// ==========================================

const DEFAULT_STAGES = ['NEW LEAD', 'CONTACTED', 'QUALIFIED', 'CLOSED WON'];

/**
 * Get all active stages (initializes defaults if none exist)
 */
export const getLeadStages = async (req, res) => {
  try {
    let stages = await LeadStage.find().sort({ order: 1, createdAt: 1 });

    if (stages.length === 0) {
      const initialDocs = DEFAULT_STAGES.map((name, idx) => ({
        name,
        order: idx,
        isSystem: true,
      }));
      stages = await LeadStage.insertMany(initialDocs);
    }

    return res.status(200).json({ success: true, stages });
  } catch (error) {
    console.error('Error in getLeadStages:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch lead stages.' });
  }
};

/**
 * Create a new lead stage / section
 */
export const createLeadStage = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Stage name is required.' });
    }

    const trimmedName = name.trim().toUpperCase();

    const existing = await LeadStage.findOne({ name: trimmedName });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Stage section already exists.' });
    }

    const count = await LeadStage.countDocuments();
    const newStage = new LeadStage({
      name: trimmedName,
      order: count,
      isSystem: false,
    });

    await newStage.save();
    return res.status(201).json({ success: true, stage: newStage });
  } catch (error) {
    console.error('Error in createLeadStage:', error);
    return res.status(500).json({ success: false, message: 'Failed to create lead stage.' });
  }
};

/**
 * Delete a custom lead stage
 */
export const deleteLeadStage = async (req, res) => {
  try {
    const { id } = req.params;
    await LeadStage.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: 'Stage deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteLeadStage:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete stage.' });
  }
};

/**
 * Update lead stage section (rename or edit order)
 */
export const updateLeadStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, order } = req.body;

    const stage = await LeadStage.findById(id);
    if (!stage) {
      return res.status(404).json({ success: false, message: 'Stage section not found.' });
    }

    const oldName = stage.name;

    if (name && name.trim()) {
      stage.name = name.trim().toUpperCase();
      if (oldName !== stage.name) {
        await Lead.updateMany({ stage: oldName }, { stage: stage.name });
      }
    }

    if (order !== undefined) {
      stage.order = Number(order);
    }

    await stage.save();
    return res.status(200).json({ success: true, stage });
  } catch (error) {
    console.error('Error in updateLeadStage:', error);
    return res.status(500).json({ success: false, message: 'Failed to update stage section.' });
  }
};

/**
 * Reorder multiple stage sections
 */
export const reorderLeadStages = async (req, res) => {
  try {
    const { stages } = req.body;
    if (Array.isArray(stages)) {
      for (let i = 0; i < stages.length; i++) {
        const item = stages[i];
        const id = typeof item === 'string' ? item : item._id;
        if (id) {
          await LeadStage.findByIdAndUpdate(id, { order: i });
        }
      }
    }
    const updatedStages = await LeadStage.find().sort({ order: 1, createdAt: 1 });
    return res.status(200).json({ success: true, stages: updatedStages });
  } catch (error) {
    console.error('Error in reorderLeadStages:', error);
    return res.status(500).json({ success: false, message: 'Failed to reorder stage sections.' });
  }
};

// ==========================================
// LEAD REMINDER & FOLLOW-UP CONTROLLERS
// ==========================================

/**
 * Update lead reminder settings
 */
export const updateLeadReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const { enabled, remindAt, notificationTone, volume, isCompleted, note } = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    if (!lead.reminder) {
      lead.reminder = {};
    }

    if (enabled !== undefined) lead.reminder.enabled = enabled;
    if (remindAt !== undefined) lead.reminder.remindAt = remindAt ? new Date(remindAt) : null;
    if (notificationTone !== undefined) lead.reminder.notificationTone = notificationTone;
    if (volume !== undefined) lead.reminder.volume = Number(volume);
    if (isCompleted !== undefined) lead.reminder.isCompleted = isCompleted;
    if (note !== undefined) lead.reminder.note = note;

    const logAction = enabled
      ? (isCompleted ? 'Reminder Completed' : 'Reminder Scheduled')
      : 'Reminder Disabled';
    const logDetails = enabled
      ? `Tone: ${lead.reminder.notificationTone}, Time: ${lead.reminder.remindAt ? new Date(lead.reminder.remindAt).toLocaleString() : 'N/A'}${note ? ` - "${note}"` : ''}`
      : 'Reminder was disabled/cleared.';

    lead.activityLogs.push({
      action: logAction,
      details: logDetails,
      performedBy: req.user?.name || req.user?.email || 'Admin',
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(200).json({
      success: true,
      message: 'Reminder updated successfully.',
      lead,
    });
  } catch (error) {
    console.error('Error in updateLeadReminder:', error);
    return res.status(500).json({ success: false, message: 'Failed to update reminder.' });
  }
};

/**
 * Add a follow-up to a lead
 */
export const addLeadFollowup = async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduledAt, channel, message, autoSend, status } = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    const newFollowup = {
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      channel: channel || 'whatsapp',
      message: message || '',
      autoSend: !!autoSend,
      status: status || 'PENDING',
      createdAt: new Date(),
      sentAt: status === 'SENT' || status === 'COMPLETED' ? new Date() : null,
    };

    lead.followups.push(newFollowup);

    lead.activityLogs.push({
      action: `Follow-up Created (${newFollowup.channel.toUpperCase()})`,
      details: `Scheduled for ${newFollowup.scheduledAt.toLocaleString()}: "${newFollowup.message.slice(0, 80)}${newFollowup.message.length > 80 ? '...' : ''}"`,
      performedBy: req.user?.name || req.user?.email || 'Admin',
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(201).json({
      success: true,
      message: 'Follow-up added successfully.',
      lead,
    });
  } catch (error) {
    console.error('Error in addLeadFollowup:', error);
    return res.status(500).json({ success: false, message: 'Failed to add follow-up.' });
  }
};

/**
 * Update follow-up status or message
 */
export const updateLeadFollowup = async (req, res) => {
  try {
    const { id, followupId } = req.params;
    const { status, scheduledAt, message, channel } = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    const followup = lead.followups.id(followupId);
    if (!followup) {
      return res.status(404).json({ success: false, message: 'Follow-up not found.' });
    }

    if (status !== undefined) {
      followup.status = status;
      if (status === 'SENT' || status === 'COMPLETED') {
        followup.sentAt = new Date();
      }
    }
    if (scheduledAt !== undefined) followup.scheduledAt = new Date(scheduledAt);
    if (message !== undefined) followup.message = message;
    if (channel !== undefined) followup.channel = channel;

    lead.activityLogs.push({
      action: `Follow-up Updated (${followup.channel.toUpperCase()})`,
      details: `Status: ${followup.status}${status === 'SENT' ? ' (Dispatched)' : ''}`,
      performedBy: req.user?.name || req.user?.email || 'Admin',
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(200).json({
      success: true,
      message: 'Follow-up updated successfully.',
      lead,
    });
  } catch (error) {
    console.error('Error in updateLeadFollowup:', error);
    return res.status(500).json({ success: false, message: 'Failed to update follow-up.' });
  }
};

/**
 * Delete a follow-up
 */
export const deleteLeadFollowup = async (req, res) => {
  try {
    const { id, followupId } = req.params;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    lead.followups.pull(followupId);

    lead.activityLogs.push({
      action: 'Follow-up Deleted',
      details: `Follow-up entry removed.`,
      performedBy: req.user?.name || req.user?.email || 'Admin',
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(200).json({
      success: true,
      message: 'Follow-up deleted successfully.',
      lead,
    });
  } catch (error) {
    console.error('Error in deleteLeadFollowup:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete follow-up.' });
  }
};

/**
 * Add a note to a lead with audit trail
 */
export const addLeadNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Note text cannot be empty.' });
    }

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    const noteObj = {
      text: text.trim(),
      createdAt: new Date(),
    };

    lead.notes.push(noteObj);
    lead.activityLogs.push({
      action: 'Note Added',
      details: `"${text.trim().slice(0, 80)}${text.trim().length > 80 ? '...' : ''}"`,
      performedBy: req.user?.name || req.user?.email || 'Admin',
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(200).json({
      success: true,
      message: 'Note added successfully.',
      lead,
    });
  } catch (error) {
    console.error('Error in addLeadNote:', error);
    return res.status(500).json({ success: false, message: 'Failed to add note.' });
  }
};

/**
 * Get all due reminders across active leads
 */
export const getDueReminders = async (req, res) => {
  try {
    const now = new Date();
    // Query leads with enabled, uncompleted reminders whose remindAt is <= now (or within the last 24 hours to prevent endless alert backlog)
    const leadsWithDueReminders = await Lead.find({
      isDeleted: false,
      'reminder.enabled': true,
      'reminder.isCompleted': false,
      'reminder.remindAt': { $lte: now },
    }).sort({ 'reminder.remindAt': 1 });

    return res.status(200).json({
      success: true,
      dueReminders: leadsWithDueReminders,
    });
  } catch (error) {
    console.error('Error in getDueReminders:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch due reminders.' });
  }
};
