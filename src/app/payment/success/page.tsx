"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSubscription } from "@/context/subscription-context";
import { CheckCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function SuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setIsPro } = useSubscription();

  useEffect(() => {
    // In a real app, you would verify the session_id with your backend
    // to confirm the payment was successful before setting the Pro status.
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      console.log("Payment successful with session ID:", sessionId);
      setIsPro(true);
    } else {
      // If there's no session ID, maybe redirect or show an error
      console.warn("No session ID found in success URL.");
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
