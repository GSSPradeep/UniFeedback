
# UniFeedback - University Feedback Management System

A comprehensive, secure, role-based feedback system built with React 18, TypeScript, and simulated Firebase Backend.

## 🚀 Features

1.  **Role-Based Access Control (RBAC):** Strict enforcement via `RoleGuard` and `roles.json`.
2.  **Anonymous Submissions:** Server-side PII stripping and client-side tracking via `submissionId` in LocalStorage.
3.  **Dynamic Form Builder:** Admin UI to create multi-type question forms.
4.  **Dashboard Analytics:** Visualization of feedback trends using Recharts.
5.  **Mock Services:** Fully functional "backend" simulation for zero-setup demos.
6.  **Real Backend Ready:** Includes `firebaseBackend.ts` to connect to live Firebase.

## 🛠️ Tech Stack

*   **Frontend:** React 18, TypeScript, Tailwind CSS
*   **Routing:** React Router DOM (HashRouter for static host compatibility)
*   **Charts:** Recharts
*   **Icons:** Lucide React
*   **Backend:** Hybrid (Mock Service provided, Real Firebase Service included)

## 📦 Installation & Run

1.  **Install Dependencies:**
    ```bash
    npm install react react-dom react-router-dom lucide-react recharts firebase
    npm install -D tailwindcss postcss autoprefixer typescript @types/react @types/react-dom @vitejs/plugin-react vite
    ```

2.  **Run Locally (Mock Mode):**
    ```bash
    npm run dev
    ```

## 🌍 Going Live: Switching to Real Backend

The project includes a complete Firebase Adapter (`services/firebaseBackend.ts`). To switch from Mock Mode to Live Mode:

1.  **Create a Firebase Project:**
    *   Go to [console.firebase.google.com](https://console.firebase.google.com)
    *   Create a project and enable **Authentication** (Email/Password), **Firestore Database**, and **Functions**.

2.  **Configure:**
    *   Open `services/firebaseConfig.ts`.
    *   Paste your specific Firebase Config keys (found in Project Settings).

3.  **Swap Service:**
    *   In `App.tsx`, `Login.tsx`, and `components/Layout.tsx`, update the import:
    *   *Change:* `import { mockBackend } from '../services/mockBackend';`
    *   *To:* `import { firebaseBackend as mockBackend } from '../services/firebaseBackend';`

4.  **Deploy Functions:**
    *   Deploy the provided `functions/index.js` to Firebase Functions to handle creating users and aggregating stats securey.

## 🔐 Security & Anonymity Logic

*   **Roles.json:** Controls feature flags per role.
*   **Anonymity:** Logic located in `services/mockBackend.ts` and `services/firebaseBackend.ts` -> `submitResponse`.
    *   If `isAnonymous` is true, `submittedByEmail` is removed before DB write.

## ⚡ Base44 Features Replicated

1.  **Editable Runtime Configuration:** The `RoleConfigEditor` allows admins to modify permissions live.
2.  **Seed Data Injection:** `constants.ts` provides instant demo data.
3.  **Client-Side Anonymity Tracking:** Uses LocalStorage to track "My Submissions" without server linkage.
4.  **CSV/Backup Ready:** Full JSON dump capability in Admin Dashboard.
