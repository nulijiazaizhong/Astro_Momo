export type CoverConfig = {
    title: {
        home: string;
        archive: string;
        about: string;
        friends: string;
    };
    subTitle: {
        home: string;
        archive: string;
        about: string;
        friends: string;
    };
}

export type I18nConfig = {
    defaultLanguage: string;
    supportedLanguages: string[];
    /** 按语言代码存放 Cover 文案；可以只保留实际启用的那几种语言 */
    translations: Record<string, { Cover: CoverConfig }>;
}
