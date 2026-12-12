import { subDays } from 'date-fns';
import { createProductImageDataUri } from '../assets/visuals';

const NOW = new Date();

const RAW_PRODUCTS = [
  { name: 'Nexus Studio Display 32" 6K', category: 'Electronics', brand: 'Nexus Hardware', price: 1599, stock: 28, sales: 142 },
  { name: 'Keychron Q1 Pro Mechanical', category: 'Accessories', brand: 'Keychron', price: 199, stock: 64, sales: 418 },
  { name: 'Sony WH-1000XM5 ANC', category: 'Audio', brand: 'Sony', price: 379, stock: 41, sales: 356 },
  { name: 'CalDigit TS4 Thunderbolt 4 Dock', category: 'Accessories', brand: 'CalDigit', price: 399, stock: 12, sales: 289 },
  { name: 'Nexus Enterprise Analytics Suite', category: 'Software', brand: 'Nexus Cloud', price: 249, stock: 999, sales: 512 },
  { name: 'Apple Watch Ultra Titanium', category: 'Wearables', brand: 'Apple', price: 799, stock: 19, sales: 194 },
  { name: 'Herman Miller Embody Chair', category: 'Workspace', brand: 'Herman Miller', price: 1695, stock: 7, sales: 86 },
  { name: 'Logitech MX Master 3S', category: 'Accessories', brand: 'Logitech', price: 99, stock: 112, sales: 640 },
  { name: 'Dell UltraSharp 27" 4K USB-C', category: 'Electronics', brand: 'Dell', price: 629, stock: 34, sales: 228 },
  { name: 'Bose QuietComfort Ultra Buds', category: 'Audio', brand: 'Bose', price: 299, stock: 53, sales: 274 },
  { name: 'Uplift V2 Standing Desk Frame', category: 'Workspace', brand: 'Uplift', price: 749, stock: 16, sales: 131 },
  { name: 'Garmin Fenix 8 Solar GPS', category: 'Wearables', brand: 'Garmin', price: 999, stock: 9, sales: 112 },
  { name: 'Linear Team Workspace Annual', category: 'Software', brand: 'Linear', price: 144, stock: 999, sales: 390 },
  { name: 'Shure MV7+ Podcast Mic', category: 'Audio', brand: 'Shure', price: 279, stock: 27, sales: 215 },
  { name: 'Elgato Stream Deck MK.2', category: 'Accessories', brand: 'Elgato', price: 149, stock: 44, sales: 308 },
  { name: 'MacBook Pro 16" M4 Max Dock Kit', category: 'Electronics', brand: 'Apple', price: 449, stock: 0, sales: 164 },
  { name: 'Oura Ring Gen 4 Horizon', category: 'Wearables', brand: 'Oura', price: 349, stock: 31, sales: 243 },
  { name: 'BenQ ScreenBar Halo Monitor Light', category: 'Workspace', brand: 'BenQ', price: 169, stock: 58, sales: 372 },
  { name: 'Figma Organization Seat Pack', category: 'Software', brand: 'Figma', price: 540, stock: 999, sales: 219 },
  { name: 'Sonos Era 300 Spatial Speaker', category: 'Audio', brand: 'Sonos', price: 449, stock: 14, sales: 176 },
  { name: 'Anker Prime 250W GaN Charger', category: 'Accessories', brand: 'Anker', price: 129, stock: 85, sales: 492 },
  { name: 'LG DualUp Ergo 28" Monitor', category: 'Electronics', brand: 'LG', price: 699, stock: 11, sales: 148 },
  { name: 'Grovemade Walnut Desk Shelf', category: 'Workspace', brand: 'Grovemade', price: 260, stock: 23, sales: 204 },
  { name: 'Whoop 4.0 Pro Telemetry Band', category: 'Wearables', brand: 'Whoop', price: 239, stock: 0, sales: 185 },
  { name: 'Raycast Pro + AI Team License', category: 'Software', brand: 'Raycast', price: 120, stock: 999, sales: 465 },
  { name: 'Sennheiser Momentum 4 Wireless', category: 'Audio', brand: 'Sennheiser', price: 349, stock: 29, sales: 198 },
  { name: 'Twelve South HiRise 3 Deluxe', category: 'Accessories', brand: 'Twelve South', price: 149, stock: 37, sales: 251 },
  { name: 'ASUS ProArt 32" OLED Reference', category: 'Electronics', brand: 'ASUS', price: 2199, stock: 5, sales: 62 },
  { name: 'Steelcase Leap V2 Task Chair', category: 'Workspace', brand: 'Steelcase', price: 1299, stock: 8, sales: 94 },
  { name: 'Samsung Galaxy Watch Ultra', category: 'Wearables', brand: 'Samsung', price: 649, stock: 21, sales: 157 },
  { name: '1Password Business Vault (10x)', category: 'Software', brand: '1Password', price: 799, stock: 999, sales: 184 },
  { name: 'Audio-Technica ATH-M50xBT2', category: 'Audio', brand: 'Audio-Technica', price: 199, stock: 46, sales: 289 },
  { name: 'Nomad Base One Max MagSafe', category: 'Accessories', brand: 'Nomad', price: 179, stock: 33, sales: 221 },
  { name: 'Insta360 Link 2 4K AI Webcam', category: 'Electronics', brand: 'Insta360', price: 199, stock: 25, sales: 314 },
  { name: 'Fully Jarvis Bamboo Desk Top', category: 'Workspace', brand: 'Fully', price: 589, stock: 0, sales: 118 },
  { name: 'Withings ScanWatch Nova', category: 'Wearables', brand: 'Withings', price: 599, stock: 13, sales: 109 },
  { name: 'Vercel Pro Deployment Add-on', category: 'Software', brand: 'Vercel', price: 240, stock: 999, sales: 337 },
  { name: 'Rodecaster Duo Audio Console', category: 'Audio', brand: 'Rode', price: 499, stock: 9, sales: 126 },
  { name: 'Satechi Aluminum USB-C Hub', category: 'Accessories', brand: 'Satechi', price: 89, stock: 92, sales: 448 },
  { name: 'Apple Studio Display Nano-Texture', category: 'Electronics', brand: 'Apple', price: 1899, stock: 6, sales: 89 },
  { name: 'Oakywood Felt Desk Pad XL', category: 'Workspace', brand: 'Oakywood', price: 85, stock: 74, sales: 396 },
  { name: 'Coros Pace 3 Sport Watch', category: 'Wearables', brand: 'Coros', price: 229, stock: 38, sales: 168 },
  { name: 'Datadog APM Starter Bundle', category: 'Software', brand: 'Datadog', price: 420, stock: 999, sales: 145 },
  { name: 'Kef LSX II LT Desktop Monitors', category: 'Audio', brand: 'KEF', price: 999, stock: 10, sales: 77 },
];

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Audio',
  'Wearables',
  'Accessories',
  'Software',
  'Workspace',
];

export function deriveProductStatus(stock) {
  const qty = Number(stock) || 0;
  if (qty <= 0) return 'Out of Stock';
  if (qty <= 15) return 'Low Stock';
  return 'In Stock';
}

export const INITIAL_PRODUCTS = RAW_PRODUCTS.map((item, idx) => {
  const num = idx + 1;
  const id = `PRD-${String(2000 + num)}`;
  const status = deriveProductStatus(item.stock);
  const createdDaysAgo = 15 + ((idx * 9) % 310);

  return {
    id,
    sku: `NX-${item.category.slice(0, 3).toUpperCase()}-${String(100 + num)}`,
    name: item.name,
    category: item.category,
    brand: item.brand,
    price: item.price,
    stock: item.stock,
    sales: item.sales,
    revenue: item.price * item.sales,
    status,
    rating: Number((4.3 + ((idx * 7) % 7) * 0.1).toFixed(1)),
    description: `${item.brand} ${item.name} engineered for modern enterprise teams and high-throughput studio workflows.`,
    image: createProductImageDataUri(item.name, item.category, idx),
    createdAt: subDays(NOW, createdDaysAgo).toISOString(),
  };
});
