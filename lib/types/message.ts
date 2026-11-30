export type Message = {
  _id?: string;
  communityId: string;    // which community this belongs to
  senderId: string;       // who sent it (matches user _id)
  senderName: string;     // denormalized, so you don't join on every read
  senderRole: string;     // denormalized, same reason
  senderAvatar: string;   // denormalized avatarUrl from profiles
  content: string;        // message text
  createdAt: Date;
};