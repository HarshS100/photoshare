import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Common "../types/common";
import PostTypes "../types/post";

module {
  public func createPost(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    nextId : { var val : Nat },
    caller : Principal,
    input : PostTypes.PostInput,
  ) : PostTypes.Post {
    let id = nextId.val;
    nextId.val += 1;
    let post : PostTypes.Post = {
      id;
      authorId = caller;
      caption = input.caption;
      mediaBlob = input.mediaBlob;
      mediaType = input.mediaType;
      likeCount = 0;
      commentCount = 0;
      createdAt = Time.now();
    };
    posts.add(id, post);
    post;
  };

  public func deletePost(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    comments : Map.Map<Common.PostId, List.List<PostTypes.Comment>>,
    caller : Principal,
    postId : Common.PostId,
  ) : () {
    switch (posts.get(postId)) {
      case null { Runtime.trap("Post not found") };
      case (?post) {
        if (not Principal.equal(post.authorId, caller)) {
          Runtime.trap("Not authorized");
        };
        posts.remove(postId);
        likes.remove(postId);
        comments.remove(postId);
      };
    };
  };

  public func getPost(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    caller : Principal,
    postId : Common.PostId,
  ) : ?PostTypes.Post {
    posts.get(postId);
  };

  public func getFeedPosts(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    follows : List.List<(Common.UserId, Common.UserId)>,
    caller : Principal,
    limit : Nat,
    beforeTimestamp : ?Common.Timestamp,
  ) : [PostTypes.Post] {
    // Collect the set of users whose posts appear in the feed (followed + self)
    let feedAuthors = Set.empty<Common.UserId>();
    feedAuthors.add(caller);
    follows.forEach(func((follower, followee)) {
      if (Principal.equal(follower, caller)) {
        feedAuthors.add(followee);
      };
    });

    let cutoff : Common.Timestamp = switch (beforeTimestamp) {
      case (?ts) ts;
      case null Time.now() + 1; // include everything up to now
    };

    // Filter posts by feed authors and timestamp cursor, collect
    let filtered = posts.values()
      |> _.filter(func(p : PostTypes.Post) : Bool {
        feedAuthors.contains(p.authorId) and p.createdAt < cutoff
      })
      |> _.toArray();

    // Sort newest first
    let sorted = filtered.sort(func(a : PostTypes.Post, b : PostTypes.Post) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });

    // Return up to `limit` items
    if (sorted.size() <= limit) {
      sorted;
    } else {
      sorted.sliceToArray(0, limit);
    };
  };

  public func getUserPosts(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    userId : Common.UserId,
    limit : Nat,
    beforeTimestamp : ?Common.Timestamp,
  ) : [PostTypes.Post] {
    let cutoff : Common.Timestamp = switch (beforeTimestamp) {
      case (?ts) ts;
      case null Time.now() + 1;
    };

    let filtered = posts.values()
      |> _.filter(func(p : PostTypes.Post) : Bool {
        Principal.equal(p.authorId, userId) and p.createdAt < cutoff
      })
      |> _.toArray();

    let sorted = filtered.sort(func(a : PostTypes.Post, b : PostTypes.Post) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });

    if (sorted.size() <= limit) {
      sorted;
    } else {
      sorted.sliceToArray(0, limit);
    };
  };

  public func likePost(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    caller : Principal,
    postId : Common.PostId,
  ) : () {
    let post = switch (posts.get(postId)) {
      case null { Runtime.trap("Post not found") };
      case (?p) p;
    };
    // Get or create the like set for this post
    let likeSet = switch (likes.get(postId)) {
      case (?s) s;
      case null {
        let s = Set.empty<Common.UserId>();
        likes.add(postId, s);
        s;
      };
    };
    if (not likeSet.contains(caller)) {
      likeSet.add(caller);
      posts.add(postId, { post with likeCount = post.likeCount + 1 });
    };
  };

  public func unlikePost(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    caller : Principal,
    postId : Common.PostId,
  ) : () {
    let post = switch (posts.get(postId)) {
      case null { Runtime.trap("Post not found") };
      case (?p) p;
    };
    switch (likes.get(postId)) {
      case null {};
      case (?likeSet) {
        if (likeSet.contains(caller)) {
          likeSet.remove(caller);
          let newCount = if (post.likeCount > 0) post.likeCount - 1 else 0;
          posts.add(postId, { post with likeCount = newCount });
        };
      };
    };
  };

  public func isLikedByUser(
    likes : Map.Map<Common.PostId, Set.Set<Common.UserId>>,
    caller : Principal,
    postId : Common.PostId,
  ) : Bool {
    switch (likes.get(postId)) {
      case null false;
      case (?likeSet) likeSet.contains(caller);
    };
  };

  public func addComment(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    comments : Map.Map<Common.PostId, List.List<PostTypes.Comment>>,
    nextCommentId : { var val : Nat },
    caller : Principal,
    postId : Common.PostId,
    text : Text,
  ) : PostTypes.Comment {
    let post = switch (posts.get(postId)) {
      case null { Runtime.trap("Post not found") };
      case (?p) p;
    };
    let commentId = nextCommentId.val;
    nextCommentId.val += 1;
    let comment : PostTypes.Comment = {
      id = commentId;
      postId;
      authorId = caller;
      text;
      createdAt = Time.now();
    };
    // Get or create the comment list for this post
    let commentList = switch (comments.get(postId)) {
      case (?cl) cl;
      case null {
        let cl = List.empty<PostTypes.Comment>();
        comments.add(postId, cl);
        cl;
      };
    };
    commentList.add(comment);
    posts.add(postId, { post with commentCount = post.commentCount + 1 });
    comment;
  };

  public func deleteComment(
    posts : Map.Map<Common.PostId, PostTypes.Post>,
    comments : Map.Map<Common.PostId, List.List<PostTypes.Comment>>,
    caller : Principal,
    postId : Common.PostId,
    commentId : Common.CommentId,
  ) : () {
    let post = switch (posts.get(postId)) {
      case null { Runtime.trap("Post not found") };
      case (?p) p;
    };
    switch (comments.get(postId)) {
      case null { Runtime.trap("Comment not found") };
      case (?commentList) {
        let found = commentList.find(func(c : PostTypes.Comment) : Bool {
          c.id == commentId
        });
        switch (found) {
          case null { Runtime.trap("Comment not found") };
          case (?c) {
            if (not Principal.equal(c.authorId, caller) and not Principal.equal(post.authorId, caller)) {
              Runtime.trap("Not authorized");
            };
            // Rebuild list without this comment
            let kept = commentList.filter(func(c2 : PostTypes.Comment) : Bool {
              c2.id != commentId
            });
            commentList.clear();
            commentList.append(kept);
            let newCount = if (post.commentCount > 0) post.commentCount - 1 else 0;
            posts.add(postId, { post with commentCount = newCount });
          };
        };
      };
    };
  };

  public func getComments(
    comments : Map.Map<Common.PostId, List.List<PostTypes.Comment>>,
    postId : Common.PostId,
    limit : Nat,
    beforeTimestamp : ?Common.Timestamp,
  ) : [PostTypes.Comment] {
    let cutoff : Common.Timestamp = switch (beforeTimestamp) {
      case (?ts) ts;
      case null Time.now() + 1;
    };

    let all = switch (comments.get(postId)) {
      case null { return [] };
      case (?cl) cl.toArray();
    };

    let filtered = all.filter(func(c : PostTypes.Comment) : Bool {
      c.createdAt < cutoff
    });

    let sorted = filtered.sort(func(a : PostTypes.Comment, b : PostTypes.Comment) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt);
    });

    if (sorted.size() <= limit) {
      sorted;
    } else {
      sorted.sliceToArray(0, limit);
    };
  };
};
