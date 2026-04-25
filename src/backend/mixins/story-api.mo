import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import StoryTypes "../types/story";
import NotificationTypes "../types/notification";
import StoryLib "../lib/story";
import NotificationLib "../lib/notification";
import UserTypes "../types/user";

mixin (
  accessControlState : AccessControl.AccessControlState,
  stories : Map.Map<Common.StoryId, StoryTypes.Story>,
  storyViewers : Map.Map<Common.StoryId, List.List<StoryTypes.StoryViewer>>,
  followSets : Map.Map<Common.UserId, Set.Set<Common.UserId>>,
  notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
  nextStoryId : { var val : Nat },
  nextNotificationId : { var val : Nat },
  profiles : Map.Map<Common.UserId, UserTypes.UserProfile>,
) {
  /// Create a new story
  public shared ({ caller }) func createStory(input : StoryTypes.StoryInput) : async StoryTypes.Story {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    StoryLib.createStory(stories, nextStoryId, caller, input);
  };

  /// Get active stories authored by the caller
  public query ({ caller }) func getMyStories() : async [StoryTypes.Story] {
    StoryLib.getMyStories(stories, caller);
  };

  /// Get active stories from followed users
  public query ({ caller }) func getFollowedStories() : async [StoryTypes.Story] {
    StoryLib.getFollowedStories(stories, followSets, caller);
  };

  /// Delete (expire) a story by id — only the author can delete
  public shared ({ caller }) func deleteStory(storyId : Common.StoryId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    StoryLib.deleteStory(stories, storyViewers, caller, storyId);
  };

  /// View a story — records the view and fires a story-view notification
  public shared ({ caller }) func viewStory(storyId : Common.StoryId) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    StoryLib.recordStoryView(stories, storyViewers, caller, storyId);
    // Fire notification only if the story exists and caller is not the author
    switch (stories.get(storyId)) {
      case null {};
      case (?story) {
        if (not Principal.equal(story.authorId, caller)) {
          let actorUsername = switch (profiles.get(caller)) {
            case (?p) p.username;
            case null caller.toText();
          };
          NotificationLib.createStoryViewNotification(
            notifications, nextNotificationId,
            caller, actorUsername,
            story.authorId, storyId,
          );
        };
      };
    };
  };

  /// Get viewers of a story — only the story author may call
  public query ({ caller }) func getStoryViewers(storyId : Common.StoryId) : async [StoryTypes.StoryViewer] {
    StoryLib.getStoryViewers(stories, storyViewers, caller, storyId);
  };
};
