import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import routes from "./routes/index.js";
import passport from "passport";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Define __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Register Passport JWT strategy before using passport
import "./config/jwt-authenticate.js";

const app = express();

// Trust proxy headers for accurate client IP in rate limiting & SSL cookies
app.set("trust proxy", 1);

// Serve static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Universal CORS & Preflight Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:3000",
  "https://learning.divyamfin.com",
  "https://www.divyamfin.com",
  "https://admin.divyamfin.com",
  "https://api.divyamfin.com",
  "http://edrila.nexprism.in",
  "https://edrila.nexprism.in",
  "https://lapaas.com",
  "https://www.lapaas.com",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, curl, server-to-server)
    if (!origin) return callback(null, true);
    // Allow any localhost port or configured origins or vercel preview deployments
    if (
      /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
      origin.endsWith(".vercel.app") ||
      allowedOrigins.includes(origin)
    ) {
      return callback(null, origin); // Echo the exact origin to satisfy credentials: true
    }
    return callback(null, origin);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "authorization",
    "x-access-token",
    "x-refresh-token",
    "x-device-id",
  ],
  exposedHeaders: [
    "x-access-token",
    "x-refresh-token",
    "Content-Length",
    "Content-Disposition",
  ],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));




// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  skip: (req) => req.method === "OPTIONS",
  message: { success: false, message: "Too many attempts, please try again after 15 minutes" },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginEmbedderPolicy: false,
  originAgentCluster: false,
  contentSecurityPolicy: false,
}));

// Increase body parser limits and timeouts for large file uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.raw({ type: 'application/octet-stream', limit: '50mb' }));

// Apply auth rate limiter to login, signup, and OTP routes
app.use('/login', authLimiter);
app.use('/signup', authLimiter);
app.use('/sendotp', authLimiter);
app.use('/verifyotp', authLimiter);
app.use('/forgot-password', authLimiter);
app.use('/reset-password', authLimiter);

// Set global timeouts for large file operations
app.use((req, res, next) => {
  // Set much longer timeouts for chunk upload routes
  if (req.path.includes('/chunk') || req.path.includes('/upload')) {
    req.setTimeout(7200000); // 120 minutes (2 hours)
    res.setTimeout(7200000); // 120 minutes (2 hours)
  } else if (req.path.includes('/video') || req.path.includes('/file')) {
    req.setTimeout(1800000); // 30 minutes for video/file operations
    res.setTimeout(1800000); // 30 minutes for video/file operations
  } else {
    req.setTimeout(600000); // 10 minutes for other routes
    res.setTimeout(600000); // 10 minutes for other routes
  }
  next();
});

// Debug (optional)

// API Routes
app.use("/", routes);
app.use("/api", routes);

export default app;
