// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For more information on how to get this object, see the link below:
// https://firebase.google.com/docs/web/setup#get-config-object
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

function initializeFirebase() {
    if (
        !firebaseConfig.apiKey ||
        !firebaseConfig.authDomain ||
        !firebaseConfig.projectId
    ) {
        console.error("Firebase configuration is missing or invalid. Please check your .env file.");
        // We throw an error to stop execution if the config is missing.
        throw new Error("Firebase configuration is missing or invalid. Please check your .env file.");
    }
    
    // Initialize Firebase
    if (getApps().length) {
        return getApp();
    }
    return initializeApp(firebaseConfig);
}

const app = initializeFirebase();
const auth = getAuth(app);


export { app, auth };
