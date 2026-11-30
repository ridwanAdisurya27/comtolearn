import { client, db } from "../lib/mongodb";

async function main() {
  const db = client.db("dbname");
  await db.collection("communities").createIndex({ communityId: 1 }, { unique: true });

  await db
    .collection("memberships")
    .createIndex({ communityId: 1, userId: 1 }, { unique: true });
  await db.collection("memberships").createIndex({ userId: 1 });

  await db.collection("paths").createIndex({ communityId: 1 });

  await db
    .collection("progress")
    .createIndex({ userId: 1, pathId: 1 }, { unique: true });

  await db.collection("messages").createIndex({ communityId: 1, createdAt: -1 });
  await db.collection("communities").createIndex({ name: 1 });
  await db.collection("communities").createIndex({ founder: 1 });
  await db.collection("communities").createIndex({ tags: 1 });
  await db.collection("profiles").createIndex({ userId: 1 }, { unique: true });
  await db.collection("messages").createIndex({ senderId: 1 });
  await db.collection("messages").createIndex({ communityId: 1, senderId: 1 });
  console.log("Indexes created");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => client.close()); 