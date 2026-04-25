import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Common "../types/common";
import UserTypes "../types/user";
import PostTypes "../types/post";

module {
  public func createProfile(
    profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
    caller : Principal,
    input : UserTypes.UserProfileInput,
  ) : UserTypes.UserProfile {
    if (profiles.containsKey(caller)) {
      Runtime.trap("Profile already exists");
    };
    let profile : UserTypes.UserProfile = {
      id = caller;
      username = input.username;
      bio = input.bio;
      profilePicture = input.profilePicture;
      createdAt = Time.now();
    };
    profiles.add(caller, profile);
    profile;
  };

  public func updateProfile(
    profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
    caller : Principal,
    input : UserTypes.UserProfileInput,
  ) : UserTypes.UserProfile {
    let existing = switch (profiles.get(caller)) {
      case (?p) p;
      case null Runtime.trap("Profile not found");
    };
    let updated : UserTypes.UserProfile = {
      existing with
      username = input.username;
      bio = input.bio;
      profilePicture = input.profilePicture;
    };
    profiles.add(caller, updated);
    updated;
  };

  public func getProfile(
    profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
    userId : Common.UserId,
  ) : ?UserTypes.UserProfile {
    profiles.get(userId);
  };

  public func getUserSummary(
    profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
    followerSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    userId : Common.UserId,
  ) : ?UserTypes.UserSummary {
    switch (profiles.get(userId)) {
      case null null;
      case (?profile) {
        let followerCount = switch (followerSets.get(userId)) {
          case (?s) s.size();
          case null 0;
        };
        let followingCount = switch (followSets.get(userId)) {
          case (?s) s.size();
          case null 0;
        };
        var postCount : Nat = 0;
        for ((_postId, post) in posts.entries()) {
          if (Principal.equal(post.authorId, userId)) { postCount += 1 };
        };
        ?{
          id = userId;
          username = profile.username;
          profilePicture = profile.profilePicture;
          followerCount;
          followingCount;
          postCount;
        };
      };
    };
  };

  public func searchUsers(
    profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
    searchTerm : Text,
  ) : [UserTypes.UserSummary] {
    let lower = searchTerm.toLower();
    let results = List.empty<UserTypes.UserSummary>();
    for ((userId, profile) in profiles.entries()) {
      if (profile.username.toLower().startsWith(#text lower)) {
        results.add({
          id = userId;
          username = profile.username;
          profilePicture = profile.profilePicture;
          followerCount = 0;
          followingCount = 0;
          postCount = 0;
        });
      };
    };
    results.toArray();
  };
};
