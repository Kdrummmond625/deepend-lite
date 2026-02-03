import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { CATEGORY_LABEL, type CategoryId } from "@/lib/cards";
import { isFreeDeck } from "@/lib/access";
import PlayClient from "./PlayClient";

type Props = { params: Promise<{ category: string }> };

function isCategoryId(v: string): v is CategoryId {
  return v in CATEGORY_LABEL;
}

export default async function CategoryPlayPage({ params }: Props) {
  const { category: raw } = await params;
  if (!isCategoryId(raw)) return notFound();

  if (isFreeDeck(raw)) {
    return <PlayClient category={raw} label={CATEGORY_LABEL[raw]} />;
  }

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
          // no-op in server component
        },
      },
    }
  );

  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;

  if (!user) {
    redirect(`/login?from=/play/${encodeURIComponent(raw)}`);
  }

  const { data } = await supabase
    .from("entitlements")
    .select("unlocked")
    .eq("user_id", user.id)
    .maybeSingle();

  if (data?.unlocked !== true) {
    redirect(`/paywall?from=/play/${encodeURIComponent(raw)}`);
  }

  return <PlayClient category={raw} label={CATEGORY_LABEL[raw]} />;
}

