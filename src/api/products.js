import { apiRequest } from "./client";

export async function getMarketplaceProducts() {
    const products = await apiRequest("/api/products");

    return products.map(product => ({
        ...product,
        image: product.imageUrl,
        shop: product.shopName,
        shopId: String(product.sellerId),
        desc: product.description,
        location: product.pickupLocation
    }));
}

export async function createProduct(product) {
    return apiRequest("/api/products", {
        method: "POST",
        body: JSON.stringify(product)
    });
}
export async function getMyProducts() {
    const products = await apiRequest("/api/products/my-products");

    return products.map(product => ({
        ...product,
        image: product.imageUrl,
        shop: product.shopName,
        shopId: String(product.sellerId),
        desc: product.description,
        location: product.pickupLocation
    }));
}