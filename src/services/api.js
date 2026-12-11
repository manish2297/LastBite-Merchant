// LastBite Merchant API Service
// Connecting to local LastBiteBackend

export const API_KEY = 'your_super_secret_random_string_12345';

const ENDPOINTS = [
  'https://lastbitebackend.fly.dev/api',
  'http://localhost:3000/api',
  'http://10.0.2.2:3000/api',
  'http://192.168.137.92:3000/api',
];

let cachedWorkingUrl = null;

async function getWorkingBaseUrl() {
  if (cachedWorkingUrl) return cachedWorkingUrl;

  for (const url of ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${url}/drops`, {
        headers: { 'x-api-key': API_KEY },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        cachedWorkingUrl = url;
        console.log(`[Merchant API] Successfully connected to backend at: ${url}`);
        return url;
      }
    } catch {
      // try next candidate
    }
  }

  return ENDPOINTS[0];
}

/**
 * Publish a flash drop to the backend SQLite database
 */
export async function publishDropToBackend(dropData) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/drops`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        storeName: dropData.storeName || 'City Centre Bakehouse',
        address: dropData.address || 'Shoppers Alley, City Centre, Durgapur',
        latitude: dropData.latitude || 23.54,
        longitude: dropData.longitude || 87.29,
        itemTitle: dropData.itemTitle,
        originalPrice: Number(dropData.originalPrice),
        discountedPrice: Number(dropData.discountedPrice),
        quantityLeft: Number(dropData.quantityLeft),
        category: dropData.category,
        targetTime: dropData.targetTime || null,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Failed to publish drop: ${response.status} ${errText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error in publishDropToBackend:', error);
    throw error;
  }
}

/**
 * Fetch all active drops from the backend
 */
export async function fetchDropsFromBackend() {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/drops`, {
      headers: {
        'x-api-key': API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch drops: ${response.status}`);
    }

    const data = await response.json();
    return data.map(item => ({
      id: `backend_${item.Id}`,
      backendId: item.Id,
      storeName: item.StoreName,
      address: item.Address || 'Shoppers Alley, City Centre, Durgapur',
      itemTitle: item.ItemTitle,
      subtitle: 'Fresh evening surplus box',
      originalPrice: item.OriginalPrice,
      discountedPrice: item.DiscountedPrice,
      quantityLeft: item.QuantityLeft,
      pickupWindow: 'Today evening',
      category: item.Category || 'Bakery',
      foodEmoji: item.Category === 'Bakery' ? '🥐' : item.Category === 'Veg' ? '🥗' : '🍱',
      rating: 4.9,
    }));
  } catch (error) {
    console.warn('API Error in fetchDropsFromBackend:', error.message);
    return null;
  }
}

/**
 * Update stock count for a backend drop
 */
export async function updateDropStockInBackend(backendId, quantityLeft) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/drops/${backendId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({ quantityLeft }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update stock: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('API Error in updateDropStockInBackend:', error.message);
  }
}
