//data.ts

import { DASHBOARD } from "@/app/[locale]/lib/routes";
import { IconAuth2fa, IconBrandBlogger, IconBrandGooglePhotos, IconDashboard, IconLockSquareRounded, IconSquares, IconUsers } from "@tabler/icons-react";

export const generalMenu = [
    {
        label: "Dashboard",
        icon: IconDashboard,
        url: DASHBOARD
    },
    {
        label: "Media",
        icon: IconBrandGooglePhotos,
        url: DASHBOARD + "/media"
    },
    {
        label: "Pages",
        icon: IconSquares,
        url: DASHBOARD + "/pages"
    },
    {
        label: "Posts",
        icon: IconBrandBlogger,
        url: DASHBOARD + "/posts"
    },
    {
        label: "Settings",
        icon: IconUsers,
        url: DASHBOARD + "/settings"
    }
]

export const accountMenu = [
    {
        label: "Account Info",
        icon: IconDashboard,
        url: DASHBOARD + '/settings/account-information'
    },
    {
        label: "Two-step Verification",
        icon: IconAuth2fa,
        url: DASHBOARD + "/settings/two-step-verification"
    },
    {
        label: "Change Password",
        icon: IconLockSquareRounded,
        url: DASHBOARD + "/settings/change-password"
    }
]