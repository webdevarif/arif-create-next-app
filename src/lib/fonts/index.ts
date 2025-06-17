import localFont from 'next/font/local';
export const sofia_pro = localFont({
    src: [
        {
            path: './SofiaPro-ExtraLight.woff2',
            weight: '200',
            style: 'normal',
        },
        {
            path: './SofiaPro-ExtraLightItalic.woff2',
            weight: '200',
            style: 'italic',
        },

        {
            path: './SofiaPro-Light.woff2',
            weight: '300',
            style: 'normal',
        },
        {
            path: './SofiaPro-LightItalic.woff2',
            weight: '300',
            style: 'italic',
        },
        
        {
            path: './SofiaPro.woff2',
            weight: '400',
            style: 'normal',
        },
        {
            path: './SofiaPro-Italic.woff2',
            weight: '400',
            style: 'italic',
        },

        {
            path: './SofiaPro-Medium.woff2',
            weight: '500',
            style: 'normal',
        },
        {
            path: './SofiaPro-MediumItalic.woff2',
            weight: '500',
            style: 'italic',
        },

        {
            path: './SofiaPro-SemiBold.woff2',
            weight: '600',
            style: 'normal',
        },
        {
            path: './SofiaPro-SemiBoldItalic.woff2',
            weight: '600',
            style: 'italic',
        },

        {
            path: './SofiaPro-Bold.woff2',
            weight: '700',
            style: 'normal',
        },
        {
            path: './SofiaPro-BoldItalic.woff2',
            weight: '700',
            style: 'italic',
        },

        {
            path: './SofiaPro-Black.woff2',
            weight: '900',
            style: 'normal',
        },
        {
            path: './SofiaPro-BlackItalic.woff2',
            weight: '900',
            style: 'italic',
        },
    ],
    variable: '--font-sofia-pro',
});
