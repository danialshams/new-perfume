import type { Metadata } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
export const metadata: Metadata={title:"VELORA | خانه عطر ولورا",description:"مجموعه اختصاصی عطرهای ولورا؛ هنر روایت یک خاطره با رایحه."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><body>{children}</body></html>}