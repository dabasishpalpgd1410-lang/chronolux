import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client for backend consultations
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "MOCK_KEY",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Database State (In-Memory database representing our tables)
let reviews = [
  { id: 1, productId: 1, userName: "Alexander V.", rating: 5, comment: "This Royal Oak is a masterpiece. The octagonal bezel and tapisserie dial catch the light brilliantly. The sweep of the movement is incredibly smooth.", approved: true, date: "2026-07-10" },
  { id: 2, productId: 1, userName: "Sophia M.", rating: 5, comment: "The gold tone is stunning. It has a beautiful weight on the wrist. Outstanding craftsmanship.", approved: true, date: "2026-07-12" },
  { id: 3, productId: 2, userName: "Maximilian K.", rating: 5, comment: "Incredible chronograph response. Accurate to the millisecond. Beautiful sporty elegance.", approved: true, date: "2026-07-14" },
  { id: 4, productId: 3, userName: "David L.", rating: 4, comment: "The perfect diver. Robust, clean, and has a superb bezel click sound. Highly recommend.", approved: true, date: "2026-07-15" }
];

let orders = [
  {
    id: "ORD-94827",
    date: "2026-07-15",
    customerName: "John Doe",
    email: "ishmamcsmlab@gmail.com",
    items: [
      { productId: 1, name: "ChronoLux Royal Oak Rose Gold", price: 24500, quantity: 1 }
    ],
    billingAddress: { name: "John Doe", address: "100 Luxury Blvd", city: "New York", zip: "10001", country: "United States" },
    shippingAddress: { name: "John Doe", address: "100 Luxury Blvd", city: "New York", zip: "10001", country: "United States" },
    paymentMethod: "Credit Card",
    shippingCost: 0,
    tax: 1960,
    discount: 0,
    total: 26460,
    status: "Processing"
  }
];

let contactMessages = [
  { id: 1, name: "Marcus Aurelius", email: "marcus@rome.com", message: "Do you have a showroom in Rome? I would love to see the limited editions in person.", date: "2026-07-17" }
];

let subscribers = [
  "vip-client@luxury.com"
];

// Product Catalog
const products = [
  {
    id: 1,
    name: "ChronoLux Royal Oak Rose Gold",
    brand: "ChronoLux",
    category: "Luxury Watches",
    price: 24500,
    originalPrice: 28000,
    movement: "Swiss Automatic Calibre CL-902",
    caseMaterial: "18K Rose Gold",
    caseDiameter: "41mm",
    waterResistance: "50m (5 ATM)",
    strapMaterial: "18K Rose Gold Bracelet",
    dialColor: "Grande Tapisserie Black",
    warranty: "5 Years",
    stock: 3,
    rating: 4.9,
    reviewsCount: 2,
    images: [
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800"
    ],
    description: "The epitome of high horology. Our flagship ChronoLux Royal Oak features a meticulously hand-finished 18K rose gold case and bracelet, paired with the iconic 'Grande Tapisserie' black dial. Powered by our proprietary Swiss Automatic Calibre CL-902 with a 72-hour power reserve.",
    isFeatured: true,
    isNew: true,
    isBestSeller: false,
    isLimited: true,
    flashSale: true,
    countdownHours: 36
  },
  {
    id: 2,
    name: "ChronoLux Cosmograph Gold Daytona",
    brand: "ChronoLux",
    category: "Sports Watches",
    price: 18900,
    originalPrice: 18900,
    movement: "COSC Chronometer Automatic CL-413",
    caseMaterial: "18K Yellow Gold",
    caseDiameter: "40mm",
    waterResistance: "100m (10 ATM)",
    strapMaterial: "Oysterflex Elastomer Black Strap",
    dialColor: "Champagne with Black Subdials",
    warranty: "5 Years",
    stock: 5,
    rating: 4.8,
    reviewsCount: 1,
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=80&w=800"
    ],
    description: "Designed for the elite motor racing enthusiast. The ChronoLux Cosmograph Daytona features a high-precision mechanical chronograph, a yellow gold tachymetric scale bezel, and a durable Oysterflex high-performance elastomer strap for maximum comfort.",
    isFeatured: true,
    isNew: false,
    isBestSeller: true,
    isLimited: false
  },
  {
    id: 3,
    name: "ChronoLux Submariner Ceramic Black",
    brand: "ChronoLux",
    category: "Classic Watches",
    price: 9800,
    originalPrice: 11000,
    movement: "Automatic Self-Winding CL-3135",
    caseMaterial: "Oystersteel (904L Stainless Steel)",
    caseDiameter: "41mm",
    waterResistance: "300m (30 ATM)",
    strapMaterial: "Oystersteel Three-piece Link Bracelet",
    dialColor: "Gloss Black",
    warranty: "5 Years",
    stock: 8,
    rating: 4.7,
    reviewsCount: 1,
    images: [
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&q=80&w=800"
    ],
    description: "The ultimate tool watch for underwater exploration and office prestige. Featuring an unidirectional rotatable bezel with a black Cerachrom scratch-resistant ceramic insert, and solid 904L steel construction rated for deep dives.",
    isFeatured: false,
    isNew: false,
    isBestSeller: true,
    isLimited: false
  },
  {
    id: 4,
    name: "ChronoLux Grand Complication Perpetual",
    brand: "ChronoLux",
    category: "Limited Edition",
    price: 45000,
    originalPrice: 52000,
    movement: "Manual Wind Tourbillon CL-980",
    caseMaterial: "950 Platinum",
    caseDiameter: "42mm",
    waterResistance: "30m (3 ATM)",
    strapMaterial: "Hand-stitched Alligator Leather",
    dialColor: "Silvered Opaline with Blue Steel Hands",
    warranty: "10 Years",
    stock: 1,
    rating: 5.0,
    reviewsCount: 0,
    images: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800"
    ],
    description: "The peak of our manufacturing achievements. Features a Tourbillon escapement, perpetual calendar (indicating leap years, months, moon phases), and a leap-year-accurate calendar. Housed in solid 950 Platinum, limited to only 10 pieces worldwide.",
    isFeatured: true,
    isNew: true,
    isBestSeller: false,
    isLimited: true
  },
  {
    id: 5,
    name: "Vanguard Chronograph Carbon",
    brand: "Vanguard",
    category: "Sports Watches",
    price: 6500,
    originalPrice: 6500,
    movement: "Valjoux 7750 Automatic",
    caseMaterial: "Forged Carbon Fiber",
    caseDiameter: "43mm",
    waterResistance: "100m (10 ATM)",
    strapMaterial: "Perforated Calfskin Leather",
    dialColor: "Carbon Weave with Red Accents",
    warranty: "3 Years",
    stock: 12,
    rating: 4.5,
    reviewsCount: 0,
    images: [
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&q=80&w=800"
    ],
    description: "A bold statement of performance and racing DNA. Built with forged carbon fiber for incredible strength and a lighter feel. Accented with vibrant racing-red dials and hand-stitched perforated sport leather straps.",
    isFeatured: false,
    isNew: true,
    isBestSeller: false,
    isLimited: false
  },
  {
    id: 6,
    name: "Aurelia Diamond Royal",
    brand: "Aurelia",
    category: "Women's Watches",
    price: 12400,
    originalPrice: 14000,
    movement: "Swiss Precision Quartz CL-210",
    caseMaterial: "18K White Gold with 64 Diamonds",
    caseDiameter: "34mm",
    waterResistance: "30m (3 ATM)",
    strapMaterial: "White Gold Milanese Mesh",
    dialColor: "Mother of Pearl",
    warranty: "5 Years",
    stock: 4,
    rating: 4.9,
    reviewsCount: 0,
    images: [
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800"
    ],
    description: "A brilliant jewelry watch designed to glisten. Features a beautiful white gold case hand-set with 64 diamonds (VVS1 clarity, F color). A mother-of-pearl dial adds a shifting natural luster to this stunning dress piece.",
    isFeatured: true,
    isNew: false,
    isBestSeller: false,
    isLimited: false
  },
  {
    id: 7,
    name: "Apex Diver Extreme",
    brand: "Apex",
    category: "Sports Watches",
    price: 1200,
    originalPrice: 1200,
    movement: "Miyota 9015 Automatic",
    caseMaterial: "Grade 5 Titanium",
    caseDiameter: "44mm",
    waterResistance: "500m (50 ATM)",
    strapMaterial: "FKM Rubber Black Strap",
    dialColor: "Matte Blue",
    warranty: "2 Years",
    stock: 15,
    rating: 4.4,
    reviewsCount: 0,
    images: [
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=80&w=800"
    ],
    description: "Built for the deep, crafted in hyper-durable titanium. Complete with a helium escape valve and extreme water protection up to 500 meters.",
    isFeatured: false,
    isNew: false,
    isBestSeller: false,
    isLimited: false
  },
  {
    id: 8,
    name: "Titan Smart Elite Chrono",
    brand: "Titan",
    category: "Smart Watches",
    price: 850,
    originalPrice: 850,
    movement: "Apex Smart OS Hybrid Core",
    caseMaterial: "Space Gray Ceramic",
    caseDiameter: "42mm",
    waterResistance: "50m (5 ATM)",
    strapMaterial: "Hybrid Leather/Silicone Strap",
    dialColor: "AMOLED Custom Luxury Display",
    warranty: "2 Years",
    stock: 20,
    rating: 4.6,
    reviewsCount: 0,
    images: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&q=80&w=800"
    ],
    description: "Merging smartwatch functionality with haute horology aesthetic. Offers customizable mechanical dial skins, a heart-rate monitor, high-fidelity step tracking, and elegant luxury styling.",
    isFeatured: false,
    isNew: false,
    isBestSeller: false,
    isLimited: false
  }
];

// Blog Articles Catalog
const blogs = [
  {
    id: 1,
    title: "The Ultimate Guide to Luxury Watch Care & Maintenance",
    excerpt: "Owning a premium luxury mechanical watch is a lifelong journey. Discover standard watch care tips to preserve your heirloom timepiece for generations.",
    content: "## The Heartbeat of Your Timepiece\n\nA mechanical watch is an engineering marvel comprised of hundreds of moving gears, jewels, and springs. To maintain its exquisite accuracy, regular servicing is required every 3 to 5 years. This includes cleaning the movement components, applying state-of-the-art synthetic oils, and replacing critical seals.\n\n### 1. Water Resistance Check\nEven a dive watch rated for 300m can suffer from gaskets aging. We highly recommend testing water resistance annually before any deep excursions.\n\n### 2. Guarding Against Magnetism\nOur modern lives are surrounded by strong magnetic fields: laptops, phones, speaker systems. Keep your mechanical watches away from magnets, which can cause the hairspring to stick, making the watch run fast.",
    category: "Watch Care",
    date: "2026-07-16",
    author: "Edward Sterling",
    image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: 2,
    title: "Rising Trends: The Allure of Rose Gold & Ceramic Chronographs",
    excerpt: "Analyze the shifting styles of Swiss horology. Why rose gold and integrated ceramic bands are dominating collectors' wishlists in 2026.",
    content: "## The New Luxury Language\n\nFor decades, stainless steel and classic yellow gold dominated the executive wrist. Today, watch buyers demand a more subtle, warm, and highly durable material combination. Enter 18K rose gold alloys paired with matte ceramic elements.\n\n### The Aesthetic Appeal\nRose gold offers a warmer, softer reflection compared to yellow gold. It blends wonderfully with dark skin tones and suits both professional boardroom attire and casual weekend outfits.",
    category: "Fashion Trends",
    date: "2026-07-12",
    author: "Sienna Moretti",
    image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800"
  }
];

// PHP MVC Codebase content models
const phpFiles = {
  "database.sql": `-- SQL Database Schema for ChronoLux Luxury Watches
CREATE DATABASE IF NOT EXISTS chronolux_db;
USE chronolux_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    is_verified TINYINT(1) DEFAULT 0,
    verification_token VARCHAR(255) NULL,
    reset_token VARCHAR(255) NULL,
    phone VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT NULL
);

-- 3. Brands Table
CREATE TABLE IF NOT EXISTS brands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    logo_url VARCHAR(255) NULL,
    description TEXT NULL
);

-- 4. Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT,
    brand_id INT,
    name VARCHAR(150) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2) NULL,
    movement VARCHAR(100) NULL,
    case_material VARCHAR(100) NULL,
    case_diameter VARCHAR(50) NULL,
    water_resistance VARCHAR(50) NULL,
    strap_material VARCHAR(100) NULL,
    dial_color VARCHAR(50) NULL,
    warranty VARCHAR(50) NULL,
    stock INT DEFAULT 0,
    description TEXT NULL,
    images TEXT NULL, -- JSON array of image URLs
    is_featured TINYINT(1) DEFAULT 0,
    is_new TINYINT(1) DEFAULT 0,
    is_limited TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- 5. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    order_code VARCHAR(50) UNIQUE NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) DEFAULT 0.00,
    grand_total DECIMAL(10,2) NOT NULL,
    shipping_cost DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 7. Product Reviews Table
CREATE TABLE IF NOT EXISTS product_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    product_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    approved TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 8. Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_percent INT NOT NULL,
    expiry_date DATE NOT NULL,
    is_active TINYINT(1) DEFAULT 1
);

-- 9. Contacts Table
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data (Basic Samples)
INSERT INTO categories (id, name, description) VALUES
(1, 'Luxury Watches', 'High-end prestigious timepieces'),
(2, 'Sports Watches', 'Durable, accurate sports and racing chronographs'),
(3, 'Classic Watches', 'Timeless and versatile executive dress pieces'),
(4, 'Limited Edition', 'Extremely rare and exclusive timepieces');

INSERT INTO brands (id, name) VALUES
(1, 'ChronoLux'),
(2, 'Vanguard'),
(3, 'Aurelia');

INSERT INTO products (id, category_id, brand_id, name, sku, price, movement, case_material, case_diameter, water_resistance, strap_material, dial_color, warranty, stock, description, images, is_featured, is_new) VALUES
(1, 1, 1, 'ChronoLux Royal Oak Rose Gold', 'CL-RO-RG-41', 24500.00, 'Swiss Automatic Calibre CL-902', '18K Rose Gold', '41mm', '50m', '18K Rose Gold Bracelet', 'Grande Tapisserie Black', '5 Years', 3, 'Swiss masterpiece in 18K rose gold.', '[\"https://images.unsplash.com/photo-1547996160-81dfa63595aa\"]', 1, 1),
(2, 2, 1, 'ChronoLux Cosmograph Gold Daytona', 'CL-COS-DY-40', 18900.00, 'COSC Chronometer CL-413', '18K Yellow Gold', '40mm', '100m', 'Oysterflex Black Strap', 'Champagne Black Subdials', '5 Years', 5, 'Designed for the racing elite.', '[\"https://images.unsplash.com/photo-1524805444758-089113d48a6d\"]', 1, 0);
`,

  "db_connect.php": `<?php
// /config/db_connect.php
// Pure PHP 8+ Database Connection with PDO

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'chronolux_db');

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>`,

  "ProductController.php": `<?php
// /classes/ProductController.php
// Clean OOP Controller for Watch Catalog

require_once __DIR__ . '/../config/db_connect.php';

class ProductController {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Secure Prepared Statement to get all products with optional filters
    public function getProducts($category = null, $brand = null, $min_price = null, $max_price = null, $sort = null) {
        $sql = "SELECT p.*, c.name as category_name, b.name as brand_name 
                FROM products p
                LEFT JOIN categories c ON p.category_id = c.id
                LEFT JOIN brands b ON p.brand_id = b.id
                WHERE 1=1";
        
        $params = [];

        if ($category) {
            $sql .= " AND c.name = :category";
            $params['category'] = $category;
        }

        if ($brand) {
            $sql .= " AND b.name = :brand";
            $params['brand'] = $brand;
        }

        if ($min_price) {
            $sql .= " AND p.price >= :min_price";
            $params['min_price'] = $min_price;
        }

        if ($max_price) {
            $sql .= " AND p.price <= :max_price";
            $params['max_price'] = $max_price;
        }

        if ($sort === 'price_asc') {
            $sql .= " ORDER BY p.price ASC";
        } elseif ($sort === 'price_desc') {
            $sql .= " ORDER BY p.price DESC";
        } else {
            $sql .= " ORDER BY p.created_at DESC";
        }

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    // Get a single watch securely by ID
    public function getProductById($id) {
        $stmt = $this->pdo->prepare("SELECT p.*, c.name as category_name, b.name as brand_name 
                                    FROM products p
                                    LEFT JOIN categories c ON p.category_id = c.id
                                    LEFT JOIN brands b ON p.brand_id = b.id
                                    WHERE p.id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch();
    }
}
?>`
};

// --- Backend API Routes ---

// 1. Get Products Endpoint
app.get("/api/products", (req, res) => {
  res.json(products);
});

// 2. Get Reviews Endpoint
app.get("/api/reviews", (req, res) => {
  res.json(reviews);
});

// 3. Post Review Endpoint (Unapproved by default, requires admin approval)
app.post("/api/reviews", (req, res) => {
  const { productId, userName, rating, comment } = req.body;
  if (!productId || !userName || !rating || !comment) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newReview = {
    id: reviews.length + 1,
    productId: Number(productId),
    userName: String(userName),
    rating: Number(rating),
    comment: String(comment),
    approved: false, // Requires Admin Approval
    date: new Date().toISOString().split('T')[0]
  };

  reviews.push(newReview);
  res.status(201).json({ message: "Review submitted. Waiting for admin approval.", review: newReview });
});

// 4. Admin Approve Review Endpoint
app.post("/api/admin/reviews/approve", (req, res) => {
  const { reviewId } = req.body;
  const review = reviews.find(r => r.id === Number(reviewId));
  if (!review) {
    return res.status(404).json({ error: "Review not found" });
  }
  review.approved = true;
  res.json({ message: "Review approved successfully", reviews });
});

// 5. Admin Delete Review Endpoint
app.delete("/api/admin/reviews/:id", (req, res) => {
  const reviewId = Number(req.params.id);
  reviews = reviews.filter(r => r.id !== reviewId);
  res.json({ message: "Review deleted successfully", reviews });
});

// 6. Checkout / Order Placement Endpoint
app.post("/api/orders", (req, res) => {
  const { customerName, email, items, billingAddress, shippingAddress, paymentMethod, totals } = req.body;

  if (!customerName || !email || !items || items.length === 0 || !totals) {
    return res.status(400).json({ error: "Incomplete order details" });
  }

  const newOrder = {
    id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
    date: new Date().toISOString().split('T')[0],
    customerName,
    email,
    items,
    billingAddress,
    shippingAddress,
    paymentMethod,
    shippingCost: totals.shippingCost,
    tax: totals.tax,
    discount: totals.discount,
    total: totals.grandTotal,
    status: "Processing"
  };

  orders.push(newOrder);

  // Auto-reduce stock
  items.forEach((item: any) => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  });

  res.status(201).json({ message: "Order placed successfully!", order: newOrder });
});

// 7. Get Orders Endpoint
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// 8. Cancel Order Endpoint
app.post("/api/orders/cancel", (req, res) => {
  const { orderId } = req.body;
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  order.status = "Cancelled";
  res.json({ message: "Order cancelled successfully", order });
});

// 9. Contact messages
app.post("/api/contacts", (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const newMessage = {
    id: contactMessages.length + 1,
    name,
    email,
    message,
    date: new Date().toISOString().split('T')[0]
  };
  contactMessages.push(newMessage);
  res.json({ success: true, message: "Thank you for contacting ChronoLux. Our luxury concierge will respond shortly." });
});

app.get("/api/contacts", (req, res) => {
  res.json(contactMessages);
});

// 10. Newsletter subscriptions
app.post("/api/newsletters", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  if (subscribers.includes(email)) {
    return res.json({ message: "You are already subscribed to our exclusive newsletter." });
  }
  subscribers.push(email);
  res.json({ success: true, message: "Welcome to the world of ChronoLux. You have been subscribed successfully." });
});

app.get("/api/newsletters", (req, res) => {
  res.json(subscribers);
});

// 11. Blogs endpoint
app.get("/api/blogs", (req, res) => {
  res.json(blogs);
});

// 12. PHP Codebase file-viewer endpoint
app.get("/api/php-codebase", (req, res) => {
  res.json(phpFiles);
});

// 13. Gemini AI Watch Recommender System
app.post("/api/gemini/recommend", async (req, res) => {
  const { activity, caseMaterial, movement, strap, budget } = req.body;

  try {
    const catalogSummary = products.map(p => `ID: ${p.id}, Name: ${p.name}, Price: $${p.price}, Movement: ${p.movement}, Case Material: ${p.caseMaterial}, Strap Material: ${p.strapMaterial}, Dial: ${p.dialColor}, Description: ${p.description}`).join("\n");

    const prompt = `You are the master virtual watch concierge for ChronoLux, an ultra-exclusive luxury timepiece brand. 
A highly valued client is seeking a professional watch consultation. Here are their style preferences:
- Activity / Occasion: ${activity || "Versatile / Daily Prestige"}
- Case Material Preference: ${caseMaterial || "Any high-end alloy"}
- Movement preference: ${movement || "No preference"}
- Strap style: ${strap || "No preference"}
- Budget constraint: $${budget || "Unlimited"}

Our Current Exquisite Watch Catalog:
${catalogSummary}

Provide a personalized, elegant, and narrative-driven response. Select the 2 best-matching watches from our catalog and explain exactly why they fit the client's refined taste. Use a premium, professional, welcoming tone appropriate for high-society horology. 
Format your output as clean JSON inside a single Markdown codeblock with exactly the following JSON structure:
{
  "greeting": "An elegant welcoming statement addressing the client",
  "recommendations": [
    {
      "productId": 1,
      "watchName": "Exact name of recommended watch from catalog",
      "reasoning": "Detailed, highly poetic explanation of why this fits their profile",
      "suitabilityPercentage": 95
    }
  ],
  "closing": "An elegant luxury signature and invitation to purchase"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    res.json(JSON.parse(text));
  } catch (error) {
    console.error("Gemini AI Recommendation Error:", error);
    // Graceful fallback with static expert recommendations from the catalog
    res.json({
      greeting: "Welcome to the world of ChronoLux. Although our real-time AI consultant is currently calibrating its escapement, our senior horology directors have hand-selected these perfect pieces for you.",
      recommendations: [
        {
          productId: 1,
          watchName: "ChronoLux Royal Oak Rose Gold",
          reasoning: "Your desire for prestige matches the hand-finished tapisserie dial and precious 18K rose gold casing of our royal flagship. Uncompromising grandeur.",
          suitabilityPercentage: 98
        },
        {
          productId: 2,
          watchName: "ChronoLux Cosmograph Gold Daytona",
          reasoning: "For active lifestyles requiring absolute tracking precision. Pair the high-frequency mechanical chronograph with active Oysterflex elastomer comfort.",
          suitabilityPercentage: 92
        }
      ],
      closing: "We invite you to experience these mechanical miracles firsthand. Our boutique stands ready."
    });
  }
});

// Configure Vite middleware / Serve static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ChronoLux Premium Full-Stack server running on http://localhost:${PORT}`);
  });
}

startServer();
