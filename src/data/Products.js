export const products = [
  { id: 1, name: "Human Hair Wig", price: 2500, category: "Hair", shop: "Reina's Shop", shopId: "reina", location: "Moi", stock: 5, featured: true, image: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=400", desc: "100% Human Hair, 22 inch, Black, Can be washed and straightened.", gallery: ["https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=400", "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400"] },
  { id: 2, name: "Acrylic Nails Set", price: 1200, category: "Nails", shop: "Reina's Shop", shopId: "reina", location: "Moi", stock: 3, featured: true, image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400", desc: "Full set Acrylic, Any design, Lasts 3 weeks.", gallery: ["https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400"] },
  { id: 3, name: "Crochet Top", price: 1500, category: "Crochet", shop: "Faith's Shop", shopId: "faith", location: "Moi", stock: 2, featured: false, image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400", desc: "Handmade Crochet Top, All sizes, All colors available on order.", gallery: ["https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400"] },
  { id: 4, name: "Ladies Wear Dress", price: 1800, category: "Wear", shop: "Mary's Shop", shopId: "mary", location: "Moi", stock: 0, featured: false, image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400", desc: "Elegant dress, S/M/L.", gallery: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400"] },
  { id: 5, name: "Vanity Mirror", price: 3500, category: "Mirrors", shop: "Faith's Shop", shopId: "faith", location: "Moi", stock: 4, featured: false, image: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=400", desc: "LED Vanity Mirror, USB powered, 3 light modes.", gallery: ["https://images.unsplash.com/photo-1618220179428-22790b461013?w=400"] },
  { id: 6, name: "Lip Gloss", price: 600, category: "Hair", shop: "Reina's Shop", shopId: "reina", location: "Moi", stock: 10, featured: false, image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400", desc: "Long lasting gloss, All shades.", gallery: ["https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400"] },
];

export const shops = [
  {
    id: "reina",
    name: "Reina's Shop",
    owner: "Reina",
    location: "Moi",
    categories: ["Hair", "Nails"],
    phone: "0712345678",
    cover: "https://picsum.photos/seed/reina/800/300",
    avatar: "https://picsum.photos/seed/reina-logo/200/200",
  },
  {
    id: "faith",
    name: "Faith's Shop",
    owner: "Faith",
    location: "Moi",
    categories: ["Crochet", "Mirrors"],
    phone: "0722345678",
    cover: "https://picsum.photos/seed/faith/800/300",
    avatar: "https://picsum.photos/seed/faith-logo/200/200",
  },
  {
    id: "mary",
    name: "Mary's Shop",
    owner: "Mary",
    location: "Moi",
    categories: ["Wear"],
    phone: "0732345678",
    cover: "https://picsum.photos/seed/mary/800/300",
    avatar: "https://picsum.photos/seed/mary-logo/200/200",
  },
];

// ===== SEED USERS =====
// RULE:
// - Customer: status = ACTIVE - No approval needed, can login + buy immediately
// - Seller: status = PENDING on signup, Admin changes to APPROVED - Only then can sell
// - Admin: status = ACTIVE - Always allowed

export const seedUsers = [
  {
    name: "Reina",
    email: "reina@test.com",
    password: "123456",
    role: "seller",
    status: "APPROVED",
    shopName: "Reina's Shop",
    shopId: "reina",
    shopCover: "https://picsum.photos/seed/reina/800/300",
    shopAvatar: "https://picsum.photos/seed/reina-logo/200/200",
    location: "Moi University",
    phone: "0712345678",
  },
  {
    name: "Faith",
    email: "faith@test.com",
    password: "123456",
    role: "seller",
    status: "APPROVED",
    shopName: "Faith's Shop",
    shopId: "faith",
    shopCover: "https://picsum.photos/seed/faith/800/300",
    shopAvatar: "https://picsum.photos/seed/faith-logo/200/200",
    location: "Moi University",
    phone: "0722345678",
  },
  {
    name: "Mary",
    email: "mary@test.com",
    password: "123456",
    role: "seller",
    status: "APPROVED",
    shopName: "Mary's Shop",
    shopId: "mary",
    shopCover: "https://picsum.photos/seed/mary/800/300",
    shopAvatar: "https://picsum.photos/seed/mary-logo/200/200",
    location: "Moi University",
    phone: "0732345678",
  },
  {
    name: "Admin",
    email: "admin@market.com",
    password: "admin123",
    role: "admin",
    status: "ACTIVE",
    shopName: "",
    shopId: "",
    location: "Moi University",
    phone: "0700000000",
  },
  {
    name: "Customer Faith",
    email: "customer@test.com",
    password: "123456",
    role: "customer",
    status: "ACTIVE",
    shopName: "",
    shopId: "",
    location: "Moi University",
    phone: "0744444444",
  },
];

export function runSeedUsers() {
  if (!import.meta.env.DEV || localStorage.getItem("ml_seeded_v3")) return;
  const existing = JSON.parse(localStorage.getItem("ml_users") || "[]");
  seedUsers.forEach((seed) => {
    if (!existing.find((u) => u.email === seed.email)) {
      existing.push(seed);
    }
  });
  localStorage.setItem("ml_users", JSON.stringify(existing));
  localStorage.setItem("ml_seeded_v3", "true");
  console.log("Demo accounts initialized:", existing.length);
}