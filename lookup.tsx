import { createFileRoute } from "@tanstack/react-router";
import { LookupPage } from "@/components/gfl/lookup";

export const Route = createFileRoute("/lookup")({
  component: LookupPage,
  head: () => ({
    meta: [
      { title: "Alien lookup · GFL System OS" },
      {
        name: "description",
        content:
          "A public lookup of scientific searches, official reports, and the fiction this ship already labels. No confirmed alien.",
      },
    ],
  }),
});
