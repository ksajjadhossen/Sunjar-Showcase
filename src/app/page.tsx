import { readdirSync } from "node:fs";
import { join } from "node:path";
import FloatingJarStage from "@/components/FloatingJarStage";
import { floatingJars, type DisplayJar } from "@/data/floatingJars";

export default function Home() {
  const filenames = readdirSync(join(process.cwd(), "public", "agrumea_images"));
  const available = new Set(filenames.map((name) => `/agrumea_images/${name}`));
  const jars = floatingJars.flatMap(({ imageCandidates, ...jar }): DisplayJar[] => {
    const src = imageCandidates.find((path) => available.has(path));
    return src ? [{ ...jar, src }] : [];
  });
  const [first, ...rest] = jars;

  return first ? (
    <FloatingJarStage jars={[first, ...rest]} />
  ) : (
    <main className="empty-stage">
      <h1>Agrumea Farm</h1>
      <p>The pantry images are currently unavailable.</p>
    </main>
  );
}
