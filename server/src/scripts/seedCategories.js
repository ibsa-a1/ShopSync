/**
 * seedCategories.js
 *
 * Run-once script. Connects to MongoDB and upserts starter categories.
 * Safe to re-run — uses updateOne with upsert: true so existing
 * categories are updated rather than duplicated.
 *
 * USAGE:
 *   cd server
 *   node src/scripts/seedCategories.js
 *
 * CUSTOMISING FOR A NEW CLIENT:
 *   Edit the `categories` array below to match the client's product types.
 *   Add as many categories as needed. Each keyword in the array is checked
 *   against the product name and description during classification.
 *   More specific keywords = more accurate classification.
 */

require("dotenv").config(); // loads server/.env
const mongoose = require("mongoose");
const Category = require("../models/Category");

// ── Category seed data ────────────────────────────────────────────
// Edit this array per client before running.
// slug must be lowercase, no spaces, URL-safe.
// keywords are matched case-insensitively against product name + description.
const categories = [
  {
    name: "Uncategorized",
    slug: "uncategorized",
    keywords: [], // intentionally empty — this is the fallback category
    icon: "📦",
    order: 999, // always last in lists
    active: true,
  },
  {
    name: "Footwear",
    slug: "footwear",
    keywords: [
      "shoe",
      "shoes",
      "sneaker",
      "sneakers",
      "boot",
      "boots",
      "sandal",
      "sandals",
      "heel",
      "heels",
      "loafer",
      "loafers",
      "slipper",
      "slippers",
      "trainer",
      "trainers",
      "runner",
      "runners",
      "flat",
      "flats",
      "mule",
      "mules",
      "wedge",
      "wedges",
    ],
    icon: "👟",
    order: 1,
    active: true,
  },
  {
    name: "Clothing",
    slug: "clothing",
    keywords: [
      "shirt",
      "shirts",
      "dress",
      "dresses",
      "trouser",
      "trousers",
      "jeans",
      "skirt",
      "skirts",
      "jacket",
      "jackets",
      "coat",
      "coats",
      "hoodie",
      "hoodies",
      "sweater",
      "sweaters",
      "blouse",
      "blouses",
      "suit",
      "suits",
      "shorts",
      "tshirt",
      "t-shirt",
      "top",
      "tops",
      "outfit",
      "wear",
      "clothing",
      "clothes",
      "apparel",
      "fabric",
      "linen",
      "cotton",
      "silk",
      "denim",
      "legging",
      "leggings",
    ],
    icon: "👗",
    order: 2,
    active: true,
  },
  {
    name: "Accessories",
    slug: "accessories",
    keywords: [
      "bag",
      "bags",
      "handbag",
      "handbags",
      "purse",
      "purses",
      "wallet",
      "wallets",
      "belt",
      "belts",
      "watch",
      "watches",
      "hat",
      "hats",
      "cap",
      "caps",
      "scarf",
      "scarves",
      "glove",
      "gloves",
      "sunglasses",
      "glasses",
      "jewellery",
      "jewelry",
      "necklace",
      "bracelet",
      "ring",
      "rings",
      "earring",
      "earrings",
      "accessory",
      "accessories",
      "keychain",
      "backpack",
      "clutch",
    ],
    icon: "👜",
    order: 3,
    active: true,
  },
  {
    name: "Electronics",
    slug: "electronics",
    keywords: [
      "phone",
      "phones",
      "mobile",
      "smartphone",
      "laptop",
      "laptops",
      "tablet",
      "tablets",
      "computer",
      "computers",
      "headphone",
      "headphones",
      "earphone",
      "earphones",
      "earbuds",
      "charger",
      "chargers",
      "cable",
      "cables",
      "speaker",
      "speakers",
      "camera",
      "cameras",
      "keyboard",
      "mouse",
      "monitor",
      "screen",
      "tv",
      "television",
      "electronic",
      "gadget",
      "gadgets",
      "device",
    ],
    icon: "📱",
    order: 4,
    active: true,
  },
  {
    name: "Beauty & Personal Care",
    slug: "beauty",
    keywords: [
      "perfume",
      "perfumes",
      "cologne",
      "fragrance",
      "cream",
      "creams",
      "lotion",
      "lotions",
      "lipstick",
      "makeup",
      "foundation",
      "powder",
      "mascara",
      "eyeliner",
      "blush",
      "serum",
      "moisturiser",
      "moisturizer",
      "skincare",
      "hair",
      "shampoo",
      "conditioner",
      "oil",
      "oils",
      "beauty",
      "cosmetic",
      "cosmetics",
      "soap",
      "body wash",
      "deodorant",
      "nail",
      "nails",
      "polish",
      "spa",
      "treatment",
    ],
    icon: "💄",
    order: 5,
    active: true,
  },
  {
    name: "Home & Living",
    slug: "home",
    keywords: [
      "furniture",
      "chair",
      "chairs",
      "table",
      "tables",
      "sofa",
      "sofas",
      "bed",
      "beds",
      "mattress",
      "pillow",
      "pillows",
      "curtain",
      "curtains",
      "rug",
      "rugs",
      "lamp",
      "lamps",
      "decoration",
      "decor",
      "vase",
      "kitchen",
      "cookware",
      "pot",
      "pots",
      "pan",
      "pans",
      "plate",
      "plates",
      "cup",
      "cups",
      "mug",
      "mugs",
      "storage",
      "organiser",
      "organizer",
      "shelf",
      "shelves",
      "home",
      "household",
      "living",
    ],
    icon: "🏠",
    order: 6,
    active: true,
  },
  {
    name: "Food & Drinks",
    slug: "food",
    keywords: [
      "food",
      "drink",
      "drinks",
      "juice",
      "coffee",
      "tea",
      "snack",
      "snacks",
      "chocolate",
      "candy",
      "sweet",
      "sweets",
      "cake",
      "cakes",
      "biscuit",
      "biscuits",
      "water",
      "beverage",
      "beverages",
      "organic",
      "natural",
      "honey",
      "spice",
      "spices",
      "sauce",
      "sauces",
      "oil",
      "grain",
      "flour",
      "rice",
      "pasta",
      "noodle",
      "noodles",
    ],
    icon: "🍫",
    order: 7,
    active: true,
  },
  {
    name: "Sports & Fitness",
    slug: "sports",
    keywords: [
      "sport",
      "sports",
      "gym",
      "fitness",
      "exercise",
      "workout",
      "yoga",
      "running",
      "cycling",
      "football",
      "basketball",
      "tennis",
      "equipment",
      "dumbbell",
      "weight",
      "weights",
      "mat",
      "rope",
      "bicycle",
      "bike",
      "helmet",
      "jersey",
      "kit",
      "athletic",
    ],
    icon: "⚽",
    order: 8,
    active: true,
  },
];

// ── Seed function ─────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    let created = 0;
    let updated = 0;

    for (const cat of categories) {
      const result = await Category.updateOne(
        { slug: cat.slug }, // find by slug (unique key)
        { $set: cat }, // update all fields
        { upsert: true }, // insert if not found
      );

      if (result.upsertedCount > 0) {
        created++;
        console.log(`  ➕ Created: ${cat.name}`);
      } else {
        updated++;
        console.log(`  🔄 Updated: ${cat.name}`);
      }
    }

    console.log(
      `\n✅ Seeding complete — ${created} created, ${updated} updated`,
    );
    console.log(`   Total categories in DB: ${categories.length}`);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

seed();
