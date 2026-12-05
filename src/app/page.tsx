import FloatingJarCanvas from "@/components/FloatingJarCanvas";
import { jars } from "@/data/jars";

export default function Home() {
  return <FloatingJarCanvas jars={jars} />;
}

