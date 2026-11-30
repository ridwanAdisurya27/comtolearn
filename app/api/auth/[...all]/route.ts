import { auth, isMock } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const mockHandler = async () =>
  new Response(
    JSON.stringify({ status: "mock_mode_active", message: "Mock Auth API" }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );

export const { GET, POST } = isMock
  ? { GET: mockHandler, POST: mockHandler }
  : toNextJsHandler(auth);
