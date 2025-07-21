const baseMetadata = {
  siteName:
    "Nipun Bebsa | a Quickier Courier Management System",
  defaultDescription:
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  defaultImage: {
    url: "/images/share.png",
    width: 1600,
    height: 900,
    alt: "Nipun Bebsa",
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
    "Nipun Bebsa | a Quickier Courier Management System",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
    true
  ),
  aboutUs: createPageMetadata(
    "About Us | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  settings: createPageMetadata(
    "Settings | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  features: createPageMetadata(
    "Features | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  dashboard: createPageMetadata(
    "Dashboard | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  stores: createPageMetadata(
    "Stores | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  pricing: createPageMetadata(
    "Pricing | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
  management: createPageMetadata(
    "Management | Nipun Bebsa",
    "Nipun Bebsa is a better, quicker courier management system. We offer same day delivery, next day delivery, and international delivery. We are a trusted courier service that delivers to over 200 countries.",
  ),
}; 