"use client";

import { useState } from 'react';
import type { AnalysisRecord } from '@/types';
import { analyzeContract } from '@/app/actions';
import ContractForm from '@/components/contract-form';
import AnalysisResults from '@/components/analysis-results';
import { useToast } from "@/hooks/use-toast";


export default function ContractAnalyzer() {
    const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleAnalyze = async (text: string) => {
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
        } else if (result.data) {
            const newAnalysis: AnalysisRecord = {
                id: new Date().toISOString(),
                date: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                ...result.data,
            };
            setAnalysis(newAnalysis);
        }
    };


    return (
        <div className="max-w-4xl mx-auto">
             <div className="flex justify-between items-center mb-8">
                <div className="text-left">
                    <h2 className="text-4xl font-bold text-foreground">Analysez vos contrats</h2>
                    <p className="mt-2 text-lg text-muted-foreground">
                        Votre juriste IA qui surligne les clauses à risque avant que vous ne signiez.
                    </p>
                </div>
            </div>
            
            <div className="relative">
                <ContractForm onAnalyze={handleAnalyze} isLoading={isLoading} />
            </div>

            {analysis && !isLoading && (
                <div className="mt-12">
                    <AnalysisResults analysis={analysis} />
                </div>
            )}
        </div>
    );
}
