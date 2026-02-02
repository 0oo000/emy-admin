"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.connectDatabase = connectDatabase;
exports.closeDatabase = closeDatabase;
const knex_1 = __importDefault(require("knex"));
const logger_1 = require("../utils/logger");
const config = {
    client: 'mysql2',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'emby_management',
        charset: 'utf8mb4',
        timezone: '+08:00',
    },
    pool: {
        min: 2,
        max: 10,
        acquireTimeoutMillis: 30000,
        createTimeoutMillis: 30000,
        destroyTimeoutMillis: 5000,
        idleTimeoutMillis: 30000,
        reapIntervalMillis: 1000,
        createRetryIntervalMillis: 100,
    },
    migrations: {
        directory: './src/database/migrations',
        tableName: 'knex_migrations',
    },
    seeds: {
        directory: './src/database/seeds',
    },
    debug: process.env.NODE_ENV === 'development',
};
exports.db = (0, knex_1.default)(config);
async function connectDatabase() {
    try {
        await exports.db.raw('SELECT 1');
        logger_1.logger.info('Database connection established successfully');
        if (process.env.NODE_ENV === 'production') {
            await exports.db.migrate.latest();
            logger_1.logger.info('Database migrations completed');
        }
    }
    catch (error) {
        logger_1.logger.error('Database connection failed:', error);
        throw error;
    }
}
async function closeDatabase() {
    try {
        await exports.db.destroy();
        logger_1.logger.info('Database connection closed');
    }
    catch (error) {
        logger_1.logger.error('Error closing database connection:', error);
        throw error;
    }
}
exports.default = exports.db;
//# sourceMappingURL=database.js.map