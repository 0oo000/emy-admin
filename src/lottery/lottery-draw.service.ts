import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class LotteryDrawService {
  private readonly logger = new Logger(LotteryDrawService.name);

  /**
   * 使用Commit-Reveal方案进行可验证的随机抽奖
   */
  async performDraw(
    participants: Array<{ user_id: number; entries: number }>,
    prizes: Array<{ id: number; name: string; probability: number; quantity: number; remaining_quantity: number }>,
    commitHash?: string,
    revealSecret?: string
  ): Promise<{ winners: any[]; drawData: any }> {
    
    // 第一阶段：Commit - 生成承诺哈希
    let finalCommitHash: string;
    let finalRevealSecret: string;
    
    if (!commitHash || !revealSecret) {
      // 生成随机种子
      finalRevealSecret = crypto.randomBytes(32).toString('hex');
      // 添加时间戳和参与者信息增加随机性
      const timestamp = Date.now().toString();
      const participantHash = crypto.createHash('sha256')
        .update(JSON.stringify(participants.map(p => p.user_id).sort()))
        .digest('hex');
      
      const combinedSecret = finalRevealSecret + timestamp + participantHash;
      finalCommitHash = crypto.createHash('sha256').update(combinedSecret).digest('hex');
    } else {
      finalCommitHash = commitHash;
      finalRevealSecret = revealSecret;
      
      // 验证Reveal阶段
      const verifyHash = crypto.createHash('sha256').update(finalRevealSecret).digest('hex');
      if (verifyHash !== finalCommitHash) {
        throw new Error('Commit-Reveal验证失败：哈希不匹配');
      }
    }

    // 第二阶段：Reveal - 使用秘密生成随机数
    const randomSeed = this.generateRandomSeed(finalRevealSecret, participants);
    
    // 构建加权抽奖池
    const weightedPool = this.buildWeightedPool(participants);
    
    // 执行抽奖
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

  /**
   * 生成可验证的随机种子
   */
  private generateRandomSeed(revealSecret: string, participants: any[]): string {
    // 使用reveal secret + 参与者数据 + 当前区块时间戳生成种子
    const participantData = JSON.stringify(participants.map(p => ({ user_id: p.user_id, entries: p.entries })));
    const blockTimestamp = Math.floor(Date.now() / 1000); // 模拟区块时间戳
    
    const seedInput = revealSecret + participantData + blockTimestamp.toString();
    return crypto.createHash('sha256').update(seedInput).digest('hex');
  }

  /**
   * 构建加权抽奖池
   */
  private buildWeightedPool(participants: Array<{ user_id: number; entries: number }>): Array<{ user_id: number; ticket_number: number }> {
    const pool: Array<{ user_id: number; ticket_number: number }> = [];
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

  /**
   * 执行抽奖算法
   */
  private drawWinners(
    weightedPool: Array<{ user_id: number; ticket_number: number }>,
    prizes: Array<{ id: number; name: string; probability: number; quantity: number; remaining_quantity: number }>,
    randomSeed: string
  ): any[] {
    const winners: any[] = [];
    const usedTickets = new Set<number>();
    
    // 按概率排序奖品（大奖优先）
    const sortedPrizes = [...prizes].sort((a, b) => a.probability - b.probability);
    
    for (const prize of sortedPrizes) {
      for (let i = 0; i < prize.remaining_quantity; i++) {
        // 检查是否应该产生中奖者（基于概率）
        const probabilityRandom = this.generatePseudoRandom(randomSeed + `_prize_${prize.id}_${i}`, 100);
        
        if (probabilityRandom < prize.probability) {
          // 从池中随机选择一个未使用的票号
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

  /**
   * 生成伪随机数（可重现）
   */
  private generatePseudoRandom(seed: string, max: number): number {
    const hash = crypto.createHash('sha256').update(seed).digest('hex');
    const num = parseInt(hash.substring(0, 8), 16);
    return num % max;
  }

  /**
   * 验证抽奖结果
   */
  async verifyDrawResult(
    participants: Array<{ user_id: number; entries: number }>,
    prizes: Array<{ id: number; probability: number; remaining_quantity: number }>,
    winners: any[],
    drawData: any
  ): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];

    try {
      // 1. 验证Commit-Reveal
      const verifyHash = crypto.createHash('sha256').update(drawData.reveal_secret).digest('hex');
      if (verifyHash !== drawData.commit_hash) {
        errors.push('Commit-Reveal哈希验证失败');
      }

      // 2. 重新执行抽奖算法
      const prizesWithNames = prizes.map((p: any) => ({
        id: p.id,
        name: p.name || '',
        probability: p.probability,
        quantity: p.quantity || p.remaining_quantity,
        remaining_quantity: p.remaining_quantity
      }));
      const { winners: recomputedWinners } = await this.performDraw(
        participants,
        prizesWithNames,
        drawData.commit_hash,
        drawData.reveal_secret
      );

      // 3. 比较结果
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

      // 4. 验证概率分布
      const prizeDistribution = this.analyzePrizeDistribution(winners, prizes);
      for (const analysis of prizeDistribution) {
        if (analysis.actualRate > analysis.expectedRate * 2) {
          errors.push(`奖品${analysis.prizeId}中奖率异常偏高`);
        }
      }

    } catch (error) {
      errors.push(`验证过程出错: ${error.message}`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * 分析奖品分布
   */
  private analyzePrizeDistribution(winners: any[], prizes: any[]): any[] {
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

  /**
   * 生成抽奖证明
   */
  generateDrawProof(drawData: any): string {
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

  /**
   * 验证抽奖证明
   */
  verifyDrawProof(proofString: string, expectedCommitHash: string): boolean {
    try {
      const proof = JSON.parse(Buffer.from(proofString, 'base64').toString());
      
      // 验证哈希
      const verifyHash = crypto.createHash('sha256').update(proof.reveal_secret).digest('hex');
      return verifyHash === expectedCommitHash && proof.commit_hash === expectedCommitHash;
      
    } catch (error) {
      return false;
    }
  }
}
