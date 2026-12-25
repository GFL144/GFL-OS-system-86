import { createFileRoute } from "@tanstack/react-router";
import { GflApp } from "@/components/gfl/gfl-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <GflApp />;
}
