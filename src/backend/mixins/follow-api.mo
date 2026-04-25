import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import NotificationTypes "../types/notification";
import UserTypes "../types/user";
import FollowLib "../lib/follow";
import NotificationLib "../lib/notification";

mixin (
  accessControlState : AccessControl.AccessControlState,
  follows : List.List<(Common.UserId, Common.UserId)>,
  followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
  followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
  notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
  nextNotificationId : { var val : Nat },
  profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
) {
  /// Follow a user — fires a follow notification (not for self-follows)
  public shared ({ caller }) func followUser(targetUserId : Common.UserId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    FollowLib.followUser(follows, followSets, followerSets, caller, targetUserId);
    if (not Principal.equal(caller, targetUserId)) {
      let actorUsername = switch (profiles.get(caller)) {
        case (?p) p.username;
        case null caller.toText();
      };
      NotificationLib.createFollowNotification(
        notifications, nextNotificationId,
        caller, actorUsername,
        targetUserId,
      );
    };
  };

  /// Unfollow a user
  public shared ({ caller }) func unfollowUser(targetUserId : Common.UserId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    FollowLib.unfollowUser(follows, followSets, followerSets, caller, targetUserId);
  };

  /// Check if caller is following a given user
  public query ({ caller }) func isFollowing(targetUserId : Common.UserId) : async Bool {
    FollowLib.isFollowing(followSets, caller, targetUserId);
  };

  /// Get list of follower principal ids for a user
  public query ({ caller }) func getFollowers(userId : Common.UserId) : async [Common.UserId] {
    FollowLib.getFollowers(followerSets, userId);
  };

  /// Get list of principal ids the user is following
  public query ({ caller }) func getFollowing(userId : Common.UserId) : async [Common.UserId] {
    FollowLib.getFollowing(followSets, userId);
  };
};
