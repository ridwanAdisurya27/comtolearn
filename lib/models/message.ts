import { db } from "@/lib/mongodb";
import type { Message } from "../types/message";

export function messageCollection() {
  return db.collection<Message>("messages");
}

// save a new message
export async function saveMessage(data: {
  communityId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  content: string;
}): Promise<Message> {
  const message: Message = {
    ...data,
    createdAt: new Date(),
  };
  await messageCollection().insertOne(message);
  return message;
}

// get recent messages for a community, newest last
export async function getMessages(
  communityId: string,
  limit = 50,
): Promise<Message[]> {
  return messageCollection()
    .find({ communityId }, { sort: { createdAt: -1 }, limit })
    .toArray()
    .then((msgs) => msgs.reverse()); // reverse so oldest is first in UI
}