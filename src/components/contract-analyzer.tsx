"use client";

import { useState, useEffect } from 'react';
import type { AnalysisRecord } from '@/types';
import { analyzeContract } from '@/app/actions';
import ContractForm from '@/components/contract-form';
import AnalysisResults from '@/components/analysis-results';
import { History, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/auth-context';
import SubscriptionModal from '@/components/subscription-modal';
import LoginModal from './login-modal';

const FREE_ANALYSIS_LIMIT = 2;

export default function ContractAnalyzer() {
    const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [history, setHistory] = useState<AnalysisRecord[]>([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const { toast } = useToast();
    const { user, isPro, analysisCount, loading, login, signup } = useAuth();
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);


    useEffect(() => {
        if (!user) return;
        try {
            const storedHistory = localStorage.getItem(`contract-analysis-history-${user.uid}`);
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            } else {
                setHistory([]);
            }
        } catch (error) {
            console.error("Failed to load history from localStorage", error);
            toast({
                title: "Erreur",
                description: "Impossible de charger l'historique.",
                variant: "destructive",
            });
        }
    }, [toast, user]);

    const saveHistory = (updatedHistory: AnalysisRecord[]) => {
        if (!user) return;
        try {
            localStorage.setItem(`contract-analysis-history-${user.uid}`, JSON.stringify(updatedHistory));
            setHistory(updatedHistory);
        } catch (error) {
            console.error("Failed to save history to localStorage", error);
             toast({
                title: "Erreur",
                description: "Impossible de sauvegarder l'historique.",
                variant: "destructive",
            });
        }
    }

    const handleAnalyze = async (text: string) => {
        if (!user) {
            setShowLoginModal(true);
            toast({
                title: "Veuillez vous connecter",
                description: "Vous devez être connecté pour analyser un contrat.",
            });
            return;
        }

        if (!isPro && analysisCount >= FREE_ANALYSIS_LIMIT) {
            setShowUpgradeModal(true);
            return;
        }

        if (!text.trim()) {
            toast({
                title: "Erreur",
                description: "Veuillez fournir le texte du contrat.",
                variant: "destructive",
            });
            return;
        }
        setIsLoading(true);
        setAnalysis(null);
        const result = await analyzeContract(text);
        setIsLoading(false);

        if (result.error) {
            toast({
                title: "Erreur d'analyse",
                description: result.error,
                variant: "destructive",
            });
             if (result.authError) {
                // Could be expired token, etc.
                setShowLoginModal(true);
            }
        } else if (result.data) {
            const newAnalysis: AnalysisRecord = {
                id: new Date().toISOString(),
                date: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                ...result.data,
            };
            setAnalysis(newAnalysis);
            const updatedHistory = [newAnalysis, ...history].slice(0, 20); // Keep last 20
            saveHistory(updatedHistory);
        }
    };

    const handleSelectHistory = (item: AnalysisRecord) => {
        setAnalysis(item);
        setIsSheetOpen(false);
    };

    const handleDeleteHistory = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        const updatedHistory = history.filter(item => item.id !== id);
        saveHistory(updatedHistory);
        if (analysis?.id === id) {
            setAnalysis(null);
        }
    };
    
    const handleClearHistory = () => {
        saveHistory([]);
        setAnalysis(null);
        setIsSheetOpen(false);
    }

    const analysesRestantes = FREE_ANALYSIS_LIMIT - analysisCount;

    return (
        <div className="max-w-4xl mx-auto">
             <div className="flex justify-between items-center mb-8">
                <div className="text-left">
                    <h2 className="text-4xl font-bold text-foreground">Analysez vos contrats</h2>
                    <p className="mt-2 text-lg text-muted-foreground">
                        Votre juriste IA qui surligne les clauses à risque avant que vous ne signiez.
                    </p>
                </div>
                {user && (
                    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline">
                                <History className="mr-2 h-4 w-4" />
                                Historique
                            </Button>
                        </SheetTrigger>
                        <SheetContent className="w-full sm:max-w-lg flex flex-col">
                            <SheetHeader>
                                <SheetTitle>Historique des analyses</SheetTitle>
                            </SheetHeader>
                            <div className="py-4 flex-1 flex flex-col min-h-0">
                                {history.length > 0 ? (
                                    <>
                                    <ScrollArea className="flex-1 pr-4 -mr-4">
                                        <div className="space-y-2">
                                            {history.map(item => (
                                                <div key={item.id} onClick={() => handleSelectHistory(item)} className="p-3 rounded-lg border cursor-pointer hover:bg-muted/50 flex justify-between items-start group">
                                                    <div>
                                                        <p className="font-semibold text-sm line-clamp-2">{item.summary}</p>
                                                        <p className="text-xs text-muted-foreground mt-1">{item.date}</p>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 shrink-0" onClick={(e) => handleDeleteHistory(e, item.id)}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                    {history.length > 0 && <Button variant="destructive" onClick={handleClearHistory} className="mt-4 w-full">Effacer l'historique</Button>}
                                    </>
                                ) : (
                                    <div className="flex-1 flex items-center justify-center h-full">
                                        <p className="text-muted-foreground">Aucun historique d'analyse.</p>
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                )}
            </div>
            
            {user && !isPro && !loading && (
                 <div className="mb-6 p-4 bg-muted/80 border border-dashed rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">
                        Analyses gratuites restantes : <span className="font-bold text-primary">{analysesRestantes < 0 ? 0 : analysesRestantes}</span>. 
                        Passez à la version Pro pour des analyses illimitées.
                    </p>
                 </div>
            )}
            
            <div className="relative">
                <ContractForm onAnalyze={handleAnalyze} isLoading={isLoading} />
            </div>

            {analysis && !isLoading && (
                <div className="mt-12">
                    <AnalysisResults analysis={analysis} />
                </div>
            )}
            
            {showUpgradeModal && <SubscriptionModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />}
            <LoginModal open={showLoginModal} onOpenChange={setShowLoginModal} />
        </div>
    );
}
