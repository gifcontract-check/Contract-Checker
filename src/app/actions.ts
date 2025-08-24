'use server';

import { summarizeContract } from '@/ai/flows/contract-summary';
import { identifyRiskClauses, type IdentifyRiskClausesOutput } from '@/ai/flows/risk-clause-identification';
import { getContractRiskScore } from '@/ai/flows/risk-scoring';
import { practicalTips } from '@/ai/flows/practical-tips';
import type { AnalysisData } from '@/types';
import { getAuth } from '@/lib/firebase-admin';
import { getAnalysisCount, incrementAnalysisCount, isProUser } from '@/services/user-service';
import { headers } from 'next/headers';
import { UserNotFoundError } from '@/types';

type ActionResponse = {
  data?: AnalysisData;
  error?: string;
  authError?: boolean;
};

const FREE_ANALYSIS_LIMIT = 2;

function formatRiskyClausesForPrompt(clauses: IdentifyRiskClausesOutput): string {
    if (!clauses || clauses.length === 0) {
        return "No risky clauses identified.";
    }
    return clauses.map(c => `Clause: ${c.clause}\nExplanation: ${c.explanation}`).join('\n\n');
}

async function checkAnalysisLimit(idToken: string | null): Promise<{ allowed: boolean; isPro: boolean, error?: string, authError?: boolean }> {
    if (!idToken) {
        // Fallback for anonymous users: IP-based limit (simplified)
        // In a real-world scenario, you'd want a more robust solution like a rate limiter with a database (Redis, etc.).
        // This is a placeholder to demonstrate the concept.
        console.warn("No user token. IP-based limiting is not fully implemented in this example.");
        return { allowed: true, isPro: false }; // For now, allow anonymous users
    }

    try {
        const decodedToken = await getAuth().verifyIdToken(idToken);
        const userId = decodedToken.uid;
        
        const isPro = await isProUser(userId);
        if (isPro) {
            return { allowed: true, isPro: true };
        }

        const count = await getAnalysisCount(userId);
        if (count >= FREE_ANALYSIS_LIMIT) {
            return { allowed: false, isPro: false, error: 'Limite d\'analyse gratuite atteinte. Passez à la version Pro pour continuer.' };
        }
        return { allowed: true, isPro: false };

    } catch (error) {
         if (error instanceof UserNotFoundError) {
            // This might happen if the user document hasn't been created yet.
            // We can allow the first analysis and the user document will be created.
            return { allowed: true, isPro: false };
        }
        console.error("Auth or DB error:", error);
        return { allowed: false, isPro: false, error: "Impossible de vérifier votre statut d'utilisateur.", authError: true };
    }
}


export async function analyzeContract(contractText: string): Promise<ActionResponse> {
    if (!contractText || !contractText.trim()) {
        return { error: 'Le texte du contrat ne peut pas être vide.' };
    }
    
    const idToken = headers().get('Authorization')?.split('Bearer ')[1] || null;

    const limitCheck = await checkAnalysisLimit(idToken);
    if (!limitCheck.allowed) {
        return { error: limitCheck.error, authError: limitCheck.authError };
    }

    try {
        const [summaryResult, riskyClauses] = await Promise.all([
            summarizeContract({ contractText }),
            identifyRiskClauses({ contractText }),
        ]);
        
        const summary = summaryResult.summary;
        const riskyClausesString = formatRiskyClausesForPrompt(riskyClauses);

        const riskScoreResult = await getContractRiskScore({
            contractSummary: summary,
            riskyClauses: riskyClausesString,
        });
        const riskScore = riskScoreResult.riskScore;

        const practicalTipsResult = await practicalTips({
            contractSummary: summary,
            riskyClauses: riskyClausesString,
            riskScore: riskScore,
        });
        const tips = practicalTipsResult.practicalTips;
        
        // Increment count only after successful analysis
        if (idToken && !limitCheck.isPro) {
             const decodedToken = await getAuth().verifyIdToken(idToken);
             await incrementAnalysisCount(decodedToken.uid);
        }

        return {
            data: {
                summary,
                riskyClauses,
                riskScore,
                practicalTips: tips,
            }
        };

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return { error: `Une erreur est survenue lors de l'analyse IA. ${errorMessage}` };
    }
}
