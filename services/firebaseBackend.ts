
import { 
  collection, doc, getDoc, getDocs, addDoc, updateDoc, 
  query, where, orderBy, limit, setDoc, Timestamp, writeBatch 
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, signOut, onAuthStateChanged, 
  updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential 
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { db, auth, functions } from './firebaseConfig';
import { User, FeedbackForm, FeedbackResponse, RoleConfig, UserRole, Notification } from '../types';
import { INITIAL_ROLE_CONFIG } from '../constants';

// --- TYPES ---
// Helper to convert Firestore data to our App types
const convertDoc = <T>(doc: any): T => ({ id: doc.id, ...doc.data() });

export const firebaseBackend = {
  
  // --- AUTH ---
  login: async (email: string, password?: string): Promise<User> => {
    if (!password) throw new Error("Password is required for real authentication.");
    
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCred.user;

    // Fetch custom user profile (role, department) from Firestore 'users' collection
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      // Fallback if user exists in Auth but not in DB (shouldn't happen in strict setup)
      throw new Error("User profile not found in database.");
    }

    const userData = userDoc.data();
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: userData.name || firebaseUser.displayName || 'User',
      role: userData.role || UserRole.Student,
      departmentId: userData.departmentId
    };
  },

  logout: async () => {
    await signOut(auth);
  },

  getCurrentUser: async (): Promise<User | null> => {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        unsubscribe();
        if (firebaseUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              resolve({
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: userData.name || '',
                role: userData.role || UserRole.Student,
                departmentId: userData.departmentId
              });
              return;
            }
          } catch (e) {
            console.error("Error fetching user profile", e);
          }
        }
        resolve(null);
      });
    });
  },

  // --- USER PROFILE ---
  updateUserProfile: async (uid: string, data: { name: string }) => {
    if (!auth.currentUser || auth.currentUser.uid !== uid) throw new Error("Unauthorized");
    
    // Update Auth Profile
    await updateProfile(auth.currentUser, { displayName: data.name });
    
    // Update Firestore Profile
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { name: data.name });

    // Return updated object structure
    const snap = await getDoc(userRef);
    return convertDoc<User>(snap);
  },

  changePassword: async (uid: string, oldPass: string, newPass: string) => {
    if (!auth.currentUser || auth.currentUser.uid !== uid) throw new Error("Unauthorized");
    
    // Re-authenticate first (Security Requirement)
    const cred = EmailAuthProvider.credential(auth.currentUser.email!, oldPass);
    await reauthenticateWithCredential(auth.currentUser, cred);
    
    await updatePassword(auth.currentUser, newPass);
    return true;
  },

  // --- ROLES ---
  getRoleConfig: async (): Promise<RoleConfig> => {
    try {
      const docRef = doc(db, 'config', 'roles');
      const snap = await getDoc(docRef);
      if (snap.exists()) return snap.data() as RoleConfig;
      return INITIAL_ROLE_CONFIG;
    } catch (e) {
      console.warn("Could not fetch roles from DB, using default");
      return INITIAL_ROLE_CONFIG;
    }
  },

  updateRoleConfig: async (newConfig: RoleConfig) => {
    const docRef = doc(db, 'config', 'roles');
    await setDoc(docRef, newConfig);
    return newConfig;
  },

  checkPermission: (role: UserRole, permission: string): boolean => {
    // NOTE: In a real app, this should ideally check a cached config or context
    // For this synchronous helper, we fallback to the static initial config
    // or rely on the component passing the latest config.
    // Here we default to INITIAL_ROLE_CONFIG for safety if context isn't available.
    const allowed = INITIAL_ROLE_CONFIG.roles[role] || [];
    return allowed.includes(permission);
  },

  // --- USERS MANAGEMENT ---
  getAllUsers: async () => {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map(d => convertDoc<User>(d));
  },

  createUser: async (userData: Omit<User, 'uid'>) => {
    // Creating a user in Firebase Auth requires Admin SDK or Cloud Function
    // We will call a Cloud Function here
    const createUserFn = httpsCallable(functions, 'createUser');
    const result: any = await createUserFn(userData);
    return result.data as User;
  },

  createUsersBatch: async (usersData: Omit<User, 'uid'>[]) => {
    // Call Cloud Function for batch processing
    const batchCreateFn = httpsCallable(functions, 'batchCreateUsers');
    const result: any = await batchCreateFn({ users: usersData });
    return result.data as { success: number, failed: number, errors: string[] };
  },

  updateUserRole: async (uid: string, newRole: UserRole) => {
    // Call Cloud Function to set custom claims and update DB
    const setRoleFn = httpsCallable(functions, 'setUserRole');
    await setRoleFn({ uid, role: newRole });
    
    // Optimistic update locally for UI
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { role: newRole });
    
    const snap = await getDoc(userRef);
    return convertDoc<User>(snap);
  },

  // --- FORMS & VERSIONING ---
  getForms: async (filters?: { status?: string, courseId?: string, groupId?: string }): Promise<FeedbackForm[]> => {
    let q = query(collection(db, 'forms'));
    
    if (filters?.status) q = query(q, where('status', '==', filters.status));
    if (filters?.courseId) q = query(q, where('assignedCourseId', '==', filters.courseId));
    if (filters?.groupId) q = query(q, where('groupId', '==', filters.groupId));

    // Order by openDate desc
    q = query(q, orderBy('openDate', 'desc'));

    const snap = await getDocs(q);
    return snap.docs.map(d => convertDoc<FeedbackForm>(d));
  },

  createForm: async (form: Omit<FeedbackForm, 'id' | 'version' | 'groupId'>) => {
    // 1. Create a ref to generate ID
    const newFormRef = doc(collection(db, 'forms'));
    const id = newFormRef.id;
    
    const newForm = {
      ...form,
      id,
      groupId: id,
      version: 1
    };
    
    await setDoc(newFormRef, newForm);
    return newForm;
  },

  updateForm: async (id: string, updates: Partial<FeedbackForm>) => {
    // 1. Check for existing responses to decide on versioning
    const responsesQ = query(collection(db, 'responses'), where('formId', '==', id), limit(1));
    const respSnap = await getDocs(responsesQ);
    
    const formRef = doc(db, 'forms', id);
    const formSnap = await getDoc(formRef);
    if (!formSnap.exists()) throw new Error("Form not found");
    const existingForm = formSnap.data() as FeedbackForm;

    if (!respSnap.empty) {
      // HAS RESPONSES -> VERSIONING REQUIRED
      
      // Archive old
      await updateDoc(formRef, { status: 'archived' });
      
      // Create new version
      const newVersion = existingForm.version + 1;
      const newDocRef = doc(collection(db, 'forms'));
      const newForm = {
        ...existingForm,
        ...updates,
        id: newDocRef.id,
        groupId: existingForm.groupId, // Keep same group
        version: newVersion,
        status: 'open',
        openDate: new Date().toISOString()
      };
      
      await setDoc(newDocRef, newForm);
      return newForm;
    } else {
      // NO RESPONSES -> IN-PLACE UPDATE
      await updateDoc(formRef, updates);
      return { ...existingForm, ...updates };
    }
  },

  updateFormStatus: async (id: string, status: 'open' | 'closed' | 'archived') => {
    const ref = doc(db, 'forms', id);
    await updateDoc(ref, { status });
    return { id, status }; // Return partial for UI
  },

  // --- RESPONSES ---
  submitResponse: async (response: Omit<FeedbackResponse, 'id' | 'createdAt'>) => {
    // Server-side anonymity is handled by Security Rules or Cloud Functions triggers usually.
    // For direct client write, we must ensure we don't send PII if anonymous.
    
    const cleanResponse: any = {
      formId: response.formId,
      answers: response.answers,
      isAnonymous: response.isAnonymous,
      submissionId: response.submissionId,
      createdAt: new Date().toISOString()
    };

    if (!response.isAnonymous && auth.currentUser) {
      cleanResponse.submittedByEmail = auth.currentUser.email;
      cleanResponse.submittedByUid = auth.currentUser.uid;
    }

    const res = await addDoc(collection(db, 'responses'), cleanResponse);
    return { id: res.id, ...cleanResponse };
  },

  getResponses: async (formId: string): Promise<FeedbackResponse[]> => {
    const q = query(collection(db, 'responses'), where('formId', '==', formId));
    const snap = await getDocs(q);
    return snap.docs.map(d => convertDoc<FeedbackResponse>(d));
  },

  // --- ANALYTICS ---
  getStats: async () => {
    // In a real app, this should call a Cloud Function (getStats)
    // Aggregating client-side is expensive.
    try {
        const statsFn = httpsCallable(functions, 'getStats');
        const res: any = await statsFn();
        return res.data;
    } catch (e) {
        console.warn("Cloud function getStats failed, returning fallback mock data", e);
        // Fallback to basic counts (expensive!)
        const formsSnap = await getDocs(collection(db, 'forms'));
        const usersSnap = await getDocs(collection(db, 'users'));
        return {
            totalForms: formsSnap.size,
            totalResponses: 0, // Don't fetch all responses
            activeUsers: usersSnap.size,
            departmentCount: 2,
            responseTrend: [],
            formsByType: [],
            formsByStatus: [],
            usersByRole: []
        };
    }
  },

  // --- NOTIFICATIONS ---
  getNotifications: async () => {
    // Fetch global notifications or user-specific ones
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map(d => convertDoc<Notification>(d));
  },

  markNotificationRead: async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  },

  // --- BACKUP ---
  getSystemBackup: async () => {
    // Heavy operation - usually restricted to Admin via Cloud Function
    // For MVP, we fetch collections
    const users = (await getDocs(collection(db, 'users'))).docs.map(d => d.data());
    const forms = (await getDocs(collection(db, 'forms'))).docs.map(d => d.data());
    const responses = (await getDocs(collection(db, 'responses'))).docs.map(d => d.data());
    
    return {
      timestamp: new Date().toISOString(),
      systemVersion: '1.0.0-firebase',
      data: { users, forms, responses }
    };
  },

  // --- UTILS ---
  getAllDepartments: async () => {
    const snap = await getDocs(collection(db, 'departments'));
    return snap.docs.map(d => convertDoc(d)) as any[];
  },
  
  getAllCourses: async () => {
    const snap = await getDocs(collection(db, 'courses'));
    return snap.docs.map(d => convertDoc(d)) as any[];
  }
};
