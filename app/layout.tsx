import type { Metadata } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
export const metadata: Metadata = { title:"ESSENCE | گالری عطر",description:"یک تجربه متفاوت از کشف رایحه؛ عطر خود را از ریل بردارید." };
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="fa" dir="rtl"><body>{children}</body></html>}