import { Space_Grotesk } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={spaceGrotesk.variable}>{children}</div>;
}
