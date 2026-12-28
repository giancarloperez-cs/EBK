import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MovePage } from "@/components/move-page";
import { content } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return content.moves.map(({ id }) => ({ id }));
}

async function getMove({ params }: Props) {
  const { id } = await params;
  return content.moves.find((move) => move.confirmed && move.id === id);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const move = await getMove(props);
  return { title: move ? `${move.name} | EBK` : "EBK" };
}

export default async function Page(props: Props) {
  const move = await getMove(props);
  if (!move) notFound();
  return <MovePage move={move} />;
}
