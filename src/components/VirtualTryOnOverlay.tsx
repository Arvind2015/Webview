import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

interface Props {
  url: string;
  brandColor: string;
  onClose: () => void;
}

interface ProductInfo {
  imageUrl: string;
  title: string;
}

function getOrigin(url: string): string {
  const match = url.match(/^(https?:\/\/[^/]+)/i);
  return match ? match[1] : '';
}

function getHostname(url: string): string {
  const match = url.match(/^https?:\/\/([^/:]+)/i);
  return match ? match[1].toLowerCase() : '';
}

// Sites that need allorigins proxy to bypass bot protection
const SITES_NEEDING_PROXY = ['zara.com'];

// ASOS blocks all fetches — extract info from URL structure instead
const ASOS_URL_REGEX = /asos\.com\/([^/]+)\/([^/]+)\/prd\/(\d+)/i;

function needsProxy(url: string): boolean {
  const hostname = getHostname(url);
  return SITES_NEEDING_PROXY.some(site => hostname.includes(site));
}

function isAsos(url: string): boolean {
  return url.toLowerCase().includes('asos.com');
}

function parseAsosUrl(url: string): ProductInfo | null {
  const match = url.match(ASOS_URL_REGEX);
  if (!match) {
    return null;
  }
  const [, , slug, productId] = match;
  const colourMatch = url.match(/colourWayId-(\d+)/i);
  const imageId = colourMatch ? colourMatch[1] : productId;
  const imageUrl = `https://images.asos-media.com/products/${slug}/${imageId}-1-?$n_640w$`;
  const title = slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c: string) => c.toUpperCase());
  return {imageUrl, title};
}

function normalizeImageUrl(url: string): string {
  let normalized = url.trim();
  if (normalized.startsWith('//')) {
    normalized = 'https:' + normalized;
  } else if (normalized.startsWith('http://')) {
    normalized = normalized.replace('http://', 'https://');
  }
  return normalized;
}

function findProductInJsonLd(data: any): any {
  if (!data) {
    return null;
  }
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = findProductInJsonLd(item);
      if (found) {
        return found;
      }
    }
    return null;
  }
  const type = data['@type'];
  if (
    type === 'Product' ||
    (Array.isArray(type) && type.includes('Product'))
  ) {
    return data;
  }
  if (data['@graph']) {
    return findProductInJsonLd(data['@graph']);
  }
  return null;
}

function extractJsonLdImage(product: any): string | null {
  let url = null;
  if (!product.image) {
    if (!product.images) {
      return null;
    }
    const imgs = product.images;
    url = Array.isArray(imgs) ? imgs[0] : imgs;
  } else if (typeof product.image === 'string') {
    url = product.image;
  } else if (Array.isArray(product.image)) {
    const first = product.image[0];
    url =
      typeof first === 'string'
        ? first
        : first?.url || first?.contentUrl || null;
  } else if (typeof product.image === 'object') {
    url = product.image.url || product.image.contentUrl || null;
  }
  return url ? normalizeImageUrl(url) : null;
}

function extractMetaContent(html: string, property: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']`,
      'i',
    ),
    new RegExp(
      `<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`,
      'i',
    ),
    new RegExp(
      `<meta[^>]*name=["']${property}["'][^>]*content=["']([^"']*)["']`,
      'i',
    ),
    new RegExp(
      `<meta[^>]*content=["']([^"']*)["'][^>]*name=["']${property}["']`,
      'i',
    ),
  ];
  for (const regex of patterns) {
    const match = html.match(regex);
    if (match) {
      return match[1];
    }
  }
  return null;
}

function cleanProductName(name: string): string {
  const suffixes = [
    / \| .*$/i,
    / - (?:ASOS|Zara|H&M|M&S|Marks|Boohoo).*$/i,
  ];
  let cleaned = name;
  for (const suffix of suffixes) {
    cleaned = cleaned.replace(suffix, '');
  }
  return cleaned.trim();
}

async function extractProductFromHtml(
  html: string,
): Promise<ProductInfo | null> {
  let imageUrl: string | null = null;
  let title: string | null = null;

  // 1. Try JSON-LD structured data
  const scriptRegex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1]);
      const product = findProductInJsonLd(data);
      if (product) {
        imageUrl = extractJsonLdImage(product);
        title = product.name || null;
        if (imageUrl) {
          break;
        }
      }
    } catch {}
  }

  // 2. Fill gaps with Open Graph meta tags
  if (!imageUrl) {
    const ogImage = extractMetaContent(html, 'og:image');
    if (ogImage) {
      imageUrl = normalizeImageUrl(ogImage);
    }
  }
  if (!title) {
    title =
      extractMetaContent(html, 'og:title') ||
      extractMetaContent(html, 'twitter:title');
    if (!title) {
      const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
      if (titleMatch) {
        title = titleMatch[1].trim();
      }
    }
  }

  if (!imageUrl) {
    return null;
  }

  return {
    imageUrl,
    title: title ? cleanProductName(title) : '',
  };
}

async function extractProduct(url: string): Promise<ProductInfo | null> {
  console.log('[VirtualTryOn] Extracting from URL:', url);

  // ASOS: parse URL directly (blocks all server-side fetches)
  if (isAsos(url)) {
    console.log('[VirtualTryOn] ASOS detected, parsing URL');
    const result = parseAsosUrl(url);
    console.log('[VirtualTryOn] ASOS result:', JSON.stringify(result));
    return result;
  }

  try {
    let html: string;
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      Accept:
        'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    };

    if (needsProxy(url)) {
      console.log('[VirtualTryOn] Using allorigins proxy');
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      console.log('[VirtualTryOn] Proxy response status:', response.status);
      if (!response.ok) {
        throw new Error(`Proxy fetch failed: ${response.status}`);
      }
      html = await response.text();
    } else {
      console.log('[VirtualTryOn] Direct fetch');
      const response = await fetch(url, {headers, redirect: 'follow'});
      console.log('[VirtualTryOn] Response status:', response.status);
      if (!response.ok) {
        throw new Error(`Fetch failed: ${response.status}`);
      }
      html = await response.text();
    }

    console.log('[VirtualTryOn] HTML length:', html.length);
    console.log('[VirtualTryOn] Has og:image:', html.includes('og:image'));
    console.log('[VirtualTryOn] Has JSON-LD:', html.includes('application/ld+json'));
    const result = await extractProductFromHtml(html);
    console.log('[VirtualTryOn] Extraction result:', JSON.stringify(result));
    return result;
  } catch (error) {
    console.log('[VirtualTryOn] Fetch error:', error);
    return null;
  }
}

const VirtualTryOnOverlay: React.FC<Props> = ({url, brandColor, onClose}) => {
  const [product, setProduct] = useState<ProductInfo | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const result = await extractProduct(url);

      if (cancelled) {
        return;
      }
      if (result) {
        setProduct(result);
      } else {
        setError(true);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Virtual Try On</Text>
        <View style={styles.closePlaceholder} />
      </View>

      <View style={styles.content}>
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={brandColor} />
            <Text style={styles.loadingText}>Extracting product image...</Text>
          </View>
        )}

        {product && (
          <View style={styles.productContainer}>
            <Image
              source={{
                uri: product.imageUrl,
                headers: {
                  'User-Agent':
                    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
                  Referer: getOrigin(url) + '/',
                },
              }}
              style={styles.productImage}
              resizeMode="contain"
            />
            {product.title ? (
              <Text style={styles.productTitle} numberOfLines={2}>
                {product.title}
              </Text>
            ) : null}
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              Could not extract product image from this page.
            </Text>
            <Text style={styles.errorHint}>
              Try navigating to a specific product page first.
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  closePlaceholder: {
    width: 36,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  productContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: '90%',
    height: '70%',
  },
  productTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  errorContainer: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#CC0000',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
  },
});

export default VirtualTryOnOverlay;
