import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type MediaType = { #image; #video };

  public type Post = {
    id : Common.PostId;
    authorId : Common.UserId;
    caption : Text;
    mediaBlob : Storage.ExternalBlob;
    mediaType : MediaType;
    likeCount : Nat;
    commentCount : Nat;
    createdAt : Common.Timestamp;
  };

  public type PostInput = {
    caption : Text;
    mediaBlob : Storage.ExternalBlob;
    mediaType : MediaType;
  };

  public type Comment = {
    id : Common.CommentId;
    postId : Common.PostId;
    authorId : Common.UserId;
    text : Text;
    createdAt : Common.Timestamp;
  };
};
