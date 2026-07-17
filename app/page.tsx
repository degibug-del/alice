import HomeRich from "./home-rich"

export const metadata = {
  metadataBase: new URL("https://phronesis.world"),
  title: "phronesis — you are entangled",
  description: "quantum psychology. entanglement as the foundation of coherence. being known makes you real.",
  openGraph: { title: "phronesis — you are entangled", description: "quantum psychology. entanglement as the foundation of coherence. being known makes you real.", images: ["/og-home.png"] },
  twitter: { card: "summary_large_image", title: "phronesis — you are entangled", description: "quantum psychology. entanglement as the foundation of coherence. being known makes you real.", images: ["/og-home.png"] },
}

export default function Home() {
  return <HomeRich />
}
