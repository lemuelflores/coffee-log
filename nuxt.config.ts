import tailwindcss from "@tailwindcss/vite";
import { preset } from "./preset";

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: "2024-04-03",
  devtools: { enabled: true },

  typescript: {
    tsConfig: {
      exclude: ["../worker"],
    },
  },

  runtimeConfig: {
    public: {
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || "",
    },
  },

  app: {
    head: {
      title: "Coffee Log",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "description", content: "Track your coffee brewing journey" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "stylesheet", href: "/fonts/figtree/font.css" },
      ],
      htmlAttrs: {
        lang: "en",
        class: "antialiased",
      },
    },
  },
  css: ["~/assets/css/main.css"],

  modules: [
    "@vueuse/nuxt",
    "@primevue/nuxt-module",
    [
      "@vite-pwa/nuxt",
      {
        manifest: {
          name: "Coffee Log",
          short_name: "CoffeeLog",
          description: "Track your coffee brewing journey",
          theme_color: "#14b5eb",
          background_color: "#fcfbfd",
          display: "standalone",
          icons: [
            {
              src: "icons/icon-72x72.png",
              sizes: "72x72",
              type: "image/png",
            },
            {
              src: "icons/icon-96x96.png",
              sizes: "96x96",
              type: "image/png",
            },
            {
              src: "icons/icon-128x128.png",
              sizes: "128x128",
              type: "image/png",
            },
            {
              src: "icons/icon-144x144.png",
              sizes: "144x144",
              type: "image/png",
            },
            {
              src: "icons/icon-152x152.png",
              sizes: "152x152",
              type: "image/png",
            },
            {
              src: "icons/icon-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "icons/icon-384x384.png",
              sizes: "384x384",
              type: "image/png",
            },
            {
              src: "icons/icon-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
          ],
        },
        generateSW: {
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-cache",
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // <== 365 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      },
    ],
    "@pinia/nuxt",
    "nuxt-clarity-analytics",
    "nuxt-umami",
  ],

  vite: {
    plugins: [tailwindcss()],
    server: {
      proxy: {
        "/api": {
          target: process.env.CLOUDFLARE_WORKER_URL || "http://127.0.0.1:8787",
          changeOrigin: true,
        },
      },
    },
  },

  primevue: {
    options: {
      ripple: true,
      theme: {
        preset,
        options: {
          prefix: "p",
          darkModeSelector: false,
          cssLayer: {
            name: "primevue",
            order: "theme, base, primevue",
          },
        },
      },
    },
  },
});
