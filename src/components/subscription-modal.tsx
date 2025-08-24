"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Crown } from "lucide-react"
import { useRouter } from 'next/navigation';
import { useState } from "react";
import { useAuth } from "@/context/auth-context";

interface SubscriptionModalProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export default function SubscriptionModal({ open, onOpenChange }: SubscriptionModalProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(open ?? false);
  const { user } = useAuth();

  const handleOpenChange = (newOpenState: boolean) => {
      setIsDialogOpen(newOpenState);
      onOpenChange?.(newOpenState);
  }

  const handleChoosePro = () => {
    if (!user) {
        // You might want to trigger a login modal here instead
        alert("Veuillez vous connecter pour vous abonner.");
        return;
    }
    router.push('/payment');
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>S'abonner</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-center text-3xl font-bold">Choisissez votre plan</DialogTitle>
          <DialogDescription className="text-center text-lg text-muted-foreground">
            Passez à la version Pro pour débloquer des analyses illimitées.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8">
            <Card>
                <CardHeader className="text-center pb-4">
                    <CardTitle className="text-2xl">Gratuit</CardTitle>
                    <p className="text-muted-foreground">Pour commencer</p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-4xl font-bold">0€<span className="text-lg font-normal text-muted-foreground">/mois</span></p>
                    <ul className="space-y-2">
                        <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>2 analyses par mois</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Identification des risques</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Conseils pratiques</span>
                        </li>
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full" onClick={() => handleOpenChange(false)}>Plan actuel</Button>
                </CardFooter>
            </Card>
            <Card className="border-primary border-2 relative">
                 <div className="absolute top-0 -translate-y-1/2 w-full flex justify-center">
                    <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                        <Crown className="h-4 w-4" />
                        Le plus populaire
                    </div>
                </div>
                <CardHeader className="text-center pb-4">
                    <CardTitle className="text-2xl">Pro</CardTitle>
                    <p className="text-muted-foreground">Pour les pros</p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-4xl font-bold">9.99€<span className="text-lg font-normal text-muted-foreground">/mois</span></p>
                    <ul className="space-y-2">
                         <li className="flex items-center gap-2 font-semibold">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Analyses illimitées</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Identification des risques</span>
                        </li>
                        <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Conseils pratiques</span>
                        </li>
                         <li className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-green-500" />
                            <span>Support prioritaire</span>
                        </li>
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleChoosePro}>Choisir le plan Pro</Button>
                </CardFooter>
            </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
