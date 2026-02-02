import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
export declare class TelegramLotteryService {
    private readonly httpService;
    private readonly configService;
    private readonly databaseService;
    private readonly logger;
    private readonly botToken;
    private readonly baseUrl;
    constructor(httpService: HttpService, configService: ConfigService, databaseService: DatabaseService);
    notifyLotteryStart(lotteryId: number): Promise<void>;
    notifyLotteryResults(lotteryId: number, winners: any[]): Promise<void>;
    handleLotteryParticipation(callbackQuery: any): Promise<void>;
    private processLotteryJoin;
    private sendLotteryInfo;
    private sendLotteryRules;
    private notifyWinner;
    private formatLotteryStartMessage;
    private formatLotteryResultsMessage;
    private formatLotteryInfoMessage;
    private createLotteryKeyboard;
    private getWinnerDetails;
    private sendMessage;
    private answerCallbackQuery;
    private getParticipationMethodText;
    private getStatusText;
}
//# sourceMappingURL=telegram-lottery.service.d.ts.map