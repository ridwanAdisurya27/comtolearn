import { MongoClient, Db } from "mongodb";

const isMock = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

let client: MongoClient;
let clientPromise: Promise<MongoClient>;
let db: Db;

if (isMock) {
  // Mock MongoDB client & db when NEXT_PUBLIC_MOCK_MODE is enabled
  const mockDb = new Proxy({} as Db, {
    get: (_target, prop) => {
      if (prop === "collection") {
        return () =>
          new Proxy(
            {},
            {
              get: (_t, method) => {
                if (method === "find" || method === "listIndexes") {
                  return () => ({
                    toArray: async () => [],
                    sort: () => ({ toArray: async () => [] }),
                    limit: () => ({ toArray: async () => [] }),
                  });
                }
                if (method === "findOne") return async () => null;
                if (method === "insertOne" || method === "updateOne" || method === "updateMany" || method === "deleteOne" || method === "deleteMany") {
                  return async () => ({ acknowledged: true, insertedId: "mock-id", modifiedCount: 1, deletedCount: 1 });
                }
                if (method === "createIndex") return async () => "mock_index";
                return () => Promise.resolve(null);
              },
            }
          );
      }
      return () => Promise.resolve(null);
    },
  });

  const mockClient = new Proxy({} as MongoClient, {
    get: (_target, prop) => {
      if (prop === "db") return () => mockDb;
      if (prop === "connect") return () => Promise.resolve(mockClient);
      if (prop === "close") return () => Promise.resolve();
      return () => Promise.resolve(null);
    },
  });

  client = mockClient;
  clientPromise = Promise.resolve(mockClient);
  db = mockDb;
} else {
  client =
    globalForMongo._mongoClient ??
    new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017/comtolearn");

  if (process.env.NODE_ENV !== "production") {
    globalForMongo._mongoClient = client;
  }
  // Pastikan connect dipanggil sebelum digunakan
  clientPromise = client.connect();
  db = client.db();
}

export { client, clientPromise, db };
