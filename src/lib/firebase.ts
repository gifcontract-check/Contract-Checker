import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp;
let auth: Auth;

// This function ensures that we initialize the app only once
// and that it's available for use across the client-side of the application.
// This is a "lazy" initialization, which is a robust pattern in Next.js.
function getFirebaseApp() {
    if (!getApps().length) {
        // Ensure all required config values are present
        if (
            !firebaseConfig.apiKey ||
            !firebaseConfig.authDomain ||
            !firebaseConfig.projectId
        ) {
            throw new Error("Firebase configuration is missing or incomplete in environment variables.");
        }
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    return app;
}

// Get the initialized app
const initializedApp = getFirebaseApp();
// Get the auth instance
auth = getAuth(initializedApp);

export { initializedApp as app, auth };
