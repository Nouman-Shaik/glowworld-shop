import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import multer from "multer";
import nodemailer from "nodemailer";
import pg from "pg";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") }); // always server/.env, any folder
const DB = path.join(__dirname, "products.json");
const UPLOADS = path.join(__dirname, "uploads");
fs.mkdirSync(UPLOADS, { recursive: true });
if (!fs.existsSync(DB)) fs.writeFileSync(DB, "[]");

const read = () => JSON.parse(fs.readFileSync(DB, "utf8"));
const write = (d) => fs.writeFileSync(DB, JSON.stringify(d, null, 2));

/* ---- Permanent storage (optional, turn on with env vars) ----
   DATABASE_URL set      -> products in Neon/Supabase Postgres (permanent)
   CLOUDINARY_* set      -> photos on Cloudinary (permanent)
   Neither set           -> local fallback: products.json + server/uploads
                             (fine on your laptop, temporary on Render free) */
const useCloudinary = !!(
  process.env.CLOUDINARY_URL ||
  (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
);
if (useCloudinary) {
  // Prefer the 3 separate keys: config({secure:true}) alone does NOT load
  // CLOUDINARY_URL in this SDK version, so uploads failed "Must supply api_key".
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  } else {
    cloudinary.config(true); // load CLOUDINARY_URL from environment
  }
}

let useDb = !!process.env.DATABASE_URL;
let pool = null;
if (useDb) {
  const isLocalDb = /@(localhost|127\.0\.0\.1)(:|\/)/.test(process.env.DATABASE_URL);
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isLocalDb ? false : { rejectUnauthorized: false }, // Neon/Supabase need SSL
  });
  pool.on("error", (e) => console.error("Database pool error:", e.message));
}

/* Create table if needed; first time only, copy demo products from products.json */
async function initDb() {
  if (!useDb) return;
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS products (
      id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT DEFAULT '',
      price TEXT DEFAULT '', category TEXT DEFAULT 'Neon', image TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)`);
    const { rows } = await pool.query(`SELECT value FROM app_meta WHERE key = 'seeded'`);
    if (!rows.length) {
      for (const p of read())
        await pool.query(
          `INSERT INTO products (name, description, price, category, image) VALUES ($1,$2,$3,$4,$5)`,
          [p.name, p.description || "", p.price || "", p.category || "Neon", p.image]);
      await pool.query(`INSERT INTO app_meta (key, value) VALUES ('seeded', '1')`);
      console.log("Database ready — demo products copied into database.");
    } else console.log("Database ready — using permanent database.");
  } catch (e) {
    console.error("DATABASE_URL connection failed, falling back to products.json:", e.message);
    useDb = false;
  }
}

async function getProducts() {
  if (useDb) {
    const { rows } = await pool.query(
      `SELECT id, name, description, price, category, image FROM products ORDER BY id DESC`);
    return rows;
  }
  return read().slice().reverse();
}

async function addProduct(p) {
  if (useDb) {
    const { rows } = await pool.query(
      `INSERT INTO products (name, description, price, category, image) VALUES ($1,$2,$3,$4,$5)
       RETURNING id, name, description, price, category, image`,
      [p.name, p.description || "", p.price || "", p.category || "Neon", p.image]);
    return rows[0];
  }
  const item = { id: Date.now(), ...p };
  const items = read(); items.push(item); write(items);
  return item;
}

async function deleteProduct(id) {
  if (useDb) await pool.query(`DELETE FROM products WHERE id = $1`, [id]);
  else write(read().filter((p) => String(p.id) !== String(id)));
}

/* Save uploaded photo: Cloudinary URL if configured, else local /uploads file */
function saveImage(file) {
  if (!useCloudinary) return Promise.resolve("/uploads/" + file.filename);
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder: "glow-world" }, (err, result) =>
      err ? reject(err) : resolve(result.secure_url)).end(file.buffer);
  });
}

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS));

const upload = multer({
  // Cloudinary needs the file in memory; local fallback writes to disk.
  storage: useCloudinary ? multer.memoryStorage() : multer.diskStorage({
    destination: UPLOADS,
    filename: (_, f, cb) => cb(null, Date.now() + path.extname(f.originalname)),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, f, cb) => cb(null, f.mimetype.startsWith("image/")),
});

const auth = (req, res, next) => {
  try {
    jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Admin login required" });
  }
};

// Public
app.get("/health", (_, res) => res.json({ ok: true }));
app.get("/api/products", async (_, res) => {
  try { res.json(await getProducts()); }
  catch (e) { console.error(e); res.status(500).json({ error: "Could not load products" }); }
});

app.post("/api/contact", async (req, res) => {
  const { name, phone, productName } = req.body;
  if (!name?.trim() || !/^[+\d\s-]{7,15}$/.test(phone || ""))
    return res.status(400).json({ error: "Enter a valid name and phone number" });
  try {
    const mail = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await mail.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.NOTIFY_TO,
      subject: `New enquiry from ${name}`,
      text: `Name: ${name}\nPhone: ${phone}\nProduct: ${productName || "General enquiry"}`,
    });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not send. Please try again." });
  }
});

// Admin
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS)
    return res.json({ token: jwt.sign({ admin: true }, process.env.JWT_SECRET, { expiresIn: "8h" }) });
  res.status(401).json({ error: "Wrong username or password" });
});

app.post("/api/products", auth, upload.single("image"), async (req, res) => {
  const { name, description, price, category } = req.body;
  if (!name || !req.file) return res.status(400).json({ error: "Name and image are required" });
  try {
    const image = await saveImage(req.file);
    res.json(await addProduct({ name, description, price, category: category || "Neon", image }));
  } catch (e) { console.error(e); res.status(500).json({ error: "Could not add product" }); }
});

app.delete("/api/products/:id", auth, async (req, res) => {
  try { await deleteProduct(req.params.id); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: "Could not delete product" }); }
});

/* Production (e.g. Render): serve the built frontend from client/dist so
   ONE service serves website + API together. In local dev without a build
   this is skipped and Vite (npm run dev) serves the frontend instead. */
const CLIENT_DIST = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
} else {
  console.warn("client/dist not found — run: cd client && npm run build");
}

/* Create DB table + seed demo products (only when DATABASE_URL is set) */
await initDb();

/* Render gives PORT (usually 10000) and needs 0.0.0.0, not just localhost. */
const PORT = process.env.PORT || 8000; // 8000 local (5000 is blocked by macOS AirPlay). Render overrides PORT anyway.
app.listen(PORT, "0.0.0.0", () => console.log(`API running on port ${PORT}`));
