"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/auth-context";
import { CheckCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function SuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { forceRefresh } = useAuth();

  useEffect(() => {
    // We don't need to verify the session_id here on the client.
    // That's handled by the Stripe webhook which is more secure.
    // We just need to let our app know that the user's status might have changed.
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      // Forcing a refresh of the user data from the server
      // to get the new 'pro' status.
      forceRefresh();
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
     <div className="flex items-center justify-center min-h-screen bg-background">
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <div className="mx-auto bg-green-100 rounded-full h-16 w-16 flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
                <CardTitle className="mt-4 text-2xl">Paiement réussi !</CardTitle>
                <CardDescription>Bienvenue dans le plan Pro. Vous avez maintenant accès à des analyses illimitées.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={() => router.push('/')}>Commencer l'analyse</Button>
            </CardContent>
        </Card>
    </div>
  )
}
