import { notFound } from "next/navigation";
import { CATEGORY_LABEL, type CategoryId } from "@/lib/cards";
import PlayClient from "./PlayClient";

type Props = {
  params: Promise<{ category: string }>;
};

function isCategoryId(value: string): value is CategoryId {
  return value in CATEGORY_LABEL;
}

export default async function CategoryPlayPage({ params }: Props) {
  const { category: raw } = await params;

  if (!isCategoryId(raw)) return notFound();

  const category: CategoryId = raw;
  const label = CATEGORY_LABEL[category];

  return <PlayClient category={category} label={label} />;
}
