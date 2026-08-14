import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: "http://localhost:3001/api/auth",
  plugins: [organizationClient()],
});

export const { useSession, signIn, signUp, signOut, useActiveOrganization } = authClient;
