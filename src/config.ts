import type {
    SiteConfig,
    ProfileConfig,
    LicenseConfig,
} from "./types/config"
import type { FriendLink } from "./types/friend"
import type { I18nConfig } from "./types/i18n"

export const siteConfig: SiteConfig = {
    title: "夜安车队", // Site title, used in the browser tab and in SEO
    subTitle: "Blog",
    // Fallback meta description / og:description; a per-language map keeps English pages from inheriting the Chinese text.
    description: {
        "zh-cn": "这里是夜安车队的引导页,本车队是由一群热爱欧洲卡车模拟2这款游戏和使用TruckersMP联机平台所创立的自由、松散的车队",
        en: "This is the landing page for the Ye'an Trucking Crew, a free and informal crew founded by a group of enthusiasts of the game “Euro Truck Simulator 2” and the TruckersMP online platform.",
    },
    rootSiteUrl: "https://clog.yean.team", // Root URL, used for absolute URLs in SEO and social sharing

    favicon: "/favicon/favicon.ico", // Favicon path, relative to the /public directory

    pageSize: 6, // Number of posts per page
    toc: {
        enable: true,
        depth: 3 // Max TOC depth (1 - 4)
    },
    blogNavi: {
        enable: true // Enable blog navigation in the article footer
    },
    share: {
        // Article footer share block: copy link / generate a share poster (QR code included).
        enable: true,
        // Whether the poster includes the article cover (falls back to a no-cover layout when unavailable)
        includeCover: true
    },
    externalLink: {
        // Show a confirmation dialog before leaving the site through an external link.
        // Links to subdomains of this site's own root domain (e.g. www.motues.top for momo.motues.top) are not intercepted.
        enable: true
    },
    comments: {
        enable: false,
        platform: "default", // Comment platform: "default" (Momo-backend) or "twikoo"
        backendUrl: "https://api-momo.motues.top" // Backend URL for comments
    },
    theme: {
        AOS: true, // Enable entrance animations (built in; key name kept for compatibility)
        LQIP: true, // Enable LQIP image placeholders
        PhotoSwipe: true, // Enable the image lightbox
        readingProgress: true, // Show the reading progress bar (2px) at the top of article pages
        imageCollage: {
            enable: true, // Merge consecutive images into a grid (collage)
            maxColumns: 4 // Max images per row in a collage (2 - 6); the actual number is chosen automatically
        },
        postCard: {
            imageMode: "top" // Cover mode of article cards: "top" = image above the content; "background" = image as the card background, fading out from right to left
        },
        photoCover: {
            enable: false, // Full-screen photo background on the home page; the title/subtitle return to the normal style on scroll
            image: "/cover.jpg", // Photo path: '/'-prefixed = /public, otherwise /src (e.g. assets/cover.jpg); the blurred placeholder is generated at build time
            mask: 0.5 // Black mask opacity over the photo (0 - 1), fading out on scroll
        },
        overlayScrollbars: {
            enable: true, // Replace the browser's scrollbar with OverlayScrollbars
            autoHide: "leave", // When to hide: "never"; "scroll" = unless scrolling; "move" = unless the pointer moves; "leave" = pointer leaves or idle
            size: 8 // Scrollbar thickness in pixels
        }
    },
    expressiveCode: {
        enable: true, // Enable Expressive Code; false falls back to plain code blocks (also in the CMS preview)
        theme: "one-dark-pro" // Shiki theme of code blocks, used for both light and dark mode
    }
}

export const profileConfig: ProfileConfig = {
    avatar: "assets/Motues.jpg", // Relative to /src; '/'-prefixed = /public
    name: "夜安车队", // Author name, used in the footer
    description: "这里是夜安车队的的博客，主要用来转载ETS2/ATS游戏相关的官方资讯", // Used in SEO
    indexPage: "https://www.yean.team", // Homepage, used in the footer and SEO
    startYear: 2026, // Year the site was created, used in the footer
}

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const i18nConfig: I18nConfig = {
    defaultLanguage: "zh-cn", // Default language of the site
    supportedLanguages: ["zh-cn"], // List of supported languages
    translations: { // Translation content for each supported language
        "zh-cn": {
            Cover: {
                title: {
                    home: "欢迎来到 夜安车队 的博客",
                    archive: "文章归档",
                    about: "关于",
                    friends: "友链",
                },
                subTitle: {
                    home: "生活多彩！",
                    archive: "共 {count} 篇文章", // {count} will be replaced with the total number of articles
                    about: "快乐的玩耍",
                    friends: "有趣的灵魂",
                }
            }
        }
    }
};

export const friendLinkConfig: FriendLink[] = [
    {
        name: '晚安',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/b_aba524cdb5fa5660ac828b373b6e73e8.jpg',
        url: 'https://www.goodnightan.com',
        description: '啥都会一点的鼠鼠' // One-line description; empty string if not needed
    },
    {
        name: 'TruckersMP',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/TruckersMP-logo.png',
        url: 'https://www.truckersmp.com',
        description: 'The largest Online Platform for ETS2 and ATS'
    },
    {
        name: 'Promods',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/promods_512px.png',
        url: 'https://promods.net',
        description: 'The largest multiplayer mod for ETS2 and ATS'
    }
]