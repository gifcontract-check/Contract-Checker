import { adminAuth } from '@/lib/firebase-admin';
import { getUserData } from '@/services/user-service';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const idToken = headers().get('Authorization')?.split('Bearer ')[1];

        if (!idToken) {
            return new Response('No token provided', { status: 401 });
        }

        const decodedToken = await adminAuth.verifyIdToken(idToken);
        const { uid } = decodedToken;

        const userData = await getUserData(uid);

        return NextResponse.json(userData);
    } catch (error) {
        console.error('Failed to get user data:', error);
        return new Response('Internal Server Error', { status: 500 });
    }
}
