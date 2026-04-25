import type { backendInterface, Comment, Post, Story, UserProfile, UserSummary, Message, Conversation, UserRole, Notification } from "../backend";
import { Variant_video_image } from "../backend";
import { Principal } from "@icp-sdk/core/principal";
import { ExternalBlob } from "../backend";

const mockPrincipalA = Principal.fromText("2vxsx-fae");
const mockPrincipalB = Principal.fromText("aaaaa-aa");

const makeBlob = (url: string): ExternalBlob => ExternalBlob.fromURL(url);

const mockPosts: Post[] = [
  {
    id: BigInt(1),
    likeCount: BigInt(142),
    authorId: mockPrincipalA,
    createdAt: BigInt(Date.now() - 3600000) * BigInt(1000000),
    mediaBlob: makeBlob("https://picsum.photos/seed/post1/600/600"),
    caption: "Golden hour vibes 🌅 Every sunset is a gift.",
    commentCount: BigInt(18),
    mediaType: Variant_video_image.image,
  },
  {
    id: BigInt(2),
    likeCount: BigInt(89),
    authorId: mockPrincipalB,
    createdAt: BigInt(Date.now() - 7200000) * BigInt(1000000),
    mediaBlob: makeBlob("https://picsum.photos/seed/post2/600/600"),
    caption: "Weekend adventures in the mountains 🏔️ #travel #nature",
    commentCount: BigInt(7),
    mediaType: Variant_video_image.image,
  },
  {
    id: BigInt(3),
    likeCount: BigInt(256),
    authorId: mockPrincipalA,
    createdAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
    mediaBlob: makeBlob("https://picsum.photos/seed/post3/600/600"),
    caption: "Coffee and creativity ☕ Starting the day right.",
    commentCount: BigInt(31),
    mediaType: Variant_video_image.image,
  },
];

const mockUserA: UserProfile = {
  id: mockPrincipalA,
  bio: "Photographer & traveler 📸 Capturing moments that matter.",
  username: "alex_captures",
  createdAt: BigInt(Date.now() - 86400000 * 30) * BigInt(1000000),
  profilePicture: makeBlob("https://i.pravatar.cc/150?img=3"),
};

const mockUserB: UserProfile = {
  id: mockPrincipalB,
  bio: "Adventure seeker 🌍 Always on the move.",
  username: "jamie_adventures",
  createdAt: BigInt(Date.now() - 86400000 * 60) * BigInt(1000000),
  profilePicture: makeBlob("https://i.pravatar.cc/150?img=5"),
};

const mockUserSummaryA: UserSummary = {
  id: mockPrincipalA,
  postCount: BigInt(42),
  username: "alex_captures",
  followerCount: BigInt(1240),
  followingCount: BigInt(380),
  profilePicture: makeBlob("https://i.pravatar.cc/150?img=3"),
};

const mockUserSummaryB: UserSummary = {
  id: mockPrincipalB,
  postCount: BigInt(18),
  username: "jamie_adventures",
  followerCount: BigInt(890),
  followingCount: BigInt(210),
  profilePicture: makeBlob("https://i.pravatar.cc/150?img=5"),
};

const mockComments: Comment[] = [
  {
    id: BigInt(1),
    authorId: mockPrincipalB,
    createdAt: BigInt(Date.now() - 1800000) * BigInt(1000000),
    text: "Absolutely stunning! 😍",
    postId: BigInt(1),
  },
  {
    id: BigInt(2),
    authorId: mockPrincipalA,
    createdAt: BigInt(Date.now() - 900000) * BigInt(1000000),
    text: "This place looks magical ✨",
    postId: BigInt(1),
  },
];

const mockMessages: Message[] = [
  {
    id: BigInt(1),
    createdAt: BigInt(Date.now() - 3600000) * BigInt(1000000),
    text: "Hey! Love your latest post 🔥",
    conversationId: BigInt(1),
    senderId: mockPrincipalB,
  },
  {
    id: BigInt(2),
    createdAt: BigInt(Date.now() - 1800000) * BigInt(1000000),
    text: "Thanks! Glad you liked it 😊",
    conversationId: BigInt(1),
    senderId: mockPrincipalA,
  },
];

const mockConversations: Conversation[] = [
  {
    id: BigInt(1),
    participantA: mockPrincipalA,
    participantB: mockPrincipalB,
    lastMessageText: "Thanks! Glad you liked it 😊",
    lastMessageAt: BigInt(Date.now() - 1800000) * BigInt(1000000),
    createdAt: BigInt(Date.now() - 86400000) * BigInt(1000000),
  },
];

const mockStories: Story[] = [
  {
    id: BigInt(1),
    authorId: mockPrincipalB,
    mediaUrl: makeBlob("https://picsum.photos/seed/story1/400/700"),
    mediaType: Variant_video_image.image,
    textOverlay: "Having the best day! 🌟",
    createdAt: BigInt(Date.now() - 3600000) * BigInt(1000000),
    expiresAt: BigInt(Date.now() + 82800000) * BigInt(1000000),
  },
  {
    id: BigInt(2),
    authorId: mockPrincipalA,
    mediaUrl: makeBlob("https://picsum.photos/seed/story2/400/700"),
    mediaType: Variant_video_image.image,
    createdAt: BigInt(Date.now() - 7200000) * BigInt(1000000),
    expiresAt: BigInt(Date.now() + 79200000) * BigInt(1000000),
  },
];

export const mockBackend: backendInterface = {
  _immutableObjectStorageBlobsAreLive: async () => [],
  _immutableObjectStorageBlobsToDelete: async () => [],
  _immutableObjectStorageConfirmBlobDeletion: async () => undefined,
  _immutableObjectStorageCreateCertificate: async () => ({ __kind__: "Err" } as never),
  _immutableObjectStorageRefillCashier: async () => ({ __kind__: "Err" } as never),
  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,
  _initializeAccessControl: async () => undefined,
  addComment: async (_postId, text) => ({
    id: BigInt(Date.now()),
    authorId: mockPrincipalA,
    createdAt: BigInt(Date.now()) * BigInt(1000000),
    text,
    postId: _postId,
  }),
  assignCallerUserRole: async () => undefined,
  createPost: async (input) => ({
    id: BigInt(Date.now()),
    likeCount: BigInt(0),
    authorId: mockPrincipalA,
    createdAt: BigInt(Date.now()) * BigInt(1000000),
    mediaBlob: input.mediaBlob,
    caption: input.caption,
    commentCount: BigInt(0),
    mediaType: input.mediaType,
  }),
  createStory: async (input) => ({
    id: BigInt(Date.now()),
    authorId: mockPrincipalA,
    mediaUrl: input.mediaUrl,
    mediaType: input.mediaType,
    textOverlay: input.textOverlay,
    createdAt: BigInt(Date.now()) * BigInt(1000000),
    expiresAt: BigInt(Date.now() + 86400000) * BigInt(1000000),
  }),
  deleteComment: async () => undefined,
  deletePost: async () => undefined,
  deleteStory: async () => undefined,
  followUser: async () => undefined,
  getCallerUserProfile: async () => mockUserA,
  getCallerUserRole: async () => "user" as unknown as UserRole,
  getComments: async () => mockComments,
  getFeed: async () => mockPosts,
  getFollowedStories: async () => mockStories,
  getFollowers: async () => [mockPrincipalB],
  getFollowing: async () => [mockPrincipalB],
  getMessages: async () => mockMessages,
  getMyStories: async () => mockStories.filter((s) => s.authorId.toText() === mockPrincipalA.toText()),
  getNotifications: async (_limit): Promise<Notification[]> => [],
  getPost: async (postId) => mockPosts.find((p) => p.id === postId) ?? null,
  getStoryViewers: async (): Promise<import("../backend").StoryViewer[]> => [],
  getTrendingPosts: async () => mockPosts,
  getUnreadNotificationCount: async () => BigInt(0),
  getUserPosts: async () => mockPosts,
  getUserProfile: async (userId) => {
    if (userId.toText() === mockPrincipalA.toText()) return mockUserA;
    return mockUserB;
  },
  getUserSummary: async (userId) => {
    if (userId.toText() === mockPrincipalA.toText()) return mockUserSummaryA;
    return mockUserSummaryB;
  },
  isCallerAdmin: async () => false,
  isFollowing: async () => false,
  isPostLikedByMe: async () => false,
  likePost: async () => undefined,
  listConversations: async () => mockConversations,
  markNotificationsRead: async () => undefined,
  saveCallerUserProfile: async () => undefined,
  searchUsers: async () => [mockUserSummaryA, mockUserSummaryB],
  sendMessage: async (otherUserId, text) => ({
    id: BigInt(Date.now()),
    createdAt: BigInt(Date.now()) * BigInt(1000000),
    text,
    conversationId: BigInt(1),
    senderId: mockPrincipalA,
  }),
  unfollowUser: async () => undefined,
  unlikePost: async () => undefined,
  viewStory: async () => undefined,
};
