import { createFileRoute } from "@tanstack/react-router";

import { Game } from "@/components/game/Game";

const title = "Burnoutinho — A jornada de Neri";
const description =
  "Explore a Zona Calma, atravesse o portal, desvie das cobranças e resolva puzzles antes que o tempo acabe. Um jogo sobre escolhas, reflexão e equilíbrio.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
