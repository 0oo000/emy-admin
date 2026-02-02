import { DatabaseService } from '../database/database.service';
import { CreateLotteryDto, UpdateLotteryDto, ParticipateDto, DrawLotteryDto, LotteryFilterDto, ParticipantFilterDto, WinnerFilterDto, ClaimPrizeDto, LotteryStatisticsDto } from './dto/lottery.dto';
import { TelegramLotteryService } from './telegram-lottery.service';
import { LotteryDrawService } from './lottery-draw.service';
export declare class LotteryService {
    private readonly databaseService;
    private readonly telegramLotteryService;
    private readonly lotteryDrawService;
    private readonly logger;
    constructor(databaseService: DatabaseService, telegramLotteryService: TelegramLotteryService, lotteryDrawService: LotteryDrawService);
    create(createLotteryDto: CreateLotteryDto, createdBy: number): Promise<any>;
    findAll(filterDto: LotteryFilterDto): Promise<any>;
    findOne(id: number): Promise<any>;
    update(id: number, updateLotteryDto: UpdateLotteryDto): Promise<any>;
    participate(participateDto: ParticipateDto, userId: number, ipAddress?: string, userAgent?: string): Promise<any>;
    drawLottery(drawLotteryDto: DrawLotteryDto, drawnBy?: number): Promise<any>;
    getParticipants(filterDto: ParticipantFilterDto): Promise<any>;
    getWinners(filterDto: WinnerFilterDto): Promise<any>;
    claimPrize(claimPrizeDto: ClaimPrizeDto, userId: number): Promise<any>;
    getStatistics(filterDto: LotteryStatisticsDto): Promise<any>;
    private distributePrize;
    private updateStatus;
}
//# sourceMappingURL=lottery.service.d.ts.map