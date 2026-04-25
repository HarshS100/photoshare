import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type UserProfile = {
    id : Common.UserId;
    username : Text;
    bio : Text;
    profilePicture : ?Storage.ExternalBlob;
    createdAt : Common.Timestamp;
  };

  public type UserProfileInput = {
    username : Text;
    bio : Text;
    profilePicture : ?Storage.ExternalBlob;
  };

  public type UserSummary = {
    id : Common.UserId;
    username : Text;
    profilePicture : ?Storage.ExternalBlob;
    followerCount : Nat;
    followingCount : Nat;
    postCount : Nat;
  };
};
