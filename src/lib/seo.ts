const baseMetadata = {
  siteName:
    "Fast Courier | a Quickier Courier Management System",
  defaultDescription:
    "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  defaultImage: {
    url: "/images/share.png",
    width: 1600,
    height: 900,
    alt: "Fast Courier",
  },
};

const createPageMetadata = (
  pageName: string,
  description: string = baseMetadata.defaultDescription,
  isHome: boolean = false
) => ({
  title: isHome
    ? `${baseMetadata.siteName} | ${pageName}`
    : `${pageName} | ${baseMetadata.siteName}`,
  description,
  openGraph: {
    title: isHome
      ? `${baseMetadata.siteName} | ${pageName}`
      : `${pageName} | ${baseMetadata.siteName}`,
    description,
    images: [baseMetadata.defaultImage],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: isHome
      ? `${baseMetadata.siteName} | ${pageName}`
      : `${pageName} | ${baseMetadata.siteName}`,
    description,
    images: [baseMetadata.defaultImage.url],
  },
});

export const allPagesMetadata = {
  home: createPageMetadata(
    "Fast Courier | a Quickier Courier Management System",
    "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
    true
  ),
  dashboard: createPageMetadata(
    "Dashboard | Fast Courier",
    "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  stores: createPageMetadata(
    "Stores | Fast Courier",
    "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  pricing: createPageMetadata(
    "Pricing | Fast Courier",
    "Fast Courier is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
}; 