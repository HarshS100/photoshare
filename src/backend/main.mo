import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Common "types/common";
import UserTypes "types/user";
import PostTypes "types/post";
import MessageTypes "types/message";
import StoryTypes "types/story";
import NotificationTypes "types/notification";
import UserApiMixin "mixins/user-api";
import PostApiMixin "mixins/post-api";
import FollowApiMixin "mixins/follow-api";
import MessageApiMixin "mixins/message-api";
import StoryApiMixin "mixins/story-api";
import NotificationApiMixin "mixins/notification-api";
import TrendingApiMixin "mixins/trending-api";

actor {
  // ── Authorization ──────────────────────────────────────────────────────────
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Object Storage ─────────────────────────────────────────────────────────
  include MixinObjectStorage();

  // ── User state ─────────────────────────────────────────────────────────────
  let profiles = Map.empty<Common.UserId, UserTypes.UserProfile>();

  // ── Post state ─────────────────────────────────────────────────────────────
  let posts = Map.empty<Common.PostId, PostTypes.Post>();
  let likes = Map.empty<Common.PostId, Set.Set<Common.UserId>>();
  let comments = Map.empty<Common.PostId, List.List<PostTypes.Comment>>();
  let nextPostId = { var val : Nat = 0 };
  let nextCommentId = { var val : Nat = 0 };

  // ── Follow state ───────────────────────────────────────────────────────────
  let follows = List.empty<(Common.UserId, Common.UserId)>();
  let followSets = Map.empty<Common.UserId, Set.Set<Common.UserId>>();
  let followerSets = Map.empty<Common.UserId, Set.Set<Common.UserId>>();

  // ── Message state ──────────────────────────────────────────────────────────
  let conversations = Map.empty<Common.ConversationId, MessageTypes.Conversation>();
  let conversationIndex = Map.empty<(Common.UserId, Common.UserId), Common.ConversationId>();
  let messages = Map.empty<Common.ConversationId, List.List<MessageTypes.Message>>();
  let nextConversationId = { var val : Nat = 0 };
  let nextMessageId = { var val : Nat = 0 };

  // ── Story state ────────────────────────────────────────────────────────────
  let stories = Map.empty<Common.StoryId, StoryTypes.Story>();
  let storyViewers = Map.empty<Common.StoryId, List.List<StoryTypes.StoryViewer>>();
  let nextStoryId = { var val : Nat = 0 };

  // ── Notification state ─────────────────────────────────────────────────────
  let notifications = Map.empty<Common.UserId, List.List<NotificationTypes.Notification>>();
  let nextNotificationId = { var val : Nat = 0 };

  // ── Mixins ─────────────────────────────────────────────────────────────────
  include UserApiMixin(accessControlState, profiles, followerSets, followSets, posts);
  include PostApiMixin(accessControlState, posts, likes, comments, follows, nextPostId, nextCommentId, notifications, nextNotificationId, profiles);
  include FollowApiMixin(accessControlState, follows, followSets, followerSets, notifications, nextNotificationId, profiles);
  include MessageApiMixin(accessControlState, conversations, conversationIndex, messages, nextConversationId, nextMessageId);
  include StoryApiMixin(accessControlState, stories, storyViewers, followSets, notifications, nextStoryId, nextNotificationId, profiles);
  include NotificationApiMixin(accessControlState, notifications);
  include TrendingApiMixin(accessControlState, posts, likes);
};
