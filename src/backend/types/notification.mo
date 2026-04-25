import Common "common";

module {
  public type NotificationType = {
    #like;
    #follow;
    #storyView;
  };

  public type Notification = {
    id : Common.NotificationId;
    recipientId : Common.UserId;
    actorId : Common.UserId;
    actorUsername : Text;
    notificationType : NotificationType;
    postId : ?Common.PostId;
    storyId : ?Common.StoryId;
    createdAt : Common.Timestamp;
    read : Bool;
  };
};
