"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { createCheckoutSession } from "./actions";
import { useAuth } from "@/context/auth-context";

export default function PaymentPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();

     if (!user) {
        // This should ideally not happen if the page is protected
        router.push('/');
        return null;
    }


    const handleSubmit = async () => {
        setIsLoading(true);

        // The server action will either redirect or return an error.
        const result = await createCheckoutSession();

        if (result?.error) {
            toast({
                title: "Erreur de paiement",
                description: result.error,
                variant: "destructive",
            });
        }
        
        // If successful, the user is redirected to Stripe by the server action.
        // We only reach here if there was an error.
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <header className="py-4">
                <div className="container mx-auto px-4 sm:px-6">
                    <Button variant="ghost" onClick={() => router.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
                    </Button>
                </div>
            </header>
            <main className="flex-grow flex items-center justify-center">
                <Card className="w-full max-w-md shadow-lg">
                    <CardHeader>
                        <CardTitle>Passer à la version Pro</CardTitle>
                        <CardDescription>Finalisez votre paiement pour accéder aux analyses illimitées.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="p-4 rounded-md bg-muted/50 border text-sm text-muted-foreground">
                            Vous serez redirigé vers notre partenaire de paiement Stripe pour finaliser votre achat en toute sécurité.
                        </div>
                        <Button onClick={handleSubmit} className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Redirection...
                                </>
                            ) : (
                                "Payer 9.99€"
                            )}
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
