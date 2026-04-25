import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import UserTypes "../types/user";
import PostTypes "../types/post";
import UserLib "../lib/user";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
  followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
  followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
  posts : Map.Map<Common.PostId, PostTypes.Post>,
) {
  /// Get the caller's own profile (returns null if not yet created)
  public query ({ caller }) func getCallerUserProfile() : async ?UserTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getProfile(profiles, caller);
  };

  /// Create or update the caller's profile
  public shared ({ caller }) func saveCallerUserProfile(input : UserTypes.UserProfileInput) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (profiles.get(caller)) {
      case null { ignore UserLib.createProfile(profiles, caller, input) };
      case (?_) { ignore UserLib.updateProfile(profiles, caller, input) };
    };
  };

  /// Get any user's profile by principal
  public query ({ caller }) func getUserProfile(userId : Common.UserId) : async ?UserTypes.UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getProfile(profiles, userId);
  };

  /// Get a rich user summary (follower/following counts, post count)
  public query ({ caller }) func getUserSummary(userId : Common.UserId) : async ?UserTypes.UserSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getUserSummary(profiles, followerSets, followSets, posts, userId);
  };

  /// Search users by username prefix
  public query ({ caller }) func searchUsers(searchTerm : Text) : async [UserTypes.UserSummary] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.searchUsers(profiles, searchTerm);
  };
};
