import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { ThemeProvider } from "@/ThemeContext";
import { LanguageProvider } from "@/LanguageContext";
import { useEffect } from "react";
import SiteTranslator from "@/components/SiteTranslator";
import OfflineIndicator from "@/components/OfflineIndicator";
import { registerSewaNaduServiceWorker } from "@/hooks/usePWAInstall";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('sewanadu_theme');var l=localStorage.getItem('sewanadu_dark_mode');var resolved='light';if(t==='dark'){resolved='dark';}else if(t==='system'){resolved=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}else if(!t&&l==='true'){resolved='dark';}var r=document.documentElement;if(resolved==='dark'){r.classList.add('dark');}else{r.classList.remove('dark');}r.style.colorScheme=resolved;r.dataset.theme=resolved;}catch(e){}})();`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

const RAW_ADSENSE_PUB_ID = (import.meta.env.VITE_ADSENSE_PUB_ID || "").trim();
const VALID_ADSENSE_PUB_ID =
  RAW_ADSENSE_PUB_ID && !/^ca-?pub-0+$/i.test(RAW_ADSENSE_PUB_ID) ? RAW_ADSENSE_PUB_ID : "";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SewaNadu — Indian Citizen e-Service Directory" },
      {
        name: "description",
        content:
          "Independent directory of Indian central and state e-services with document checklists, statutory RTSA timelines, RTI guides, and .gov.in portals.",
      },
      { name: "author", content: "SewaNadu" },
      ...(VALID_ADSENSE_PUB_ID
        ? [{ name: "google-adsense-account", content: VALID_ADSENSE_PUB_ID }]
        : []),
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "googlebot", content: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" },
      { name: "Mediapartners-Google", content: "index, follow" },
      { name: "AdsBot-Google", content: "index, follow" },
      { name: "format-detection", content: "telephone=no" },
      { property: "og:title", content: "SewaNadu — Indian Citizen e-Service Directory" },
      {
        property: "og:description",
        content:
          "Independent directory of Indian central and state e-services with document checklists, statutory RTSA timelines, RTI guides, and .gov.in portals.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://sewanadu.in/og-image.png" },
      { property: "og:image:secure_url", content: "https://sewanadu.in/og-image.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "SewaNadu — Indian e-Services & Civic Interaction Guide across 36 States & UTs",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "SewaNadu — Indian Citizen e-Service Directory" },
      {
        name: "twitter:description",
        content:
          "Independent directory of Indian central and state e-services with document checklists, statutory RTSA timelines, RTI guides, and .gov.in portals.",
      },
      { name: "twitter:image", content: "https://sewanadu.in/og-image.png" },
      {
        name: "twitter:image:alt",
        content: "SewaNadu — Indian e-Services & Civic Interaction Guide",
      },
      { name: "theme-color", content: "#0A2E5C" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "SewaNadu" },
      { property: "og:site_name", content: "SewaNadu" },
      { property: "og:locale", content: "en_IN" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Public+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  const rootJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://sewanadu.in/#website",
        "url": "https://sewanadu.in",
        "name": "SewaNadu",
        "description": "Indian Citizen e-Services and Statutory Public Directory",
        "inLanguage": ["en", "hi", "ta", "te", "bn", "mr", "gu", "kn", "ml", "pa", "or"],
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://sewanadu.in/?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": "https://sewanadu.in/#organization",
        "name": "SewaNadu Citizen Information Forum",
        "url": "https://sewanadu.in",
        "logo": {
          "@type": "ImageObject",
          "url": "https://sewanadu.in/pwa-512x512.png",
          "width": 512,
          "height": 512,
        },
        "image": "https://sewanadu.in/og-image.png",
        "description": "Independent citizen-centric digital public goods directory providing verified operational guidelines for Indian Central and State government services.",
      },
      {
        "@type": "WebApplication",
        "@id": "https://sewanadu.in/#webapp",
        "name": "SewaNadu e-Service Navigator",
        "url": "https://sewanadu.in",
        "applicationCategory": "GovernmentApplication",
        "operatingSystem": "All",
        "description": "Browse Indian central and state e-services, document checklists, statutory RTSA timelines, RTI drafts, and civic grievance portals.",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "INR",
        },
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {VALID_ADSENSE_PUB_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(VALID_ADSENSE_PUB_ID)}`}
            crossOrigin="anonymous"
            data-sewanadu-adsense="true"
          />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootJsonLd) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    registerSewaNaduServiceWorker();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <Outlet />
          <SiteTranslator />
          <OfflineIndicator />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
