import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import errorHandler from "./middleware/errorHandler.js";

import authRoutes from "./routes/auth.routes.js";
import memberRoutes from "./routes/member.routes.js";
import messagingRoutes from "./routes/messaging.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import healthRoutes from "./routes/health.routes.js";
import eventRoutes from "./routes/event.routes.js";
import leaderRoutes from "./routes/leader.routes.js";
import leadershipCardRoutes from "./routes/leadershipCard.routes.js";
import meetingRoutes from "./routes/meeting.routes.js";
import userRoutes from "./routes/user.routes.js";
import publicSummitRoutes from "./routes/publicSummit.routes.js";
import adminSummitRoutes from "./routes/adminSummit.routes.js";
import summitExhibitorRoutes from "./routes/summitExhibitor.routes.js";
import intasendRoutes from "./routes/intasend.routes.js";
import summitPosterRoutes from "./routes/summitPoster.routes.js";
import geographyRoutes from "./routes/geography.routes.js";
import electionRoutes from "./routes/election.routes.js";
import awardRoutes from "./routes/award.routes.js";
import newsRoutes from "./routes/news.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import programRoutes from "./routes/program.routes.js";
import officeAssignmentRoutes from "./routes/officeAssignment.routes.js";
import jvpAtOneRoutes from "./routes/jvpAtOne.routes.js";
import announcementRoutes from "./routes/announcement.routes.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* Security */
app.use(helmet());

/* CORS */
const allowedOrigins = [
  "http://localhost:5173",
  "https://jvp-platform.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

/* Logging */
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

/* Body parsing */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* Static uploads */
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.use(
  "/uploads/summit-tickets",
  express.static(
    path.join(
      process.cwd(),
      "src",
      "uploads",
      "summit-tickets"
    )
  )
);

/* Root */
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JVP Connect API is running.",
    version: "1.0.0",
    environment: process.env.NODE_ENV,
  });
});

/* API routes */

app.use("/api/health", healthRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/member", memberRoutes);
app.use("/api/messages", messagingRoutes);
app.use("/api/users", userRoutes);

app.use("/api/payments/intasend", intasendRoutes);
app.use("/api/payments", paymentRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/elections", electionRoutes);
app.use("/api/awards", awardRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/leaders", leaderRoutes);
app.use("/api/leadership-card", leadershipCardRoutes);

app.use("/api/meetings", meetingRoutes);

app.use("/api/summit/public", publicSummitRoutes);
app.use("/api/summit/admin", adminSummitRoutes);
app.use("/api/summit-exhibitors", summitExhibitorRoutes);
app.use("/api/summit/posters", summitPosterRoutes);

app.use("/api/geography", geographyRoutes);

app.use("/api/news", newsRoutes);

app.use("/api/contact", contactRoutes);

app.use("/api/programs", programRoutes);
app.use("/api/office-assignments", officeAssignmentRoutes);
app.use("/api/jvp-at-one", jvpAtOneRoutes);
app.use("/api/announcements", announcementRoutes);

/* 404 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

/* Error handler */
app.use(errorHandler);

export default app;

