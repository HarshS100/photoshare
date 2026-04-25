import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Common "../types/common";

module {
  /// Follow a user. Adds to both followSets (follower→followees) and followerSets (followee→followers).
  /// Also appends a (followerId, followeeId) pair to the backup list.
  public func followUser(
    follows : List.List<(Common.UserId, Common.UserId)>,
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    caller : Principal,
    targetUserId : Common.UserId,
  ) : () {
    if (Principal.equal(caller, targetUserId)) return; // cannot follow self

    // Update followSets: caller → set of followees
    let followeeSet = switch (followSets.get(caller)) {
      case (?s) s;
      case null {
        let s = Set.empty<Common.UserId>();
        followSets.add(caller, s);
        s;
      };
    };
    if (followeeSet.contains(targetUserId)) return; // already following
    followeeSet.add(targetUserId);

    // Update followerSets: targetUserId → set of followers
    let followerSet = switch (followerSets.get(targetUserId)) {
      case (?s) s;
      case null {
        let s = Set.empty<Common.UserId>();
        followerSets.add(targetUserId, s);
        s;
      };
    };
    followerSet.add(caller);

    // Append to backup list
    follows.add((caller, targetUserId));
  };

  /// Unfollow a user. Removes from both indexes. Does NOT remove from backup list.
  public func unfollowUser(
    follows : List.List<(Common.UserId, Common.UserId)>,
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    caller : Principal,
    targetUserId : Common.UserId,
  ) : () {
    // Remove from followSets
    switch (followSets.get(caller)) {
      case (?s) s.remove(targetUserId);
      case null {};
    };

    // Remove from followerSets
    switch (followerSets.get(targetUserId)) {
      case (?s) s.remove(caller);
      case null {};
    };
  };

  /// Check if caller is following targetUserId.
  public func isFollowing(
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    caller : Principal,
    targetUserId : Common.UserId,
  ) : Bool {
    switch (followSets.get(caller)) {
      case (?s) s.contains(targetUserId);
      case null false;
    };
  };

  /// Get array of principals who follow userId.
  public func getFollowers(
    followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    userId : Common.UserId,
  ) : [Common.UserId] {
    switch (followerSets.get(userId)) {
      case (?s) s.toArray();
      case null [];
    };
  };

  /// Get array of principals that userId is following.
  public func getFollowing(
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    userId : Common.UserId,
  ) : [Common.UserId] {
    switch (followSets.get(userId)) {
      case (?s) s.toArray();
      case null [];
    };
  };

  /// Get number of followers for userId.
  public func getFollowerCount(
    followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    userId : Common.UserId,
  ) : Nat {
    switch (followerSets.get(userId)) {
      case (?s) s.size();
      case null 0;
    };
  };

  /// Get number of users that userId is following.
  public func getFollowingCount(
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    userId : Common.UserId,
  ) : Nat {
    switch (followSets.get(userId)) {
      case (?s) s.size();
      case null 0;
    };
  };
};
