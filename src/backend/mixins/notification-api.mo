import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import NotificationTypes "../types/notification";
import NotificationLib "../lib/notification";

mixin (
  accessControlState : AccessControl.AccessControlState,
  notifications : Map.Map<Common.UserId, List.List<NotificationTypes.Notification>>,
) {
  /// Get the caller's notifications, newest first (up to limit)
  public query ({ caller }) func getNotifications(limit : Nat) : async [NotificationTypes.Notification] {
    NotificationLib.getNotifications(notifications, caller, limit);
  };

  /// Mark the given notification ids as read for the caller
  public shared ({ caller }) func markNotificationsRead(notificationIds : [Common.NotificationId]) : async () {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    NotificationLib.markNotificationsRead(notifications, caller, notificationIds);
  };

  /// Get the count of unread notifications for the caller
  public query ({ caller }) func getUnreadNotificationCount() : async Nat {
    NotificationLib.getUnreadNotificationCount(notifications, caller);
  };
};
