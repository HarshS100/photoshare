import Common "common";

module {
  public type Follow = {
    followerId : Common.UserId;
    followeeId : Common.UserId;
    createdAt : Common.Timestamp;
  };
};
