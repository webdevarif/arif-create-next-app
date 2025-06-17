// data.ts
import LOGO from './assets/images/woodenheart-logo.svg';

export interface Logo {
    url: string;
    alt: string;
    image: string;
}

export interface NavigationItem {
    label: string;
    handle: string;
    url: string;
}

export interface Data {
    logo: Logo;
    navigation: NavigationItem[];
}

export const data: Data = {
    logo: { url: "/", alt: "Logo", image: LOGO.src },
    navigation: [
        { label: "Home", handle: "home", url: "/" },
        { label: "Ons Verhaal", handle: "about-us", url: "/about-us" },
        { label: "Visie & Aanpak", handle: "visie-anpak", url: "/" },
        { label: "Team", handle: "team", url: "/team" },
        { label: "Jobs", handle: "jobs", url: "/jobs" },
        { label: "Blogs", handle: "blogs", url: "/blogs" },
        { label: "Contact", handle: "contact", url: "/contact" }
    ]
};
