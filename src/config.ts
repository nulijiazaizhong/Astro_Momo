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
    // —— 车队入口 ——
    {
        name: '晚安',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/b_aba524cdb5fa5660ac828b373b6e73e8.jpg',
        url: 'https://www.goodnightan.com',
        description: '啥都会一点的鼠鼠' // One-line description; empty string if not needed
    },
    {
        name: '夜安车队引导页',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/team-logo.jpg',
        url: 'https://yean.team/',
        description: '夜安车队的所有入口都在这里'
    },
    {
        name: '夜安车队博客',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/team-logo.jpg',
        url: 'https://blog.yean.team',
        description: '车队博客主页'
    },
    {
        name: '中国夜安车队文档库',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/yean-pan.png',
        url: 'https://docs.yean.team',
        description: '车队专用网盘'
    },
    {
        name: 'TruckersMP',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/TruckersMP-logo.png',
        url: 'https://truckersmp.com/vtc/73702',
        description: '车队在 TruckersMP 的主页'
    },
    {
        name: 'QQ 群',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/QQ.png',
        url: 'http://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=zIvBSvLDRr4MvqFSHcioDwS090ljUYHT&authKey=THHoVVpDZWHfnpZoNf57rDWzwrXmTWtnlN70ljCM6cG9eZ5KTIJcTxrvc7%2B7YdVI&noverify=0&group_code=793752494',
        description: '扫码加入车队 QQ 群（793752494）'
    },
    {
        name: 'KOOK',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/kook.png',
        url: 'https://kook.vip/MYHo3p',
        description: '车队 KOOK 语音频道'
    },
    {
        name: 'bilibili',
        avatar: '',
        url: 'https://space.bilibili.com/3546859574397164',
        description: '车队 bilibili 主页'
    },
    {
        name: '抖音',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/douyin.png',
        url: 'https://www.douyin.com/user/MS4wLjABAAAA8NO4uQlBfZmboh-dXlbOTEKssNhQIXPDEbG-MAyQCfSsBdrnnizlF3HG-fAAZ4as?from_tab_name=main',
        description: '车队抖音主页'
    },
    {
        name: '快手',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/kuaishou.png',
        url: 'https://www.kuaishou.com/profile/3x2gucbvyvfpmiu',
        description: '车队快手主页'
    },
    // —— 官方站点 ——
    {
        name: 'scs blog',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/SCS_Software_logo.png',
        url: 'https://blog.scssoft.com/',
        description: 'SCS 的官方博客'
    },
    {
        name: 'SCS Software 论坛',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/SCS_Software_logo.png',
        url: 'https://forum.scssoft.com/',
        description: 'SCS 官方论坛'
    },
    {
        name: 'WORLD OF TRUCKS',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/WORLD%20OF%20TRUCKS.png',
        url: 'https://www.worldoftrucks.com/',
        description: '卡车世界外部任务官网'
    },
    // —— MOD 与工具 ——
    {
        name: 'Promods',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/promods_512px.png',
        url: 'https://promods.net/',
        description: '较为出名的 mod 官网'
    },
    {
        name: 'ETS2.LT',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/favicon-ets2.lt-2-192x192.jpg',
        url: 'https://ets2.lt/',
        description: '国外 mod 整合平台'
    },
    {
        name: 'stmods.org',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/stmods.png',
        url: 'https://stmods.org/euro_truck_simulator_2/',
        description: '国外 mod 整合平台'
    },
    {
        name: 'GUMROAD',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/GUMROAD.png',
        url: 'https://gumroad.com/',
        description: '付费 mod 整合平台'
    },
    {
        name: 'Project Next-Gen',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/Project-Next-Gen.jpg',
        url: 'https://www.facebook.com/DamianSVW/',
        description: 'PNG 画质 mod 官方地址'
    },
    {
        name: 'truck-tools',
        avatar: '',
        url: 'https://github.com/CoffeSiberian/truck-tools',
        description: '最新的欧卡 / 美卡修改器（tags 版本）'
    },
    {
        name: 'F-MOD',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/FMOD.png',
        url: 'https://github.com/Baldywaldy09/ts-fmod-plugin-v2',
        description: '声浪、语音导航修改程序'
    },
    {
        name: 'ETS2Lane-Assist',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/ETS2LA.png',
        url: 'https://github.com/ETS2LA/Euro-Truck-Simulator-2-Lane-Assist',
        description: '欧卡的辅助驾驶程序'
    },
    {
        name: 'Project-ALM',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/Project-ALM.png',
        url: 'https://discord.com/channels/737213060233822269/832946098372476959',
        description: '简易车辆代码添加 / 修改工具'
    },
    // —— 外部任务与插件 ——
    {
        name: 'DBus World',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/DBus-World.png',
        url: 'https://dbusworld.com/',
        description: '欧卡大巴插件（TMP 可用）'
    },
    {
        name: 'TrucksBook',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/TrucksBook.png',
        url: 'https://trucksbook.eu/',
        description: '外部任务公司'
    },
    {
        name: 'TAA 作者主页',
        avatar: 'https://tuchuang.goodnightan.com/PicGo/TAA.png',
        url: 'https://www.patreon.com/SnowyMoon_io',
        description: 'TAA 插件作者主页（赞助地址）'
    }
]