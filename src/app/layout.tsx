import { Providers } from "./providers";
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";
import type { Metadata } from "next";
import { LayoutWrapper } from "./layout-wrapper";

export const metadata: Metadata = { title: "CorlaerBroodjes" };

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="nl">
        <head />
        <body>
        <Providers>
            <LayoutWrapper>{children}</LayoutWrapper>
        </Providers>
        <Analytics />
        <SpeedInsights />
        </body>
        </html>
    );
}