import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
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

async function JarPageContent({ params }: Pick<JarPageProps, "params">) {
  const jar = await getJar(params);
  return <JarDetail key={jar.slug} jar={jar} />;
}

export default function JarPage({ params }: JarPageProps) {
  return (
    <Suspense
      fallback={
        <main className="jar-detail grid place-items-center">
          <p lang="en" className="text-wine">Loading product details…</p>
        </main>
      }
    >
      <JarPageContent params={params} />
    </Suspense>
  );
}
