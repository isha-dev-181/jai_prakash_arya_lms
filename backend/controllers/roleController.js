import Role from '../models/Role.js';

export const DEFAULT_TABS = [
  { key: 'dashboard', name: 'Dashboard', description: 'Admin dashboard & analytics overview' },
  { key: 'courses', name: 'Courses', description: 'Course creation and management' },
  { key: 'categories', name: 'Categories', description: 'Course categories & subcategories' },
  { key: 'banner', name: 'Banner', description: 'Promotional banners and hero images' },
  { key: 'events', name: 'Events', description: 'Live events and webinar management' },
  { key: 'jobs', name: 'Jobs', description: 'Job portal and postings management' },
  { key: 'leads', name: 'Leads', description: 'Lead pipeline and form capture' },
  { key: 'users', name: 'Users & Roles', description: 'Oversee user accounts and permission roles' },
  { key: 'news', name: 'News', description: 'News articles and publications' },
  { key: 'forum', name: 'Forums', description: 'Community discussion forums' },
  { key: 'students', name: 'Students', description: 'Student directory and records' },
  { key: 'reporters', name: 'Add Reporter', description: 'Reporter account management' },
  { key: 'assignments', name: 'Assignment Submissions', description: 'Student submissions review' },
  { key: 'queries', name: 'Student Queries', description: 'Student support and query tickets' },
  { key: 'requests', name: 'Support Requests', description: 'Helpdesk ticket management' },
  { key: 'chat', name: 'Chat', description: 'Internal messaging and student chat' },
  { key: 'coupons', name: 'Coupons', description: 'Discount coupons and promotional codes' },
  { key: 'device_approvals', name: 'Device Approvals', description: 'Device access and login authorizations' },
  { key: 'testimonials', name: 'Testimonials', description: 'Student reviews and testimonials' },
  { key: 'ai_tool', name: 'AI Tool', description: 'AI assistant and prompt settings' },
  { key: 'leaderboard', name: 'Leaderboard Settings', description: 'Points and gamification settings' },
  { key: 'security', name: 'Security', description: 'Security incidents and login logs' },
  { key: 'sales_analytics', name: 'Sales Analytics', description: 'User, course, and bundle sales reports' },
  { key: 'notifications', name: 'Notifications', description: 'Send notifications and history logs' },
  { key: 'certifications', name: 'Certifications', description: 'Certificate templates and issuing management' },
  { key: 'live_classes', name: 'Live Classes', description: 'Zoom live classes and schedule management' },
  { key: 'filters', name: 'Filters', description: 'Course filters and tags management' },
  { key: 'quizzes', name: 'Quizzes', description: 'Course quizzes and question management' },
];

const buildDefaultPermissions = (isFullAccess = false) => {
  const permObj = {};
  DEFAULT_TABS.forEach((tab) => {
    if (tab.key === 'dashboard') {
      permObj[tab.key] = {
        sales: isFullAccess,
        tickets: isFullAccess,
        courses: true,
        forums: true,
        students: true,
        read: true,
        create: false,
        update: false,
        delete: false,
      };
    } else {
      permObj[tab.key] = {
        create: isFullAccess,
        update: isFullAccess,
        delete: isFullAccess,
        read: true,
        sales: false,
        tickets: false,
      };
    }
  });
  return permObj;
};

// Seed Default Roles if empty
const seedDefaultsIfNeeded = async () => {
  const count = await Role.countDocuments();
  if (count === 0) {
    const defaultRoles = [
      {
        name: 'Admin',
        key: 'admin',
        description: 'admin role for Corporate Cubicles LMS',
        isSystem: true,
        permissions: buildDefaultPermissions(true),
      },
      {
        name: 'Super Admin',
        key: 'super_admin',
        description: 'Full system access & destructive privileges',
        isSystem: true,
        permissions: buildDefaultPermissions(true),
      },
    ];

    await Role.insertMany(defaultRoles);
  }
};

// Get All Roles
export const getAllRoles = async (req, res) => {
  try {
    await seedDefaultsIfNeeded();
    const roles = await Role.find().sort({ createdAt: 1 });
    return res.status(200).json({
      success: true,
      data: roles,
      tabs: DEFAULT_TABS,
    });
  } catch (error) {
    console.error('Error in getAllRoles:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch roles' });
  }
};

// Create New Role
export const createRole = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Role name is required' });
    }

    const key = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const existing = await Role.findOne({ key });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A role with a similar key already exists' });
    }

    const permissions = buildDefaultPermissions(false);
    const newRole = new Role({
      name: name.trim(),
      key,
      description: description ? description.trim() : '',
      isSystem: false,
      permissions,
    });

    await newRole.save();
    return res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: newRole,
    });
  } catch (error) {
    console.error('Error in createRole:', error);
    return res.status(500).json({ success: false, message: 'Failed to create role' });
  }
};

// Update Role and Permissions
export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions } = req.body;

    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (name) role.name = name.trim();
    if (description !== undefined) role.description = description.trim();
    if (permissions) {
      role.permissions = permissions;
    }

    await role.save();
    return res.status(200).json({
      success: true,
      message: 'Role updated successfully',
      data: role,
    });
  } catch (error) {
    console.error('Error in updateRole:', error);
    return res.status(500).json({ success: false, message: 'Failed to update role' });
  }
};

// Delete Role
export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findById(id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (role.isSystem) {
      return res.status(400).json({ success: false, message: 'System default roles cannot be deleted' });
    }

    await Role.findByIdAndDelete(id);
    return res.status(200).json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error) {
    console.error('Error in deleteRole:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete role' });
  }
};
