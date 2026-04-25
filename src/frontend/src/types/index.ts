import type { Principal } from "@icp-sdk/core/principal";
import type { ExternalBlob, Variant_video_image } from "../backend";

type MediaType = Variant_video_image;

export type UserId = Principal;
export type PostId = bigint;
export type CommentId = bigint;
export type ConversationId = bigint;
export type MessageId = bigint;
export type Timestamp = bigint;

export interface UserProfile {
  id: UserId;
  bio: string;
  username: string;
  createdAt: Timestamp;
  profilePicture?: ExternalBlob;
}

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

export interface Comment {
  id: CommentId;
  authorId: UserId;
  createdAt: Timestamp;
  text: string;
  postId: PostId;
}

export interface Message {
  id: MessageId;
  createdAt: Timestamp;
  text: string;
  conversationId: ConversationId;
  senderId: UserId;
}

export interface Conversation {
  id: ConversationId;
  participantA: UserId;
  participantB: UserId;
  lastMessageText?: string;
  lastMessageAt?: Timestamp;
  createdAt: Timestamp;
}

export interface PostInput {
  mediaBlob: ExternalBlob;
  caption: string;
  mediaType: MediaType;
}

export interface UserProfileInput {
  bio: string;
  username: string;
  profilePicture?: ExternalBlob;
}

export { ExternalBlob, Variant_video_image as MediaType } from "../backend";
