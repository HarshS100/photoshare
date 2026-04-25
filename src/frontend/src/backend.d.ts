import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Conversation {
    id: ConversationId;
    participantA: UserId;
    participantB: UserId;
    lastMessageText?: string;
    lastMessageAt?: Timestamp;
    createdAt: Timestamp;
}
export type Timestamp = bigint;
export type CommentId = bigint;
export interface Comment {
    id: CommentId;
    authorId: UserId;
    createdAt: Timestamp;
    text: string;
    postId: PostId;
}
export type PostId = bigint;
export type StoryId = bigint;
export interface Story {
    id: StoryId;
    expiresAt: Timestamp;
    authorId: UserId;
    createdAt: Timestamp;
    mediaUrl: ExternalBlob;
    textOverlay?: string;
    mediaType: Variant_video_image;
}
export type ConversationId = bigint;
export type UserId = Principal;
export interface StoryViewer {
    viewedAt: Timestamp;
    viewerId: UserId;
}
export type MessageId = bigint;
export interface UserSummary {
    id: UserId;
    postCount: bigint;
    username: string;
    followerCount: bigint;
    followingCount: bigint;
    profilePicture?: ExternalBlob;
}
export interface Post {
    id: PostId;
    likeCount: bigint;
    authorId: UserId;
    createdAt: Timestamp;
    mediaBlob: ExternalBlob;
    caption: string;
    commentCount: bigint;
    mediaType: MediaType;
}
export type NotificationId = bigint;
export interface Notification {
    id: NotificationId;
    notificationType: NotificationType;
    storyId?: StoryId;
    createdAt: Timestamp;
    read: boolean;
    actorId: UserId;
    actorUsername: string;
    recipientId: UserId;
    postId?: PostId;
}
export interface StoryInput {
    mediaUrl: ExternalBlob;
    textOverlay?: string;
    mediaType: Variant_video_image;
}
export interface PostInput {
    mediaBlob: ExternalBlob;
    caption: string;
    mediaType: MediaType;
}
export interface Message {
    id: MessageId;
    createdAt: Timestamp;
    text: string;
    conversationId: ConversationId;
    senderId: UserId;
}
export interface UserProfileInput {
    bio: string;
    username: string;
    profilePicture?: ExternalBlob;
}
export interface UserProfile {
    id: UserId;
    bio: string;
    username: string;
    createdAt: Timestamp;
    profilePicture?: ExternalBlob;
}
export enum NotificationType {
    storyView = "storyView",
    like = "like",
    follow = "follow"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_video_image {
    video = "video",
    image = "image"
}
export interface backendInterface {
    addComment(postId: PostId, text: string): Promise<Comment>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(input: PostInput): Promise<Post>;
    createStory(input: StoryInput): Promise<Story>;
    deleteComment(postId: PostId, commentId: CommentId): Promise<void>;
    deletePost(postId: PostId): Promise<void>;
    deleteStory(storyId: StoryId): Promise<void>;
    followUser(targetUserId: UserId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(postId: PostId, limit: bigint, beforeTimestamp: Timestamp | null): Promise<Array<Comment>>;
    getFeed(limit: bigint, beforeTimestamp: Timestamp | null): Promise<Array<Post>>;
    getFollowedStories(): Promise<Array<Story>>;
    getFollowers(userId: UserId): Promise<Array<UserId>>;
    getFollowing(userId: UserId): Promise<Array<UserId>>;
    getMessages(conversationId: ConversationId, limit: bigint, beforeTimestamp: Timestamp | null): Promise<Array<Message>>;
    getMyStories(): Promise<Array<Story>>;
    getNotifications(limit: bigint): Promise<Array<Notification>>;
    getPost(postId: PostId): Promise<Post | null>;
    getStoryViewers(storyId: StoryId): Promise<Array<StoryViewer>>;
    getTrendingPosts(): Promise<Array<Post>>;
    getUnreadNotificationCount(): Promise<bigint>;
    getUserPosts(userId: UserId, limit: bigint, beforeTimestamp: Timestamp | null): Promise<Array<Post>>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    getUserSummary(userId: UserId): Promise<UserSummary | null>;
    isCallerAdmin(): Promise<boolean>;
    isFollowing(targetUserId: UserId): Promise<boolean>;
    isPostLikedByMe(postId: PostId): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    listConversations(): Promise<Array<Conversation>>;
    markNotificationsRead(notificationIds: Array<NotificationId>): Promise<void>;
    saveCallerUserProfile(input: UserProfileInput): Promise<void>;
    searchUsers(searchTerm: string): Promise<Array<UserSummary>>;
    sendMessage(otherUserId: UserId, text: string): Promise<Message>;
    unfollowUser(targetUserId: UserId): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
    viewStory(storyId: StoryId): Promise<void>;
}
