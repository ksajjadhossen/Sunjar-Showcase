import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JarDetail from "@/components/JarDetail";
import { jars } from "@/data/jars";

type JarPageProps = PageProps<"/jar/[slug]">;

async function getJar(params: JarPageProps["params"]) {
  const { slug } = await params;
  const jar = jars.find((entry) => entry.slug === slug);
  if (!jar) notFound();
  return jar;
}

export function generateStaticParams() {
  return jars.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: JarPageProps): Promise<Metadata> {
  const jar = await getJar(params);
  return {
    title: `${jar.name.en} | sunjar_showcase`,
    description: jar.description.en,
  };
}

export default async function JarPage({ params }: JarPageProps) {
  const jar = await getJar(params);
  return <JarDetail key={jar.slug} jar={jar} />;
}
