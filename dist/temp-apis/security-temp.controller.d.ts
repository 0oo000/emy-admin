export declare class SecurityTempController {
    getLoginLogs(page?: number, limit?: number): {
        logs: any[];
        total: number;
        page: number;
        limit: number;
    };
    getAuditLogs(page?: number, limit?: number): {
        logs: any[];
        total: number;
        page: number;
        limit: number;
    };
    getPasswordPolicy(): {
        min_length: number;
        require_uppercase: boolean;
        require_lowercase: boolean;
        require_numbers: boolean;
        require_special_chars: boolean;
        expiry_days: number;
        history_count: number;
    };
    getLoginSecurity(): {
        max_attempts: number;
        lockout_duration: number;
        require_2fa: boolean;
        session_timeout: number;
        allow_concurrent_sessions: boolean;
    };
    updatePasswordPolicy(data: any): {
        success: boolean;
        message: string;
    };
    updateLoginSecurity(data: any): {
        success: boolean;
        message: string;
    };
    getSecurityEvents(page?: number, limit?: number): {
        events: any[];
        total: number;
        page: number;
        limit: number;
    };
    getRoles(): {
        data: {
            id: number;
            name: string;
            description: string;
            permissions: any[];
        }[];
        total: number;
    };
    getPermissions(): {
        data: any[];
        total: number;
    };
}
//# sourceMappingURL=security-temp.controller.d.ts.map