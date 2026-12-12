/**
 * Base async mock API client designed for future REST API swap-in.
 * Reads optional VITE_API_BASE_URL and simulates realistic non-blocking
 * micro-latencies so loading skeletons and async flows behave authentically.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env?.VITE_API_BASE_URL || 'https://api.example.com/v1',
  useMock: import.meta.env?.VITE_ENABLE_MOCK_API !== 'false',
};

export async function simulateAsync(fn, delayMs = 120) {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return fn();
}
