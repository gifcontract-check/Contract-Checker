"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { createCheckoutSession } from "./actions";

export default function PaymentPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const email = formData.get('email') as string;

        if (!email) {
            toast({
                title: "Erreur",
                description: "Veuillez entrer une adresse e-mail valide.",
                variant: "destructive",
            });
            setIsLoading(false);
            return;
        }
        
        // The server action will either redirect or return an error.
        const result = await createCheckoutSession(email);

        // If there's an error, it will be in the result object.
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
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                             <div className="space-y-2">
                                <Label htmlFor="email">Adresse e-mail</Label>
                                <Input id="email" name="email" type="email" placeholder="email@exemple.com" required />
                            </div>
                            <div className="p-4 rounded-md bg-muted/50 border text-sm text-muted-foreground">
                                Vous serez redirigé vers notre partenaire de paiement Stripe pour finaliser votre achat en toute sécurité.
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Redirection...
                                    </>
                                ) : (
                                    "Payer 9.99€"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
