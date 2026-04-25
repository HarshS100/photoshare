import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Common "../types/common";
import StoryTypes "../types/story";

module {
  // 24 hours in nanoseconds
  let ONE_DAY_NS : Int = 86_400_000_000_000;

  /// Create a new story; returns the created Story
  public func createStory(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    nextStoryId : { var val : Nat },
    caller : Common.UserId,
    input : StoryTypes.StoryInput,
  ) : StoryTypes.Story {
    let id = nextStoryId.val;
    nextStoryId.val += 1;
    let now = Time.now();
    let story : StoryTypes.Story = {
      id;
      authorId = caller;
      mediaUrl = input.mediaUrl;
      mediaType = input.mediaType;
      textOverlay = input.textOverlay;
      createdAt = now;
      expiresAt = now + ONE_DAY_NS;
    };
    stories.add(id, story);
    story;
  };

  /// Get all active (non-expired) stories for the caller
  public func getMyStories(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    caller : Common.UserId,
  ) : [StoryTypes.Story] {
    let now = Time.now();
    stories.values()
      |> _.filter(func(s : StoryTypes.Story) : Bool {
        Principal.equal(s.authorId, caller) and s.expiresAt > now
      })
      |> _.toArray()
      |> _.sort(func(a : StoryTypes.Story, b : StoryTypes.Story) : { #less; #equal; #greater } {
        Int.compare(b.createdAt, a.createdAt)
      });
  };

  /// Get active stories from users the caller follows
  public func getFollowedStories(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
    caller : Common.UserId,
  ) : [StoryTypes.Story] {
    let now = Time.now();
    let followeeSet = switch (followSets.get(caller)) {
      case (?s) s;
      case null { return [] };
    };
    stories.values()
      |> _.filter(func(s : StoryTypes.Story) : Bool {
        followeeSet.contains(s.authorId) and s.expiresAt > now
      })
      |> _.toArray()
      |> _.sort(func(a : StoryTypes.Story, b : StoryTypes.Story) : { #less; #equal; #greater } {
        Int.compare(b.createdAt, a.createdAt)
      });
  };

  /// Mark a story as deleted / expired (soft delete by removing it)
  public func deleteStory(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    storyViewers : Map.Map<Common.StoryId, List.List<StoryTypes.StoryViewer>>,
    caller : Common.UserId,
    storyId : Common.StoryId,
  ) : () {
    let story = switch (stories.get(storyId)) {
      case null { return };
      case (?s) s;
    };
    if (not Principal.equal(story.authorId, caller)) {
      return;
    };
    stories.remove(storyId);
    storyViewers.remove(storyId);
  };

  /// Record a view of a story
  public func recordStoryView(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    storyViewers : Map.Map<Common.StoryId, List.List<StoryTypes.StoryViewer>>,
    caller : Common.UserId,
    storyId : Common.StoryId,
  ) : () {
    // Story must exist and be active
    switch (stories.get(storyId)) {
      case null { return };
      case (?story) {
        if (story.expiresAt <= Time.now()) return;
      };
    };
    let viewerList = switch (storyViewers.get(storyId)) {
      case (?vl) vl;
      case null {
        let vl = List.empty<StoryTypes.StoryViewer>();
        storyViewers.add(storyId, vl);
        vl;
      };
    };
    // Only record once per viewer
    let alreadyViewed = viewerList.find(func(v : StoryTypes.StoryViewer) : Bool {
      Principal.equal(v.viewerId, caller)
    });
    switch (alreadyViewed) {
      case (?_) {};
      case null {
        viewerList.add({ viewerId = caller; viewedAt = Time.now() });
      };
    };
  };

  /// Get the list of viewers for a story (only story author may call)
  public func getStoryViewers(
    stories : Map.Map<Common.StoryId, StoryTypes.Story>,
    storyViewers : Map.Map<Common.StoryId, List.List<StoryTypes.StoryViewer>>,
    caller : Common.UserId,
    storyId : Common.StoryId,
  ) : [StoryTypes.StoryViewer] {
    let story = switch (stories.get(storyId)) {
      case null { return [] };
      case (?s) s;
    };
    if (not Principal.equal(story.authorId, caller)) {
      return [];
    };
    switch (storyViewers.get(storyId)) {
      case null [];
      case (?vl) vl.toArray();
    };
  };
};
