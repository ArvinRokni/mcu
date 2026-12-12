import { readSession, sessionAvailable } from "@/lib/session";
import { podAvailable } from "@/lib/pod";

const headers = { "cache-control": "no-store" };

export async function GET() {
  const user = await readSession();

  return Response.json(
    {
      authenticated: user !== null,
      user,
      loginEnabled: sessionAvailable() && podAvailable(),
    },
    { headers },
  );
}
