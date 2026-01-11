import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_LABEL, getCardsByCategory, type CategoryId } from "@/lib/cards";

type Props = {
  params: Promise<{ category: string }>;
};

function isCategoryId(value: string): value is CategoryId {
  return value in CATEGORY_LABEL;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default async function CategoryPlayPage({ params }: Props) {
  const { category: raw } = await params;

  if (!isCategoryId(raw)) return notFound();

  const category: CategoryId = raw;
  const label = CATEGORY_LABEL[category];

  const cards = getCardsByCategory(category);

  if (cards.length === 0) {
    return (
      <main
        style={{
          padding: 24,
          maxWidth: 720,
          margin: "0 auto",
          fontFamily: "system-ui",
        }}
      >
        <h1>{label}</h1>
        <p>No cards found for this category yet.</p>

        <Link href="/play">
          <button style={{ padding: "10px 14px", cursor: "pointer" }}>
            Change Category
          </button>
        </Link>
      </main>
    );
  }

  const card = pickRandom(cards);
  const nextHref = `/play/${category}?t=${Date.now()}`;

  return (
    <main
      style={{
        padding: 24,
        maxWidth: 720,
        margin: "0 auto",
        fontFamily: "system-ui",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <Link href="/play">
          <button style={{ padding: "10px 14px", cursor: "pointer" }}>
            Change Category
          </button>
        </Link>

        <Link href="/end">
          <button style={{ padding: "10px 14px", cursor: "pointer" }}>
            End Game
          </button>
        </Link>
      </div>

      <h1 style={{ marginTop: 20 }}>{label}</h1>

      <div
        style={{
          marginTop: 16,
          padding: 16,
          border: "1px solid rgba(0,0,0,0.15)",
          borderRadius: 12,
        }}
      >
        <div style={{ fontSize: 12, opacity: 0.7 }}>Card: {card.id}</div>
        <p style={{ marginTop: 10, fontSize: 18, lineHeight: 1.4 }}>
          {card.prompt}
        </p>
      </div>

      <div style={{ marginTop: 16 }}>
        <Link href={nextHref}>
          <button style={{ padding: "12px 16px", cursor: "pointer" }}>
            Next
          </button>
        </Link>
      </div>
    </main>
  );
}
