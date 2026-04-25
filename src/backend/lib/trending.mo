import Map "mo:core/Map";
import Set "mo:core/Set";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Common "../types/common";
import PostTypes "../types/post";

module {
  /// Return up to `limit` posts sorted by like count descending,
  /// with recency (createdAt) as tiebreaker. Default limit is 30.
  public func getTrendingPosts(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    limit : Nat,
  ) : [PostTypes.Post] {
    let all = posts.values().toArray();
    let sorted = all.sort(func(a : PostTypes.Post, b : PostTypes.Post) : { #less; #equal; #greater } {
      // Primary: like count descending
      let likeCmp = Nat.compare(b.likeCount, a.likeCount);
      switch (likeCmp) {
        case (#equal) {
          // Tiebreaker: newest first
          Int.compare(b.createdAt, a.createdAt)
        };
        case (other) other;
      };
    });
    if (sorted.size() <= limit) sorted
    else sorted.sliceToArray(0, limit);
  };
};
