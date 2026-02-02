"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../config/logger");
const EMBY_SERVER_URL = process.env.EMBY_SERVER_1_URL || 'http://localhost:8096';
const EMBY_ADMIN_USER = process.env.EMBY_SERVER_1_ADMIN_USER || 'admin';
const EMBY_ADMIN_PASSWORD = process.env.EMBY_SERVER_1_ADMIN_PASSWORD || 'admin';
class EmbyService {
    constructor() {
        this.client = axios_1.default.create({
            baseURL: EMBY_SERVER_URL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
        this.client.interceptors.request.use((config) => {
            logger_1.logger.debug(`Emby API Request: ${config.method?.toUpperCase()} ${config.url}`, {
                service: 'emby-service'
            });
            return config;
        }, (error) => {
            logger_1.logger.error('Emby API Request Error:', error, { service: 'emby-service' });
            return Promise.reject(error);
        });
        this.client.interceptors.response.use((response) => {
            logger_1.logger.debug(`Emby API Response: ${response.status} ${response.config.url}`, {
                service: 'emby-service'
            });
            return response;
        }, (error) => {
            logger_1.logger.error(`Emby API Error: ${error.response?.status} ${error.config?.url}`, {
                error: error.response?.data,
                service: 'emby-service'
            });
            return Promise.reject(error);
        });
    }
    async testConnection() {
        try {
            const response = await this.client.get('/System/Info');
            logger_1.logger.info('Emby server connection successful', {
                version: response.data.Version,
                service: 'emby-service'
            });
            return true;
        }
        catch (error) {
            logger_1.logger.error('Emby server connection failed:', error, { service: 'emby-service' });
            return false;
        }
    }
    async getUsers() {
        try {
            const response = await this.client.get('/Users');
            return response.data;
        }
        catch (error) {
            logger_1.logger.error('Failed to get Emby users:', error, { service: 'emby-service' });
            throw new Error('Failed to get Emby users');
        }
    }
    async getUserById(userId) {
        try {
            const response = await this.client.get(`/Users/${userId}`);
            return response.data;
        }
        catch (error) {
            logger_1.logger.error(`Failed to get Emby user ${userId}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to get Emby user ${userId}`);
        }
    }
    async createUser(userData) {
        try {
            const response = await this.client.post('/Users/New', userData);
            logger_1.logger.info(`Created Emby user: ${userData.Name}`, { service: 'emby-service' });
            return response.data;
        }
        catch (error) {
            logger_1.logger.error(`Failed to create Emby user ${userData.Name}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to create Emby user ${userData.Name}`);
        }
    }
    async updateUser(userData) {
        try {
            await this.client.post(`/Users/${userData.Id}`, userData);
            logger_1.logger.info(`Updated Emby user: ${userData.Id}`, { service: 'emby-service' });
        }
        catch (error) {
            logger_1.logger.error(`Failed to update Emby user ${userData.Id}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to update Emby user ${userData.Id}`);
        }
    }
    async deleteUser(userId) {
        try {
            await this.client.delete(`/Users/${userId}`);
            logger_1.logger.info(`Deleted Emby user: ${userId}`, { service: 'emby-service' });
        }
        catch (error) {
            logger_1.logger.error(`Failed to delete Emby user ${userId}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to delete Emby user ${userId}`);
        }
    }
    async setUserPassword(userId, password) {
        try {
            await this.client.post(`/Users/${userId}/Password`, {
                CurrentPw: '',
                NewPw: password
            });
            logger_1.logger.info(`Set password for Emby user: ${userId}`, { service: 'emby-service' });
        }
        catch (error) {
            logger_1.logger.error(`Failed to set password for Emby user ${userId}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to set password for Emby user ${userId}`);
        }
    }
    async setUserEnabled(userId, enabled) {
        try {
            const user = await this.getUserById(userId);
            await this.updateUser({
                Id: userId,
                Policy: {
                    ...user.Policy,
                    IsDisabled: !enabled
                }
            });
            logger_1.logger.info(`${enabled ? 'Enabled' : 'Disabled'} Emby user: ${userId}`, { service: 'emby-service' });
        }
        catch (error) {
            logger_1.logger.error(`Failed to ${enabled ? 'enable' : 'disable'} Emby user ${userId}:`, error, { service: 'emby-service' });
            throw new Error(`Failed to ${enabled ? 'enable' : 'disable'} Emby user ${userId}`);
        }
    }
}
exports.default = new EmbyService();
//# sourceMappingURL=embyService.js.map