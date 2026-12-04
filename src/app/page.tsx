import { readdirSync } from "node:fs";
import { join } from "node:path";
import FloatingJarCanvas from "@/components/FloatingJarCanvas";
import { jarImageDirectory, resolveJars } from "@/data/jars";

export default function Home() {
  const directory = join(process.cwd(), "public", jarImageDirectory);
  const jars = resolveJars(readdirSync(directory));

  return <FloatingJarCanvas jars={jars} />;
}

