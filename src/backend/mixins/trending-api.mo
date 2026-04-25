import Map "mo:core/Map";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import PostTypes "../types/post";
import TrendingLib "../lib/trending";

mixin (
  accessControlState : AccessControl.AccessControlState,
  posts : Map.Map<Common.PostId, PostTypes.Post>,
  likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
) {
  /// Get the top trending posts sorted by like count (descending), newest first on tie, limit 30
  public query ({ caller }) func getTrendingPosts() : async [PostTypes.Post] {
    TrendingLib.getTrendingPosts(posts, likes, 30);
  };
};
