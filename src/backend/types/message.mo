import Common "common";

module {
  public type Message = {
    id : Common.MessageId;
    conversationId : Common.ConversationId;
    senderId : Common.UserId;
    text : Text;
    createdAt : Common.Timestamp;
  };

  public type Conversation = {
    id : Common.ConversationId;
    participantA : Common.UserId;
    participantB : Common.UserId;
    lastMessageText : ?Text;
    lastMessageAt : ?Common.Timestamp;
    createdAt : Common.Timestamp;
  };

  public type ConversationSummary = {
    conversation : Conversation;
    otherParticipantUsername : Text;
    unreadCount : Nat;
  };
};
