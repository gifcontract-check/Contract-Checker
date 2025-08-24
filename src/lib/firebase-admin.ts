import * as admin from 'firebase-admin';

let app: admin.app.App;

if (!admin.apps.length) {
    const serviceAccountString = process.env.FIREBASE_ADMIN_SDK_CONFIG;
    if (!serviceAccountString) {
        throw new Error('FIREBASE_ADMIN_SDK_CONFIG environment variable is not set.');
    }
    try {
        const serviceAccount = JSON.parse(serviceAccountString);
        app = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } catch (e) {
        console.error("Failed to parse FIREBASE_ADMIN_SDK_CONFIG.", e);
        throw new Error("Could not initialize Firebase Admin SDK.");
    }
} else {
    app = admin.app();
}

const db = admin.firestore(app);
const auth = admin.auth(app);

export function getAdminApp() {
    return app;
}
export function getAuth() {
    return auth;
}
export function getDb() {
    return db;
}
