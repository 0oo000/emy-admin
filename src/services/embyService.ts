import axios, { AxiosInstance } from 'axios';
import { logger } from '@/config/logger';
import { EmbyAccount, EmbyAccountStatus } from '@/types';
import db from '@/config/database';

// Emby API configuration
const EMBY_SERVER_URL = process.env.EMBY_SERVER_1_URL || 'http://localhost:8096';
const EMBY_ADMIN_USER = process.env.EMBY_SERVER_1_ADMIN_USER || 'admin';
const EMBY_ADMIN_PASSWORD = process.env.EMBY_SERVER_1_ADMIN_PASSWORD || 'admin';

export interface EmbyUser {
  Id: string;
  Name: string;
  ServerId: string;
  HasPassword: boolean;
  HasConfiguredPassword: boolean;
  HasConfiguredEasyPassword: boolean;
  EnableAutoLogin: boolean;
  LastLoginDate: string;
  LastActivityDate: string;
  Configuration: {
    PlayDefaultAudioTrack: boolean;
    SubtitleLanguagePreference: string;
    DisplayMissingEpisodes: boolean;
    GroupedFolders: string[];
    SubtitleMode: string;
    DisplayCollectionsView: boolean;
    EnableLocalPassword: boolean;
    OrderedViews: string[];
    LatestItemsExcludes: string[];
    MyMediaExcludes: string[];
    HidePlayedInLatest: boolean;
    RememberAudioSelections: boolean;
    RememberSubtitleSelections: boolean;
    EnableNextEpisodeAutoPlay: boolean;
  };
  Policy: {
    IsAdministrator: boolean;
    IsHidden: boolean;
    IsDisabled: boolean;
    MaxParentalRating: number;
    BlockedTags: string[];
    EnableUserPreferenceAccess: boolean;
    AccessSchedules: any[];
    BlockUnratedItems: string[];
    EnableRemoteControlOfOtherUsers: boolean;
    EnableSharedDeviceControl: boolean;
    EnableRemoteAccess: boolean;
    EnableLiveTvManagement: boolean;
    EnableLiveTvAccess: boolean;
    EnableMediaPlayback: boolean;
    EnableAudioPlaybackTranscoding: boolean;
    EnableVideoPlaybackTranscoding: boolean;
    EnablePlaybackRemuxing: boolean;
    ForceRemoteSourceTranscoding: boolean;
    EnableContentDeletion: boolean;
    EnableContentDeletionFromFolders: string[];
    EnableContentDownloading: boolean;
    EnableSyncTranscoding: boolean;
    EnableMediaConversion: boolean;
    EnabledDevices: string[];
    EnableAllDevices: boolean;
    EnabledChannels: string[];
    EnableAllChannels: boolean;
    EnabledFolders: string[];
    EnableAllFolders: boolean;
    InvalidLoginAttemptCount: number;
    LoginAttemptsBeforeLockout: number;
    MaxActiveSessions: number;
    EnablePublicSharing: boolean;
    BlockedMediaFolders: string[];
    BlockedChannels: string[];
    RemoteClientBitrateLimit: number;
    AuthenticationProviderId: string;
    PasswordResetProviderId: string;
    SyncPlayAccess: string;
  };
}

export interface CreateEmbyUserRequest {
  Name: string;
  Password?: string;
}

export interface UpdateEmbyUserRequest {
  Id: string;
  Name?: string;
  Password?: string;
  Policy?: Partial<EmbyUser['Policy']>;
}

class EmbyService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: EMBY_SERVER_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`Emby API Request: ${config.method?.toUpperCase()} ${config.url}`, {
          service: 'emby-service'
        });
        return config;
      },
      (error) => {
        logger.error('Emby API Request Error:', error, { service: 'emby-service' });
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`Emby API Response: ${response.status} ${response.config.url}`, {
          service: 'emby-service'
        });
        return response;
      },
      (error) => {
        logger.error(`Emby API Error: ${error.response?.status} ${error.config?.url}`, {
          error: error.response?.data,
          service: 'emby-service'
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Test Emby server connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.get('/System/Info');
      logger.info('Emby server connection successful', {
        version: response.data.Version,
        service: 'emby-service'
      });
      return true;
    } catch (error) {
      logger.error('Emby server connection failed:', error, { service: 'emby-service' });
      return false;
    }
  }

  /**
   * Get all Emby users
   */
  async getUsers(): Promise<EmbyUser[]> {
    try {
      const response = await this.client.get('/Users');
      return response.data;
    } catch (error) {
      logger.error('Failed to get Emby users:', error, { service: 'emby-service' });
      throw new Error('Failed to get Emby users');
    }
  }

  /**
   * Get Emby user by ID
   */
  async getUserById(userId: string): Promise<EmbyUser> {
    try {
      const response = await this.client.get(`/Users/${userId}`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to get Emby user ${userId}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to get Emby user ${userId}`);
    }
  }

  /**
   * Create new Emby user
   */
  async createUser(userData: CreateEmbyUserRequest): Promise<EmbyUser> {
    try {
      const response = await this.client.post('/Users/New', userData);
      logger.info(`Created Emby user: ${userData.Name}`, { service: 'emby-service' });
      return response.data;
    } catch (error) {
      logger.error(`Failed to create Emby user ${userData.Name}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to create Emby user ${userData.Name}`);
    }
  }

  /**
   * Update Emby user
   */
  async updateUser(userData: UpdateEmbyUserRequest): Promise<void> {
    try {
      await this.client.post(`/Users/${userData.Id}`, userData);
      logger.info(`Updated Emby user: ${userData.Id}`, { service: 'emby-service' });
    } catch (error) {
      logger.error(`Failed to update Emby user ${userData.Id}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to update Emby user ${userData.Id}`);
    }
  }

  /**
   * Delete Emby user
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      await this.client.delete(`/Users/${userId}`);
      logger.info(`Deleted Emby user: ${userId}`, { service: 'emby-service' });
    } catch (error) {
      logger.error(`Failed to delete Emby user ${userId}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to delete Emby user ${userId}`);
    }
  }

  /**
   * Set user password
   */
  async setUserPassword(userId: string, password: string): Promise<void> {
    try {
      await this.client.post(`/Users/${userId}/Password`, {
        CurrentPw: '',
        NewPw: password
      });
      logger.info(`Set password for Emby user: ${userId}`, { service: 'emby-service' });
    } catch (error) {
      logger.error(`Failed to set password for Emby user ${userId}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to set password for Emby user ${userId}`);
    }
  }

  /**
   * Enable/Disable user
   */
  async setUserEnabled(userId: string, enabled: boolean): Promise<void> {
    try {
      const user = await this.getUserById(userId);
      await this.updateUser({
        Id: userId,
        Policy: {
          ...user.Policy,
          IsDisabled: !enabled
        }
      });
      logger.info(`${enabled ? 'Enabled' : 'Disabled'} Emby user: ${userId}`, { service: 'emby-service' });
    } catch (error) {
      logger.error(`Failed to ${enabled ? 'enable' : 'disable'} Emby user ${userId}:`, error, { service: 'emby-service' });
      throw new Error(`Failed to ${enabled ? 'enable' : 'disable'} Emby user ${userId}`);
    }
  }
}

export default new EmbyService();
