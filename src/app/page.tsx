
'use client';

import ContractAnalyzer from '@/components/contract-analyzer';
import { FileText, Shield, Crown, User, LogOut } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import SubscriptionModal from '@/components/subscription-modal';
import LoginModal from '@/components/login-modal';
import SignupModal from '@/components/signup-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function Home() {
  const { user, isPro, loading, logout } = useAuth();

  const getInitials = (email?: string) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="py-4 border-b bg-card">
        <div className="container mx-auto px-4 sm:px-6 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Shield className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-foreground">
                ContractCheck
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>Analyse de contrats par IA</span>
              </div>
              
              {!loading && (
                <>
                  {user ? (
                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                           <Avatar>
                              <AvatarImage src={user.photoURL || undefined} alt="User avatar" />
                              <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                            </Avatar>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                          <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">Mon compte</p>
                            <p className="text-xs leading-none text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={logout}>
                          <LogOut className="mr-2 h-4 w-4" />
                          <span>Se déconnecter</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <div className="flex items-center gap-2">
                        <LoginModal />
                        <SignupModal />
                    </div>
                  )}

                  {isPro ? (
                      <div className="flex items-center gap-2 text-sm font-semibold text-yellow-500 bg-yellow-500/10 px-3 py-1.5 rounded-full">
                        <Crown className="h-4 w-4" />
                        <span>Pro</span>
                      </div>
                  ) : (
                     user && <SubscriptionModal />
                  )}
                </>
              )}
            </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <ContractAnalyzer />
      </main>
      <footer className="py-6">
        <div className="container mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          <p>Powered by ContractCheckAi</p>
          <p className="mt-1">2025 Contract Check. Tous droits réservés</p>
        </div>
      </footer>
    </div>
  );
}
