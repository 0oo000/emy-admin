"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var LotteryDrawService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotteryDrawService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
let LotteryDrawService = LotteryDrawService_1 = class LotteryDrawService {
    constructor() {
        this.logger = new common_1.Logger(LotteryDrawService_1.name);
    }
    async performDraw(participants, prizes, commitHash, revealSecret) {
        let finalCommitHash;
        let finalRevealSecret;
        if (!commitHash || !revealSecret) {
            finalRevealSecret = crypto.randomBytes(32).toString('hex');
            const timestamp = Date.now().toString();
            const participantHash = crypto.createHash('sha256')
                .update(JSON.stringify(participants.map(p => p.user_id).sort()))
                .digest('hex');
            const combinedSecret = finalRevealSecret + timestamp + participantHash;
            finalCommitHash = crypto.createHash('sha256').update(combinedSecret).digest('hex');
        }
        else {
            finalCommitHash = commitHash;
            finalRevealSecret = revealSecret;
            const verifyHash = crypto.createHash('sha256').update(finalRevealSecret).digest('hex');
            if (verifyHash !== finalCommitHash) {
                throw new Error('Commit-Reveal验证失败：哈希不匹配');
            }
        }
        const randomSeed = this.generateRandomSeed(finalRevealSecret, participants);
        const weightedPool = this.buildWeightedPool(participants);
        const winners = this.drawWinners(weightedPool, prizes, randomSeed);
        const drawData = {
            commit_hash: finalCommitHash,
            reveal_secret: finalRevealSecret,
            random_seed: randomSeed,
            algorithm: 'commit_reveal_weighted',
            participants_count: participants.length,
            total_entries: participants.reduce((sum, p) => sum + p.entries, 0),
            timestamp: new Date().toISOString(),
            verification_data: {
                participant_hash: crypto.createHash('sha256')
                    .update(JSON.stringify(participants.map(p => ({ user_id: p.user_id, entries: p.entries }))))
                    .digest('hex'),
                prize_hash: crypto.createHash('sha256')
                    .update(JSON.stringify(prizes.map(p => ({ id: p.id, probability: p.probability }))))
                    .digest('hex')
            }
        };
        this.logger.log(`抽奖完成: ${winners.length}个中奖者, 随机种子: ${randomSeed.substring(0, 16)}...`);
        return { winners, drawData };
    }
    generateRandomSeed(revealSecret, participants) {
        const participantData = JSON.stringify(participants.map(p => ({ user_id: p.user_id, entries: p.entries })));
        const blockTimestamp = Math.floor(Date.now() / 1000);
        const seedInput = revealSecret + participantData + blockTimestamp.toString();
        return crypto.createHash('sha256').update(seedInput).digest('hex');
    }
    buildWeightedPool(participants) {
        const pool = [];
        let ticketNumber = 0;
        for (const participant of participants) {
            for (let i = 0; i < participant.entries; i++) {
                pool.push({
                    user_id: participant.user_id,
                    ticket_number: ticketNumber++
                });
            }
        }
        return pool;
    }
    drawWinners(weightedPool, prizes, randomSeed) {
        const winners = [];
        const usedTickets = new Set();
        const sortedPrizes = [...prizes].sort((a, b) => a.probability - b.probability);
        for (const prize of sortedPrizes) {
            for (let i = 0; i < prize.remaining_quantity; i++) {
                const probabilityRandom = this.generatePseudoRandom(randomSeed + `_prize_${prize.id}_${i}`, 100);
                if (probabilityRandom < prize.probability) {
                    const availableTickets = weightedPool.filter(ticket => !usedTickets.has(ticket.ticket_number));
                    if (availableTickets.length > 0) {
                        const winnerIndex = this.generatePseudoRandom(randomSeed + `_winner_${prize.id}_${i}`, availableTickets.length);
                        const winningTicket = availableTickets[winnerIndex];
                        winners.push({
                            user_id: winningTicket.user_id,
                            prize_id: prize.id,
                            prize_name: prize.name,
                            winning_number: winningTicket.ticket_number,
                            draw_sequence: winners.length + 1
                        });
                        usedTickets.add(winningTicket.ticket_number);
                    }
                }
            }
        }
        return winners;
    }
    generatePseudoRandom(seed, max) {
        const hash = crypto.createHash('sha256').update(seed).digest('hex');
        const num = parseInt(hash.substring(0, 8), 16);
        return num % max;
    }
    async verifyDrawResult(participants, prizes, winners, drawData) {
        const errors = [];
        try {
            const verifyHash = crypto.createHash('sha256').update(drawData.reveal_secret).digest('hex');
            if (verifyHash !== drawData.commit_hash) {
                errors.push('Commit-Reveal哈希验证失败');
            }
            const prizesWithNames = prizes.map((p) => ({
                id: p.id,
                name: p.name || '',
                probability: p.probability,
                quantity: p.quantity || p.remaining_quantity,
                remaining_quantity: p.remaining_quantity
            }));
            const { winners: recomputedWinners } = await this.performDraw(participants, prizesWithNames, drawData.commit_hash, drawData.reveal_secret);
            if (winners.length !== recomputedWinners.length) {
                errors.push('中奖者数量不匹配');
            }
            for (let i = 0; i < winners.length; i++) {
                const original = winners[i];
                const recomputed = recomputedWinners[i];
                if (original.user_id !== recomputed.user_id ||
                    original.prize_id !== recomputed.prize_id ||
                    original.winning_number !== recomputed.winning_number) {
                    errors.push(`第${i + 1}个中奖者验证失败`);
                }
            }
            const prizeDistribution = this.analyzePrizeDistribution(winners, prizes);
            for (const analysis of prizeDistribution) {
                if (analysis.actualRate > analysis.expectedRate * 2) {
                    errors.push(`奖品${analysis.prizeId}中奖率异常偏高`);
                }
            }
        }
        catch (error) {
            errors.push(`验证过程出错: ${error.message}`);
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    analyzePrizeDistribution(winners, prizes) {
        const analysis = [];
        for (const prize of prizes) {
            const prizeWinners = winners.filter(w => w.prize_id === prize.id);
            const actualCount = prizeWinners.length;
            const expectedCount = prize.remaining_quantity * (prize.probability / 100);
            analysis.push({
                prizeId: prize.id,
                expectedCount,
                actualCount,
                expectedRate: prize.probability,
                actualRate: (actualCount / winners.length) * 100,
                deviation: Math.abs(actualCount - expectedCount)
            });
        }
        return analysis;
    }
    generateDrawProof(drawData) {
        const proof = {
            algorithm: 'commit_reveal_weighted',
            commit_hash: drawData.commit_hash,
            reveal_secret: drawData.reveal_secret,
            random_seed: drawData.random_seed,
            timestamp: drawData.timestamp,
            verification_data: drawData.verification_data
        };
        return Buffer.from(JSON.stringify(proof)).toString('base64');
    }
    verifyDrawProof(proofString, expectedCommitHash) {
        try {
            const proof = JSON.parse(Buffer.from(proofString, 'base64').toString());
            const verifyHash = crypto.createHash('sha256').update(proof.reveal_secret).digest('hex');
            return verifyHash === expectedCommitHash && proof.commit_hash === expectedCommitHash;
        }
        catch (error) {
            return false;
        }
    }
};
exports.LotteryDrawService = LotteryDrawService;
exports.LotteryDrawService = LotteryDrawService = LotteryDrawService_1 = __decorate([
    (0, common_1.Injectable)()
], LotteryDrawService);
//# sourceMappingURL=lottery-draw.service.js.map