'use server'

import { getDb } from "@/lib/firebase-admin";
import { FieldValue } from 'firebase-admin/firestore';

export class UserNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserNotFoundError';
  }
}

const usersCollection = getDb().collection('users');

/**
 * Creates a new user document in Firestore.
 * @param uid - The user's unique ID from Firebase Auth.
 * @param email - The user's email address.
 */
export async function createUser(uid: string, email: string | null): Promise<void> {
    const userRef = usersCollection.doc(uid);
    await userRef.set({
        uid,
        email,
        isPro: false,
        analysisCount: 0,
        createdAt: FieldValue.serverTimestamp(),
    });
}

/**
 * Checks if a user has the "Pro" status.
 * @param uid - The user's unique ID.
 * @returns A boolean indicating the user's "Pro" status.
 */
export async function isProUser(uid: string): Promise<boolean> {
    const userRef = usersCollection.doc(uid);
    const doc = await userRef.get();
    if (!doc.exists) {
        throw new UserNotFoundError(`User with ID ${uid} not found.`);
    }
    return doc.data()?.isPro || false;
}

/**
 * Gets the current analysis count for a user.
 * @param uid - The user's unique ID.
 * @returns The number of analyses the user has performed.
 */
export async function getAnalysisCount(uid: string): Promise<number> {
    const userRef = usersCollection.doc(uid);
    const doc = await userRef.get();
    if (!doc.exists) {
       throw new UserNotFoundError(`User with ID ${uid} not found.`);
    }
    return doc.data()?.analysisCount || 0;
}

/**
 * Increments the analysis count for a user.
 * @param uid - The user's unique ID.
 */
export async function incrementAnalysisCount(uid: string): Promise<void> {
    const userRef = usersCollection.doc(uid);
    const doc = await userRef.get();
    if (!doc.exists) {
        // If the user doc doesn't exist, create it.
        await createUser(uid, null); // We might not have the email here.
        await userRef.update({ analysisCount: 1 });
    } else {
        await userRef.update({ analysisCount: FieldValue.increment(1) });
    }
}


/**
 * Sets the "Pro" status for a user.
 * @param uid - The user's unique ID.
 * @param isPro - The new "Pro" status.
 */
export async function setUserProStatus(uid: string, isPro: boolean): Promise<void> {
    const userRef = usersCollection.doc(uid);
    await userRef.update({ isPro });
}

/**
 * Fetches user data including analysis count and pro status.
 * @param uid - The user's unique ID.
 * @returns An object with user data.
 */
export async function getUserData(uid: string): Promise<{ isPro: boolean, analysisCount: number }> {
     const userRef = usersCollection.doc(uid);
    const doc = await userRef.get();
    if (!doc.exists) {
        // If the user logs in for the first time via a social provider, they might not have a doc yet.
        return { isPro: false, analysisCount: 0 };
    }
    const data = doc.data();
    return {
        isPro: data?.isPro || false,
        analysisCount: data?.analysisCount || 0,
    }
}
