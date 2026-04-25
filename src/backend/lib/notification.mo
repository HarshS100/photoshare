import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Common "../types/common";
import NotificationTypes "../types/notification";

module {
  /// Internal helper to append a notification for a recipient
  func appendNotification(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    notification : NotificationTypes.Notification,
  ) {
    let list = switch (notifications.get(notification.recipientId)) {
      case (?l) l;
      case null {
        let l = List.empty<NotificationTypes.Notification>();
        notifications.add(notification.recipientId, l);
        l;
      };
    };
    list.add(notification);
  };

  /// Create a like notification for a post author
  public func createLikeNotification(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    nextNotificationId : { var val : Nat },
    actorId : Common.UserId,
    actorUsername : Text,
    recipientId : Common.UserId,
    postId : Common.PostId,
  ) : () {
    let id = nextNotificationId.val;
    nextNotificationId.val += 1;
    appendNotification(notifications, {
      id;
      recipientId;
      actorId;
      actorUsername;
      notificationType = #like;
      postId = ?postId;
      storyId = null;
      createdAt = Time.now();
      read = false;
    });
  };

  /// Create a follow notification for the followed user
  public func createFollowNotification(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    nextNotificationId : { var val : Nat },
    actorId : Common.UserId,
    actorUsername : Text,
    recipientId : Common.UserId,
  ) : () {
    let id = nextNotificationId.val;
    nextNotificationId.val += 1;
    appendNotification(notifications, {
      id;
      recipientId;
      actorId;
      actorUsername;
      notificationType = #follow;
      postId = null;
      storyId = null;
      createdAt = Time.now();
      read = false;
    });
  };

  /// Create a story view notification for the story author
  public func createStoryViewNotification(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    nextNotificationId : { var val : Nat },
    actorId : Common.UserId,
    actorUsername : Text,
    recipientId : Common.UserId,
    storyId : Common.StoryId,
  ) : () {
    let id = nextNotificationId.val;
    nextNotificationId.val += 1;
    appendNotification(notifications, {
      id;
      recipientId;
      actorId;
      actorUsername;
      notificationType = #storyView;
      postId = null;
      storyId = ?storyId;
      createdAt = Time.now();
      read = false;
    });
  };

  /// Get all notifications for the caller, newest first
  public func getNotifications(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    caller : Common.UserId,
    limit : Nat,
  ) : [NotificationTypes.Notification] {
    let all = switch (notifications.get(caller)) {
      case null { return [] };
      case (?list) list.toArray();
    };
    let sorted = all.sort(func(a : NotificationTypes.Notification, b : NotificationTypes.Notification) : { #less; #equal; #greater } {
      Int.compare(b.createdAt, a.createdAt)
    });
    if (sorted.size() <= limit) sorted
    else sorted.sliceToArray(0, limit);
  };

  /// Mark a list of notification ids as read for the caller
  public func markNotificationsRead(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    caller : Common.UserId,
    notificationIds : [Common.NotificationId],
  ) : () {
    switch (notifications.get(caller)) {
      case null {};
      case (?list) {
        list.mapInPlace(func(n : NotificationTypes.Notification) : NotificationTypes.Notification {
          if (notificationIds.find(func(id : Common.NotificationId) : Bool { id == n.id }) != null) {
            { n with read = true }
          } else {
            n
          }
        });
      };
    };
  };

  /// Count unread notifications for the caller
  public func getUnreadNotificationCount(
    notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
    caller : Common.UserId,
  ) : Nat {
    switch (notifications.get(caller)) {
      case null 0;
      case (?list) {
        list.foldLeft<Nat, NotificationTypes.Notification>(0, func(acc, n) {
          if (not n.read) acc + 1 else acc
        });
      };
    };
  };
};
