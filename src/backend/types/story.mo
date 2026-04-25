import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type Story = {
    id : Common.StoryId;
    authorId : Common.UserId;
    mediaUrl : Storage.ExternalBlob;
    mediaType : { #image; #video };
    textOverlay : ?Text;
    createdAt : Common.Timestamp;
    expiresAt : Common.Timestamp;
  };

  public type StoryInput = {
    mediaUrl : Storage.ExternalBlob;
    mediaType : { #image; #video };
    textOverlay : ?Text;
  };

  public type StoryViewer = {
    viewerId : Common.UserId;
    viewedAt : Common.Timestamp;
  };
};
