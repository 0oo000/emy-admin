import { LotteryService } from './lottery.service';
import { TelegramLotteryService } from './telegram-lottery.service';
import { LotteryDrawService } from './lottery-draw.service';
import { CreateLotteryDto, UpdateLotteryDto, ParticipateDto, DrawLotteryDto, LotteryFilterDto, ParticipantFilterDto, WinnerFilterDto, ClaimPrizeDto, LotteryStatisticsDto } from './dto/lottery.dto';
export declare class LotteryController {
    private readonly lotteryService;
    private readonly telegramLotteryService;
    private readonly lotteryDrawService;
    constructor(lotteryService: LotteryService, telegramLotteryService: TelegramLotteryService, lotteryDrawService: LotteryDrawService);
    create(createLotteryDto: CreateLotteryDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findAll(filterDto: LotteryFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getStatistics(filterDto: LotteryStatisticsDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    update(id: number, updateLotteryDto: UpdateLotteryDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    participate(id: number, participateDto: ParticipateDto, req: any, ip: string, userAgent: string): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    drawLottery(id: number, drawLotteryDto: DrawLotteryDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getParticipants(id: number, filterDto: ParticipantFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getWinners(id: number, filterDto: WinnerFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    verifyDraw(id: number): Promise<{
        success: boolean;
        data: {
            verified: boolean;
        };
        message: string;
    }>;
}
export declare class LotteryWinnersController {
    private readonly lotteryService;
    constructor(lotteryService: LotteryService);
    getMyWinnings(filterDto: WinnerFilterDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    claimPrize(id: number, claimPrizeDto: ClaimPrizeDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
}
export declare class AdminLotteryController {
    private readonly lotteryService;
    private readonly lotteryDrawService;
    constructor(lotteryService: LotteryService, lotteryDrawService: LotteryDrawService);
    findAll(filterDto: LotteryFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getDashboard(): Promise<{
        success: boolean;
        data: {
            statistics: any;
            recent_lotteries: any;
        };
        message: string;
    }>;
    activateLottery(id: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    pauseLottery(id: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    cancelLottery(id: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getAllWinners(filterDto: WinnerFilterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    generateDrawProof(id: number): Promise<{
        success: boolean;
        message: string;
        data?: undefined;
    } | {
        success: boolean;
        data: {
            proof: string;
        };
        message: string;
    }>;
    verifyDrawProof(body: {
        proof: string;
        commit_hash: string;
    }): Promise<{
        success: boolean;
        data: {
            is_valid: boolean;
        };
        message: string;
    }>;
}
export declare class TelegramLotteryController {
    private readonly telegramLotteryService;
    constructor(telegramLotteryService: TelegramLotteryService);
    handleWebhook(update: any): Promise<{
        ok: boolean;
    }>;
}
//# sourceMappingURL=lottery.controller.d.ts.map