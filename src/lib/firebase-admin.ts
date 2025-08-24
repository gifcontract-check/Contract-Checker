import * as admin from 'firebase-admin';

// This is a singleton to ensure we only initialize the app once.
let app: admin.app.App;
let auth: admin.auth.Auth;
let db: admin.firestore.Firestore;

function initializeFirebaseAdmin() {
    if (admin.apps.length > 0) {
        app = admin.apps[0]!;
    } else {
        const serviceAccountString = process.env.FIREBASE_ADMIN_SDK_CONFIG;

        if (!serviceAccountString) {
            console.error('FIREBASE_ADMIN_SDK_CONFIG environment variable is not set.');
            throw new Error('Firebase Admin SDK configuration is missing. The app cannot start.');
        }

        try {
            const serviceAccount = JSON.parse(serviceAccountString);
            app = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
        } catch (e) {
            console.error("Failed to parse FIREBASE_ADMIN_SDK_CONFIG. Make sure it's a valid JSON string.", e);
            throw new Error("Could not initialize Firebase Admin SDK. Check your environment variables.");
        }
    }
    
    auth = admin.auth(app);
    db = admin.firestore(app);
}

// Initialize on first import
if (!admin.apps.length) {
    initializeFirebaseAdmin();
}


export function getAdminApp() {
    if (!app) initializeFirebaseAdmin();
    return app;
}
export function getAuth() {
    if (!auth) initializeFirebaseAdmin();
    return auth;
}
export function getDb() {
    if (!db) initializeFirebaseAdmin();
    return db;
}
