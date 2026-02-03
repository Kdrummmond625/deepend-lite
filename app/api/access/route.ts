import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // no-op here (GET access should not mutate auth)
        },
      },
    }
  );

  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;

  if (!user) {
    return NextResponse.json({ signedIn: false, unlocked: false });
  }

  const { data } = await supabase
    .from("entitlements")
    .select("unlocked")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    signedIn: true,
    unlocked: data?.unlocked === true,
  });
}
