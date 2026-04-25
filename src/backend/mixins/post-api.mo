import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import PostTypes "../types/post";
import NotificationTypes "../types/notification";
import UserTypes "../types/user";
import PostLib "../lib/post";
import NotificationLib "../lib/notification";

mixin (
  accessControlState : AccessControl.AccessControlState,
  posts : Map.Map<Common.PostId, PostTypes.Post>,
  likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
  comments : Map.Map<Common.PostId, List.List<PostTypes.Comment>>,
  follows : List.List<(Common.UserId, Common.UserId)>,
  nextPostId : { var val : Nat },
  nextCommentId : { var val : Nat },
  notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
  nextNotificationId : { var val : Nat },
  profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
) {
  /// Create a new post with media
  public shared ({ caller }) func createPost(input : PostTypes.PostInput) : async PostTypes.Post {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.createPost(posts, likes, nextPostId, caller, input);
  };

  /// Delete own post
  public shared ({ caller }) func deletePost(postId : Common.PostId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.deletePost(posts, likes, comments, caller, postId);
  };

  /// Get a single post by id
  public query ({ caller }) func getPost(postId : Common.PostId) : async ?PostTypes.Post {
    PostLib.getPost(posts, likes, caller, postId);
  };

  /// Get paginated feed (posts from followed users + own posts), newest first
  public query ({ caller }) func getFeed(limit : Nat, beforeTimestamp : ?Common.Timestamp) : async [PostTypes.Post] {
    PostLib.getFeedPosts(posts, follows, caller, limit, beforeTimestamp);
  };

  /// Get posts for a specific user profile
  public query ({ caller }) func getUserPosts(userId : Common.UserId, limit : Nat, beforeTimestamp : ?Common.Timestamp) : async [PostTypes.Post] {
    PostLib.getUserPosts(posts, userId, limit, beforeTimestamp);
  };

  /// Like a post — fires a like notification to the post author (not for self-likes)
  public shared ({ caller }) func likePost(postId : Common.PostId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.likePost(posts, likes, caller, postId);
    // Notify the post author unless caller is the author
    switch (posts.get(postId)) {
      case null {};
      case (?post) {
        if (not Principal.equal(post.authorId, caller)) {
          let actorUsername = switch (profiles.get(caller)) {
            case (?p) p.username;
            case null caller.toText();
          };
          NotificationLib.createLikeNotification(
            notifications, nextNotificationId,
            caller, actorUsername,
            post.authorId, postId,
          );
        };
      };
    };
  };

  /// Unlike a post
  public shared ({ caller }) func unlikePost(postId : Common.PostId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.unlikePost(posts, likes, caller, postId);
  };

  /// Check if the caller has liked a post
  public query ({ caller }) func isPostLikedByMe(postId : Common.PostId) : async Bool {
    PostLib.isLikedByUser(likes, caller, postId);
  };

  /// Add a comment to a post
  public shared ({ caller }) func addComment(postId : Common.PostId, text : Text) : async PostTypes.Comment {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.addComment(posts, comments, nextCommentId, caller, postId, text);
  };

  /// Delete own comment (or post author can also delete)
  public shared ({ caller }) func deleteComment(postId : Common.PostId, commentId : Common.CommentId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    PostLib.deleteComment(posts, comments, caller, postId, commentId);
  };

  /// Get comments for a post, newest first
  public query ({ caller }) func getComments(postId : Common.PostId, limit : Nat, beforeTimestamp : ?Common.Timestamp) : async [PostTypes.Comment] {
    PostLib.getComments(comments, postId, limit, beforeTimestamp);
  };
};
