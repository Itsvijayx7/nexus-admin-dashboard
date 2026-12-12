import { simulateAsync } from './apiClient';
import { INITIAL_PRODUCTS, deriveProductStatus } from '../data/mockProducts';
import { readStorage, writeStorage, STORAGE_KEYS } from '../utils/storage';
import { createProductImageDataUri } from '../assets/visuals';

export function getSeededProducts() {
  return readStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
}

export async function fetchProducts() {
  return simulateAsync(() => getSeededProducts(), 90);
}

export async function createProduct(payload, currentProducts) {
  return simulateAsync(() => {
    const id = `PRD-${2001 + currentProducts.length + Math.floor(Math.random() * 80)}`;
    const price = Number(payload.price);
    const stock = Number(payload.stock);
    const newProduct = {
      id,
      sku: `NX-${payload.category.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
      name: payload.name.trim(),
      category: payload.category,
      brand: payload.brand.trim(),
      price,
      stock,
      sales: Number(payload.sales) || 0,
      revenue: price * (Number(payload.sales) || 0),
      status: deriveProductStatus(stock),
      rating: 4.8,
      description:
        payload.description?.trim() ||
        `${payload.brand} ${payload.name} enterprise edition.`,
      image:
        payload.image?.trim() ||
        createProductImageDataUri(payload.name, payload.category, currentProducts.length),
      createdAt: new Date().toISOString(),
    };
    const updated = [newProduct, ...currentProducts];
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return newProduct;
  }, 110);
}

export async function updateProduct(id, updates, currentProducts) {
  return simulateAsync(() => {
    let updatedProduct = null;
    const nextList = currentProducts.map((product) => {
      if (product.id !== id) return product;
      const nextStock =
        updates.stock !== undefined ? Number(updates.stock) : product.stock;
      const nextPrice =
        updates.price !== undefined ? Number(updates.price) : product.price;
      const nextCategory = updates.category || product.category;
      const nextName = updates.name || product.name;
      updatedProduct = {
        ...product,
        ...updates,
        price: nextPrice,
        stock: nextStock,
        status: updates.status || deriveProductStatus(nextStock),
        revenue: nextPrice * product.sales,
        image:
          updates.image?.trim() ||
          (updates.category && updates.category !== product.category
            ? createProductImageDataUri(nextName, nextCategory, 1)
            : product.image),
      };
      return updatedProduct;
    });
    writeStorage(STORAGE_KEYS.PRODUCTS, nextList);
    return updatedProduct;
  }, 100);
}

export async function deleteProduct(id, currentProducts) {
  return simulateAsync(() => {
    const nextList = currentProducts.filter((p) => p.id !== id);
    writeStorage(STORAGE_KEYS.PRODUCTS, nextList);
    return id;
  }, 90);
}
