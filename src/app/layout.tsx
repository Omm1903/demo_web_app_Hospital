import type { Metadata } from "next";
import { DemoProvider } from "@/lib/demo-store";
import { DemoExperienceProvider } from "@/components/demo-experience";
import { hospital } from "@/config/hospital";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enclecta Healthcare Solutions | Interactive Demo",
  description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP.",
  icons: { icon: hospital.developerLogoPath! },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: "Enclecta Healthcare Solutions | Interactive Demo",
    description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP.",
    type: "website"
  },
  twitter: { card: "summary", title: "Enclecta Healthcare Solutions | Interactive Demo", description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP." }
};
const themeBootstrap = `(function(){try{var mode=localStorage.getItem('enclecta-color-mode-v1');document.documentElement.dataset.colorMode=mode==='dark'?'dark':'light';var p=location.pathname;var scope=p.startsWith('/demo/6venus')?'6venus':p.startsWith('/demo/dental')?'dental':p.startsWith('/demo/ivf-fertility')?'ivf':p.startsWith('/demo/orthopaedics')?'orthopaedics':'maternity';var raw=localStorage.getItem('enclecta-theme-'+scope+'-v1');if(!raw)return;var data=JSON.parse(raw);var palette=data.palette;if(!palette||typeof palette!=='object')return;var names={primary:'--theme-primary',primaryHover:'--theme-primary-hover',primaryPressed:'--theme-primary-pressed',primaryText:'--theme-primary-text',primaryInk:'--theme-primary-ink',lightAccent:'--theme-light-accent',softBackground:'--theme-soft',selectedBackground:'--theme-selected',borderAccent:'--theme-border',focusRing:'--theme-focus',chartAccent:'--theme-chart',chartSecondary:'--theme-chart-secondary'};for(var key in names){if(typeof palette[key]==='string'&&/^#[0-9a-fA-F]{6}$/.test(palette[key]))document.documentElement.style.setProperty(names[key],palette[key]);}if(/^#[0-9a-fA-F]{6}$/.test(palette.primary))document.documentElement.style.setProperty('--teal',palette.primary);if(/^#[0-9a-fA-F]{6}$/.test(palette.softBackground))document.documentElement.style.setProperty('--mint',palette.softBackground);document.documentElement.dataset.themeScope=scope;}catch(e){}})();`;
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }}/></head><body><ThemeProvider><DemoProvider><DemoExperienceProvider>{children}</DemoExperienceProvider></DemoProvider></ThemeProvider></body></html>; }
