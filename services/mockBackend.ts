
import { User, FeedbackForm, FeedbackResponse, RoleConfig, Notification, UserRole } from '../types';
import { INITIAL_ROLE_CONFIG, SEED_USERS, SEED_FORMS, SEED_DEPARTMENTS, SEED_COURSES } from '../constants';

// In-memory storage simulation
let currentUser: User | null = null;
let users = [...SEED_USERS];
// Migrate seed forms to include versioning fields if missing
let forms = SEED_FORMS.map(f => ({
  ...f,
  groupId: f.groupId || f.id,
  version: f.version || 1,
  status: f.status || 'open'
})) as FeedbackForm[];

let responses: FeedbackResponse[] = [];
let roleConfig = { ...INITIAL_ROLE_CONFIG };
let notifications: Notification[] = [
  { id: 'n1', title: 'Welcome', message: 'Welcome to UniFeedback v1.0', type: 'info', isRead: false, createdAt: new Date().toISOString() }
];

// Helper to simulate network latency
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const mockBackend = {
  // --- AUTH ---
  // Updated signature to accept password (even if ignored in mock) for interface consistency
  login: async (email: string, password?: string): Promise<User> => {
    await delay(600);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('User not found');
    currentUser = user;
    return user;
  },

  logout: async () => {
    await delay(200);
    currentUser = null;
  },

  getCurrentUser: async () => {
    return currentUser;
  },

  // --- USER PROFILE ---
  updateUserProfile: async (uid: string, data: { name: string }) => {
    await delay(500);
    // Security: Ensure logged-in user is updating their own profile
    if (!currentUser || currentUser.uid !== uid) {
      throw new Error("Unauthorized: You can only modify your own profile.");
    }

    const idx = users.findIndex(u => u.uid === uid);
    if (idx === -1) throw new Error("User not found");
    
    users[idx] = { ...users[idx], ...data };
    // Update local session reference
    currentUser = users[idx];
    
    return users[idx];
  },

  changePassword: async (uid: string, oldPass: string, newPass: string) => {
    await delay(800);
    // Security: Ensure logged-in user is changing their own password
    if (!currentUser || currentUser.uid !== uid) {
        throw new Error("Unauthorized: You can only change your own password.");
    }

    // In a real backend, we would verify the hash of oldPass
    if (newPass.length < 6) throw new Error("Password must be at least 6 characters");
    return true;
  },

  // --- ROLES ---
  getRoleConfig: async (): Promise<RoleConfig> => {
    await delay(300);
    return roleConfig;
  },

  updateRoleConfig: async (newConfig: RoleConfig) => {
    await delay(500);
    roleConfig = newConfig;
    return roleConfig;
  },

  checkPermission: (role: UserRole, permission: string): boolean => {
    const allowed = roleConfig.roles[role] || [];
    return allowed.includes(permission);
  },

  // --- USERS MANAGEMENT ---
  getAllUsers: async () => {
    await delay(300);
    return [...users];
  },

  createUser: async (userData: Omit<User, 'uid'>) => {
    await delay(500);
    const existing = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) throw new Error("User with this email already exists.");

    const newUser: User = {
        uid: `user-${Date.now()}`,
        ...userData
    };
    users.push(newUser);
    return newUser;
  },

  createUsersBatch: async (usersData: Omit<User, 'uid'>[]) => {
    await delay(1000);
    const results = { success: 0, failed: 0, errors: [] as string[] };
    
    for (const u of usersData) {
        // Simple validation
        if (!u.email || !u.name || !u.role) {
             results.failed++;
             results.errors.push(`Skipped invalid row: ${u.email || 'MISSING_EMAIL'}`);
             continue;
        }
        
        // Check duplicate
        const exists = users.find(existing => existing.email.toLowerCase() === u.email.toLowerCase());
        if (exists) {
            results.failed++;
            results.errors.push(`Email already exists: ${u.email}`);
            continue;
        }

        users.push({
            uid: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            ...u
        });
        results.success++;
    }
    return results;
  },

  updateUserRole: async (uid: string, newRole: UserRole) => {
    await delay(400);
    const idx = users.findIndex(u => u.uid === uid);
    if (idx === -1) throw new Error("User not found");
    users[idx] = { ...users[idx], role: newRole };
    return users[idx];
  },

  // --- FORMS & VERSIONING ---
  getForms: async (filters?: { status?: string, courseId?: string, groupId?: string }): Promise<FeedbackForm[]> => {
    await delay(400);
    let result = [...forms];
    if (filters?.status) {
      result = result.filter(f => f.status === filters.status);
    }
    if (filters?.courseId) {
      result = result.filter(f => f.assignedCourseId === filters.courseId);
    }
    if (filters?.groupId) {
      result = result.filter(f => f.groupId === filters.groupId);
    }
    // By default, sort by date desc
    return result.sort((a, b) => new Date(b.openDate).getTime() - new Date(a.openDate).getTime());
  },

  createForm: async (form: Omit<FeedbackForm, 'id' | 'version' | 'groupId'>) => {
    await delay(600);
    const id = `form-${Date.now()}`;
    const newForm: FeedbackForm = { 
        ...form, 
        id,
        groupId: id, // New group starts with its own ID
        version: 1 
    };
    forms.push(newForm);
    
    notifications.push({
        id: `n-${Date.now()}`,
        title: 'New Feedback Form',
        message: `A new form "${newForm.title}" is now open.`,
        type: 'info',
        isRead: false,
        createdAt: new Date().toISOString()
    });
    return newForm;
  },

  updateForm: async (id: string, updates: Partial<FeedbackForm>) => {
    await delay(600);
    const existingIndex = forms.findIndex(f => f.id === id);
    if (existingIndex === -1) throw new Error("Form not found");
    
    const existingForm = forms[existingIndex];
    
    // Check if responses exist for this specific form ID
    const hasResponses = responses.some(r => r.formId === id);

    if (hasResponses) {
        // VERSIONING LOGIC:
        // 1. Archive the old form (optional, or just close it)
        forms[existingIndex] = { ...existingForm, status: 'archived' };
        
        // 2. Create new version
        const newVersionNumber = existingForm.version + 1;
        const newId = `${existingForm.groupId}-v${newVersionNumber}`;
        
        const newForm: FeedbackForm = {
            ...existingForm,
            ...updates,
            id: newId,
            groupId: existingForm.groupId,
            version: newVersionNumber,
            status: 'open', // Reset status to open for the new version
            openDate: new Date().toISOString() // Reset open date
        };
        
        forms.push(newForm);
        return newForm;
    } else {
        // No responses, safe to update in place
        const updatedForm = { ...existingForm, ...updates };
        forms[existingIndex] = updatedForm;
        return updatedForm;
    }
  },

  updateFormStatus: async (id: string, status: 'open' | 'closed' | 'archived') => {
    await delay();
    const idx = forms.findIndex(f => f.id === id);
    if (idx > -1) {
      forms[idx].status = status;
      return forms[idx];
    }
    throw new Error("Form not found");
  },

  // --- RESPONSES ---
  submitResponse: async (response: Omit<FeedbackResponse, 'id' | 'createdAt'>) => {
    await delay(800);
    
    // Anonymity Enforcement (Server-side logic simulation)
    const cleanResponse: FeedbackResponse = {
      id: `resp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      formId: response.formId,
      answers: response.answers,
      isAnonymous: response.isAnonymous,
      // If anonymous, strip email, enforce submissionId
      submittedByEmail: response.isAnonymous ? undefined : currentUser?.email,
      submissionId: response.submissionId
    };

    responses.push(cleanResponse);
    
    // Trigger Admin/HOD notification
    if (Math.random() > 0.7) { 
       notifications.push({
           id: `n-adm-${Date.now()}`,
           title: 'New Submission',
           message: `New response received for form ${response.formId}`,
           type: 'success',
           isRead: false,
           createdAt: new Date().toISOString()
       });
    }

    return cleanResponse;
  },

  getResponses: async (formId: string): Promise<FeedbackResponse[]> => {
    await delay();
    return responses.filter(r => r.formId === formId);
  },

  // --- ANALYTICS ---
  getStats: async () => {
    await delay(500);

    // Generate mock trend data (14 days)
    const trends = [];
    const now = new Date();
    for(let i=13; i>=0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        trends.push({
            date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            responses: Math.floor(Math.random() * 15) + 2
        });
    }

    // Calculate Form Type Distribution
    const typeCounts: Record<string, number> = {};
    forms.forEach(f => {
        typeCounts[f.formType] = (typeCounts[f.formType] || 0) + 1;
    });
    const formsByType = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

    // Calculate Form Status Distribution
    const statusCounts: Record<string, number> = {};
    forms.forEach(f => {
        statusCounts[f.status] = (statusCounts[f.status] || 0) + 1;
    });
    const formsByStatus = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Calculate User Role Distribution
    const roleCounts: Record<string, number> = {};
    users.forEach(u => {
        roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
    });
    const usersByRole = Object.entries(roleCounts).map(([name, value]) => ({ name, value }));

    return {
      totalForms: forms.length,
      totalResponses: responses.length + 142, // Add mock offset for visual demo
      activeUsers: users.length,
      departmentCount: SEED_DEPARTMENTS.length,
      responseTrend: trends,
      formsByType: formsByType.length ? formsByType : [{name: 'course', value: 1}],
      formsByStatus: formsByStatus.length ? formsByStatus : [{name: 'open', value: 1}],
      usersByRole: usersByRole.length ? usersByRole : [{name: 'Student', value: 1}]
    };
  },

  // --- NOTIFICATIONS ---
  getNotifications: async () => {
    await delay(200);
    return notifications.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  
  markNotificationRead: async (id: string) => {
      const n = notifications.find(x => x.id === id);
      if(n) n.isRead = true;
  },

  // --- BACKUP ---
  getSystemBackup: async () => {
    await delay(500);
    return {
      timestamp: new Date().toISOString(),
      systemVersion: '1.0.0',
      stats: {
        userCount: users.length,
        formCount: forms.length,
        responseCount: responses.length
      },
      data: {
        users,
        forms,
        responses,
        roleConfig,
        notifications,
        departments: SEED_DEPARTMENTS,
        courses: SEED_COURSES
      }
    };
  },

  // --- UTILS ---
  getAllDepartments: async () => [...SEED_DEPARTMENTS],
  getAllCourses: async () => [...SEED_COURSES],
};
