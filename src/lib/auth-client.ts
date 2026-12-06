"use client";

import { createAuthClient } from "better-auth/client";
import { adminClient } from "better-auth/client/plugins";
import { accessControl, roles } from "./permissions";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  plugins: [
    adminClient({
      ac: accessControl,
      roles,
    }),
  ],
});
