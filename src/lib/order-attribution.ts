/**
 * Order Attribution Utility
 * Mimics WooCommerce's OrderAttributionMeta trait functionality
 */

export interface AttributionData {
  source_type?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  user_agent?: string;
  ip_address?: string;
}

export interface DeviceInfo {
  device_type: 'Mobile' | 'Tablet' | 'Desktop';
  browser?: string;
  os?: string;
}

/**
 * Get device type based on user agent
 */
export function getDeviceType(userAgent?: string): DeviceInfo {
  if (!userAgent) {
    return { device_type: 'Desktop' };
  }

  const ua = userAgent.toLowerCase();
  
  // Mobile detection
  if (/mobile|android|iphone|ipad|phone|blackberry|opera mini|iemobile/i.test(ua)) {
    if (/tablet|ipad/i.test(ua)) {
      return { device_type: 'Tablet' };
    }
    return { device_type: 'Mobile' };
  }
  
  return { device_type: 'Desktop' };
}

/**
 * Get browser and OS information from user agent
 */
export function getBrowserAndOS(userAgent?: string): { browser?: string; os?: string } {
  if (!userAgent) return {};

  const ua = userAgent.toLowerCase();
  let browser = '';
  let os = '';

  // Browser detection
  if (ua.includes('chrome')) browser = 'Chrome';
  else if (ua.includes('firefox')) browser = 'Firefox';
  else if (ua.includes('safari')) browser = 'Safari';
  else if (ua.includes('edge')) browser = 'Edge';
  else if (ua.includes('opera')) browser = 'Opera';
  else if (ua.includes('msie') || ua.includes('trident')) browser = 'Internet Explorer';

  // OS detection
  if (ua.includes('windows')) os = 'Windows';
  else if (ua.includes('mac os')) os = 'macOS';
  else if (ua.includes('linux')) os = 'Linux';
  else if (ua.includes('android')) os = 'Android';
  else if (ua.includes('ios') || ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';

  return { browser, os };
}

/**
 * Determine source type based on UTM parameters and referrer
 */
export function getSourceType(data: AttributionData): string {
  // If UTM parameters are present, it's UTM
  if (data.utm_source || data.utm_medium || data.utm_campaign) {
    return 'utm';
  }

  // Check referrer for organic search
  if (data.referrer) {
    const referrer = data.referrer.toLowerCase();
    
    // Search engines
    if (referrer.includes('google.com') || 
        referrer.includes('bing.com') || 
        referrer.includes('yahoo.com') ||
        referrer.includes('duckduckgo.com') ||
        referrer.includes('baidu.com') ||
        referrer.includes('yandex.com')) {
      return 'organic';
    }
    
    // Social media
    if (referrer.includes('facebook.com') || 
        referrer.includes('twitter.com') || 
        referrer.includes('instagram.com') ||
        referrer.includes('linkedin.com') ||
        referrer.includes('youtube.com') ||
        referrer.includes('tiktok.com')) {
      return 'referral';
    }
    
    // Other external sites
    if (referrer.includes('http')) {
      return 'referral';
    }
  }

  // Default to typein (direct)
  return 'typein';
}

/**
 * Get origin label based on source type and source
 * Mimics WooCommerce's get_origin_label method
 */
export function getOriginLabel(sourceType: string, source: string, translated: boolean = true): string {
  let label = '';
  let formattedSource = '';

  switch (sourceType) {
    case 'utm':
      label = translated ? 'Source: %s' : 'Source: %s';
      break;
    case 'organic':
      label = translated ? 'Organic: %s' : 'Organic: %s';
      break;
    case 'referral':
      label = translated ? 'Referral: %s' : 'Referral: %s';
      break;
    case 'typein':
      formattedSource = translated ? 'Direct' : 'Direct';
      break;
    case 'mobile_app':
      formattedSource = translated ? 'Mobile app' : 'Mobile app';
      break;
    case 'admin':
      formattedSource = translated ? 'Web admin' : 'Web admin';
      break;
    default:
      formattedSource = translated ? 'Unknown' : 'Unknown';
      break;
  }

  // Format the source
  if (!formattedSource) {
    formattedSource = source.charAt(0).toUpperCase() + source.slice(1).toLowerCase();
    formattedSource = formattedSource.replace(/[()]/g, '').trim();
  }

  // If no label format, return the formatted source
  if (!label) {
    return formattedSource;
  }

  // Return formatted label with source
  return label.replace('%s', formattedSource);
}

/**
 * Process attribution data and return enhanced order data
 */
export function processOrderAttribution(data: AttributionData, request?: Request): AttributionData & { 
  origin: string; 
  device_type: string;
  browser?: string;
  os?: string;
} {
  // Get device information
  const deviceInfo = getDeviceType(data.user_agent);
  const browserOS = getBrowserAndOS(data.user_agent);
  
  // Determine source type
  const sourceType = getSourceType(data);
  
  // Get the source (prefer utm_source, fallback to referrer domain)
  let source = data.utm_source || '';
  if (!source && data.referrer) {
    try {
      const url = new URL(data.referrer);
      source = url.hostname;
    } catch {
      source = data.referrer;
    }
  }
  
  // Generate origin label
  const origin = getOriginLabel(sourceType, source);
  
  // Get IP address from request if not provided
  let ipAddress = data.ip_address;
  if (!ipAddress && request) {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    ipAddress = forwarded?.split(',')[0] || realIP || 'unknown';
  }

  return {
    ...data,
    origin,
    device_type: deviceInfo.device_type,
    browser: browserOS.browser,
    os: browserOS.os,
    ip_address: ipAddress,
    source_type: sourceType,
  };
} 