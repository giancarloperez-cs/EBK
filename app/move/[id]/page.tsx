import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResourcePage } from "@/components/resource-page";
import { content } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return content.resources.map(({ id }) => ({ id }));
}

async function getResource({ params }: Props) {
  const { id } = await params;
  return content.resources.find((resource) => resource.id === id);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const resource = await getResource(props);
  return { title: resource ? `${resource.name} | EBK` : "EBK" };
}

export default async function Page(props: Props) {
  const resource = await getResource(props);
  if (!resource) notFound();
  return <ResourcePage resource={resource} />;
}
