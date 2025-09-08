import express from "express";
import { ZinkbadScraper } from "./scraper";
import { CalendarGenerator } from "./calendar";

const app = express();
const port = process.env.PORT || 3000;

// Initialize scraper and calendar generator
const scraper = new ZinkbadScraper();
const calendarGenerator = new CalendarGenerator();

// Middleware
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.json({
    name: "Zinkbad Club Calendar",
    description: "ICS calendar for Zinkbad Club events",
    version: "1.0.0",
    endpoints: {
      calendar: "/calendar.ics",
      events: "/events",
      status: "/status",
    },
  });
});

app.get("/calendar.ics", async (req, res) => {
  try {
    console.log("Fetching latest events for calendar...");
    const events = await scraper.scrapeEvents();
    console.log("Events:", events);
    const calendar = calendarGenerator.generateCalendarWithHeader(events);

    res.set({
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="zinkbad-events.ics"',
      "Cache-Control": "no-cache", // Always fetch fresh data
      "Last-Modified": new Date().toUTCString(),
    });

    res.send(calendar);
  } catch (error) {
    console.error("Error generating calendar:", error);
    res.status(500).json({ error: "Failed to generate calendar" });
  }
});

app.get("/events", async (req, res) => {
  try {
    console.log("Fetching latest events...");
    const events = await scraper.scrapeEvents();

    res.json({
      events,
      lastUpdate: new Date(),
      count: events.length,
    });
  } catch (error) {
    console.error("Error getting events:", error);
    res.status(500).json({ error: "Failed to get events" });
  }
});

app.get("/status", (req, res) => {
  res.json({
    status: "running",
    description: "Real-time event fetching enabled",
    uptime: process.uptime(),
  });
});

// Test endpoint to verify scraping works
app.post("/test", async (req, res) => {
  try {
    console.log("Testing event scraping...");
    const events = await scraper.scrapeEvents();
    res.json({
      message: "Scraping test successful",
      eventCount: events.length,
      events: events.slice(0, 3), // Show first 3 events as sample
    });
  } catch (error) {
    console.error("Error testing scraping:", error);
    res.status(500).json({ error: "Failed to test scraping" });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

// Error handling middleware
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
);

// Start server
function startServer() {
  try {
    // Start the Express server
    app.listen(port, () => {
      console.log(`Zinkbad Calendar server running on port ${port}`);
      console.log(
        `Calendar available at: http://localhost:${port}/calendar.ics`
      );
      console.log("Real-time event fetching enabled - no caching");
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  process.exit(0);
});

startServer();
