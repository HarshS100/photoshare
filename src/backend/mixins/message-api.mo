import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import MessageTypes "../types/message";
import MessageLib "../lib/message";

mixin (
  accessControlState : AccessControl.AccessControlState,
  conversations : Map.Map<Common.ConversationId, MessageTypes.Conversation>,
  conversationIndex : Map.Map<(Common.UserId, Common.UserId), Common.ConversationId>,
  messages : Map.Map<Common.ConversationId, List.List<MessageTypes.Message>>,
  nextConversationId : { var val : Nat },
  nextMessageId : { var val : Nat },
) {
  /// List all conversations for the caller, sorted by most recent activity
  public query ({ caller }) func listConversations() : async [MessageTypes.Conversation] {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    MessageLib.listConversations(conversations, caller);
  };

  /// Send a text message to another user (creates conversation if needed)
  public shared ({ caller }) func sendMessage(otherUserId : Common.UserId, text : Text) : async MessageTypes.Message {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    if (text.size() == 0) Runtime.trap("Message text cannot be empty");
    MessageLib.sendMessage(
      conversations,
      conversationIndex,
      messages,
      nextConversationId,
      nextMessageId,
      caller,
      otherUserId,
      text,
    );
  };

  /// Get messages in a conversation, newest first, with optional pagination
  public query ({ caller }) func getMessages(conversationId : Common.ConversationId, limit : Nat, beforeTimestamp : ?Common.Timestamp) : async [MessageTypes.Message] {
    if (caller.isAnonymous()) Runtime.trap("Not authenticated");
    MessageLib.getMessages(messages, caller, conversationId, limit, beforeTimestamp);
  };
};
