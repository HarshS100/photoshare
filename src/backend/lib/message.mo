import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Common "../types/common";
import MessageTypes "../types/message";

module {
  // Build a canonical (lower, higher) pair so both orderings map to the same key
  func canonicalPair(a : Common.UserId, b : Common.UserId) : (Common.UserId, Common.UserId) {
    switch (Principal.compare(a, b)) {
      case (#less) (a, b);
      case (_) (b, a);
    };
  };

  func pairCompare(x : (Common.UserId, Common.UserId), y : (Common.UserId, Common.UserId)) : { #less; #equal; #greater } {
    switch (Principal.compare(x.0, y.0)) {
      case (#equal) Principal.compare(x.1, y.1);
      case (other) other;
    };
  };

  public func getOrCreateConversation(
    conversations : Map.Map<Common.ConversationId, MessageTypes.Conversation>,
    conversationIndex : Map.Map<(Common.UserId, Common.UserId), Common.ConversationId>,
    nextConversationId : { var val : Nat },
    caller : Common.UserId,
    otherUserId : Common.UserId,
  ) : MessageTypes.Conversation {
    let pair = canonicalPair(caller, otherUserId);
    switch (conversationIndex.get(pairCompare, pair)) {
      case (?convId) {
        switch (conversations.get(convId)) {
          case (?conv) conv;
          case null Runtime.trap("Conversation index inconsistency");
        };
      };
      case null {
        let id = nextConversationId.val;
        nextConversationId.val += 1;
        let conv : MessageTypes.Conversation = {
          id;
          participantA = pair.0;
          participantB = pair.1;
          lastMessageText = null;
          lastMessageAt = null;
          createdAt = Time.now();
        };
        conversations.add(id, conv);
        conversationIndex.add(pairCompare, pair, id);
        conv;
      };
    };
  };

  public func sendMessage(
    conversations : Map.Map<Common.ConversationId, MessageTypes.Conversation>,
    conversationIndex : Map.Map<(Common.UserId, Common.UserId), Common.ConversationId>,
    messages : Map.Map<Common.ConversationId, List.List<MessageTypes.Message>>,
    nextConversationId : { var val : Nat },
    nextMessageId : { var val : Nat },
    caller : Common.UserId,
    otherUserId : Common.UserId,
    text : Text,
  ) : MessageTypes.Message {
    let conv = getOrCreateConversation(
      conversations,
      conversationIndex,
      nextConversationId,
      caller,
      otherUserId,
    );
    let now = Time.now();
    let msgId = nextMessageId.val;
    nextMessageId.val += 1;
    let msg : MessageTypes.Message = {
      id = msgId;
      conversationId = conv.id;
      senderId = caller;
      text;
      createdAt = now;
    };
    // Append to the per-conversation message list
    let thread = switch (messages.get(conv.id)) {
      case (?lst) lst;
      case null {
        let lst = List.empty<MessageTypes.Message>();
        messages.add(conv.id, lst);
        lst;
      };
    };
    thread.add(msg);
    // Update conversation metadata
    let updated : MessageTypes.Conversation = {
      conv with
      lastMessageText = ?text;
      lastMessageAt = ?now;
    };
    conversations.add(conv.id, updated);
    msg;
  };

  public func getMessages(
    messages : Map.Map<Common.ConversationId, List.List<MessageTypes.Message>>,
    caller : Common.UserId,
    conversationId : Common.ConversationId,
    limit : Nat,
    beforeTimestamp : ?Common.Timestamp,
  ) : [MessageTypes.Message] {
    let thread = switch (messages.get(conversationId)) {
      case (?lst) lst;
      case null return [];
    };
    // Filter by beforeTimestamp, collect in reverse (newest first), take limit
    let filtered = switch (beforeTimestamp) {
      case null thread.toArray();
      case (?ts) thread.filter(func(m) { Int.less(m.createdAt, ts) }).toArray();
    };
    let reversed = filtered.reverse();
    if (reversed.size() <= limit) reversed
    else reversed.sliceToArray(0, limit);
  };

  public func listConversations(
    conversations : Map.Map<Common.ConversationId, MessageTypes.Conversation>,
    caller : Common.UserId,
  ) : [MessageTypes.Conversation] {
    // Collect all conversations where the caller is a participant
    let result = List.empty<MessageTypes.Conversation>();
    for ((_, conv) in conversations.entries()) {
      if (Principal.equal(conv.participantA, caller) or Principal.equal(conv.participantB, caller)) {
        result.add(conv);
      };
    };
    // Sort by last activity descending (newest first)
    result.sort(func(a, b) {
      let tsA = switch (a.lastMessageAt) { case (?t) t; case null a.createdAt };
      let tsB = switch (b.lastMessageAt) { case (?t) t; case null b.createdAt };
      Int.compare(tsB, tsA);
    }).toArray();
  };
};
