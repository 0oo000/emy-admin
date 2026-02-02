export declare class LotteryDrawService {
    private readonly logger;
    performDraw(participants: Array<{
        user_id: number;
        entries: number;
    }>, prizes: Array<{
        id: number;
        name: string;
        probability: number;
        quantity: number;
        remaining_quantity: number;
    }>, commitHash?: string, revealSecret?: string): Promise<{
        winners: any[];
        drawData: any;
    }>;
    private generateRandomSeed;
    private buildWeightedPool;
    private drawWinners;
    private generatePseudoRandom;
    verifyDrawResult(participants: Array<{
        user_id: number;
        entries: number;
    }>, prizes: Array<{
        id: number;
        probability: number;
        remaining_quantity: number;
    }>, winners: any[], drawData: any): Promise<{
        isValid: boolean;
        errors: string[];
    }>;
    private analyzePrizeDistribution;
    generateDrawProof(drawData: any): string;
    verifyDrawProof(proofString: string, expectedCommitHash: string): boolean;
}
//# sourceMappingURL=lottery-draw.service.d.ts.map