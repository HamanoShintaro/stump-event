import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ルートマップ｜SHUIN",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RouteMapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
