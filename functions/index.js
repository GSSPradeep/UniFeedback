/**
 * REAL BACKEND IMPLEMENTATION
 * Deploy this to Firebase Functions to replace services/mockBackend.ts
 */

const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");

admin.initializeApp();
const db = admin.firestore();
const app = express();

// Allow Cross-Origin requests
app.use(cors({ origin: true }));

// --- MIDDLEWARE ---

// Mock Role Verification (In production, decode Firebase ID Token)
const verifyRole = (allowedRoles) => async (req, res, next) => {
  try {
    const idToken = req.headers.authorization?.split('Bearer ')[1];
    if (!idToken) return res.status(401).send('Unauthorized');
    
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const userDoc = await db.collection('users').doc(decodedToken.uid).get();
    const userData = userDoc.data();

    if (allowedRoles.includes(userData.role)) {
      req.user = { ...decodedToken, ...userData };
      next();
    } else {
      res.status(403).send('Insufficient Permissions');
    }
  } catch (error) {
    res.status(401).send('Invalid Token');
  }
};

// --- ROUTES ---

// Get All Forms
app.get('/forms', async (req, res) => {
  const status = req.query.status;
  let query = db.collection('forms');
  if (status) query = query.where('status', '==', status);
  
  const snapshot = await query.get();
  const forms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  res.json(forms);
});

// Create Form (Admin/Faculty only)
app.post('/forms', verifyRole(['Admin', 'Faculty', 'HOD', 'Principal']), async (req, res) => {
  const newForm = {
    ...req.body,
    createdAt: new Date().toISOString(),
    version: 1,
    groupId: req.body.groupId || db.collection('forms').doc().id
  };
  const ref = await db.collection('forms').add(newForm);
  res.json({ id: ref.id, ...newForm });
});

// Submit Feedback
app.post('/forms/:id/submit', verifyRole(['Student']), async (req, res) => {
  const { answers, isAnonymous, submissionId } = req.body;
  const formId = req.params.id;

  // Server-side Anonymity Enforcement
  const responseData = {
    formId,
    answers,
    isAnonymous,
    submissionId: isAnonymous ? submissionId : null, // Keep UUID for tracking
    submittedByEmail: isAnonymous ? null : req.user.email, // Strip PII if anonymous
    submittedByUid: isAnonymous ? null : req.user.uid,
    createdAt: new Date().toISOString(),
    metadata: isAnonymous ? {} : { ip: req.ip }
  };

  await db.collection('responses').add(responseData);
  
  // Trigger Notification (Simulated logic)
  // await db.collection('notifications').add({ ... })

  res.json({ success: true, message: 'Feedback submitted' });
});

// Get Analytics (Admin only)
app.get('/stats', verifyRole(['Admin', 'Principal']), async (req, res) => {
  const formsSnap = await db.collection('forms').count().get();
  const respSnap = await db.collection('responses').count().get();
  const usersSnap = await db.collection('users').count().get();

  res.json({
    totalForms: formsSnap.data().count,
    totalResponses: respSnap.data().count,
    activeUsers: usersSnap.data().count
  });
});

// Export the API
exports.api = onRequest(app);
