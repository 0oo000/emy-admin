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
declare class EmbyService {
    private client;
    constructor();
    testConnection(): Promise<boolean>;
    getUsers(): Promise<EmbyUser[]>;
    getUserById(userId: string): Promise<EmbyUser>;
    createUser(userData: CreateEmbyUserRequest): Promise<EmbyUser>;
    updateUser(userData: UpdateEmbyUserRequest): Promise<void>;
    deleteUser(userId: string): Promise<void>;
    setUserPassword(userId: string, password: string): Promise<void>;
    setUserEnabled(userId: string, enabled: boolean): Promise<void>;
}
declare const _default: EmbyService;
export default _default;
//# sourceMappingURL=embyService.d.ts.map