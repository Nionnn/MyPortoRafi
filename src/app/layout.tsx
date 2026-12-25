import type { Metadata } from "next";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./sections.css";
import "./animation.css";
import "./welcome.css";
import "./gallery.css";
import "./studio.css";
export const metadata:Metadata={
 title:"MyPortoRafi | Portofolio Rafi Ramadhana Bukaryo",
 description:"Mahasiswa Sistem Informasi UNESA. Jelajahi karya Rafi di bidang desain antarmuka, pengembangan web, dan data."
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="id"><body className="rafi-site">{children}</body></html>;
}
