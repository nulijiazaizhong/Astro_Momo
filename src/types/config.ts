export type SiteConfig = {
    title: string;
    subTitle: string;
    description?: string | Record<string, string>;
    rootSiteUrl?: string;

    favicon: string;

    pageSize: number;
    toc: {
        enable: boolean;
        depth: number;
    };
    blogNavi: {
        enable: boolean;
    };
    /** 缺省视为开启：老配置文件没有这个字段时功能仍在，`enable: false` 才关闭 */
    share?: {
        enable: boolean;
        includeCover?: boolean;
    };
    externalLink?: {
        enable: boolean;
    };
    comments: {
        enable: boolean;
        platform: string;
        backendUrl: string;
    };
    theme: {
        AOS: boolean;
        LQIP: boolean;
        PhotoSwipe: boolean;
        readingProgress: boolean;
        imageCollage: {
            enable: boolean;
            maxColumns: number;
        };
        postCard: {
            imageMode: "top" | "background"; 
        };
        photoCover: {
            enable: boolean;
            image: string;
            mask: number;
        };
        overlayScrollbars: {
            enable: boolean;
            autoHide: "never" | "scroll" | "move" | "leave";
            size: number;
        };
    };
    expressiveCode: {
        enable: boolean;
        theme: string;
    };
}

export type ProfileConfig = {
    avatar: string;
    name: string;
    description: string;
    indexPage?: string;
    startYear: number;
    links?: {
        name: string;
        url: string;
        icon: string;
        color: string;
    }[];
}

export type LicenseConfig = {
	enable: boolean;
	name: string;
	url: string;
};