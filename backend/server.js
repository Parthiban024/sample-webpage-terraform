const express = require("express");
const cors = require("cors");
const { Firestore } = require("@google-cloud/firestore");

const app = express();
const PORT = process.env.PORT || 3001;

// Firebase configuration with your credentials
const firebaseCredentials = {
  type: "service_account",
  project_id: "chartapp-dev",
  private_key_id: "608f513d1d6db8a1e689c256d2967e93212ff929",
  private_key:
    "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC8gnfxeYOceRjm\nDEMDJr76joH8BFs1IpeJuiPi9uSq9tVYlk4d/zS3oixBQDjRuYc9u5JF5m6YIvdn\nahZN1DobbJBIzr+cRGdus4DaU/5jmBZPFbc5uEvEctODZ/9X1RrisEPaypfXsz+4\nIBdYhch9h7pHBMp8qAGFmQQvVBhB5+A2N9RgroYNmyKFbGT28CY+u6WHOUh0HvZP\n6wxRq87SwcjHha0V9K1EmEhlF2Z1AAy3M60xb++yYDts3sH+Jvi5D1OsDDL0hBDg\nwc0eNUHdHD3gnMtIwbBQ9Ui6h2fyRVvylYTjgImS9Wk9RPmb8/4QbclC1udVbzA6\n7d471MChAgMBAAECggEALdtVHy5OqFVDC89Gy/D0e1IIZ8yNfW8FSxE3YqJpvPcf\nrhWeOijXY6Z1OohLaiVGM2u6KPvlwmebJJKHi3ZJjltJ/BQjQ3nWaXUMLtBI7WRV\nZPak5EsjT04ZivlVAcJK8IMtdn9bEbM+mGViGHwu6e6HD3ioY0uhVyUCghrkbb92\nAFYXA2z77tZ72fXRgkkk1tbWI6KvnQzmcuJmp+lPqEuy/0ncIxQlxbmwBtrT7+X6\nt/2tZIb2G7m4VeQwP3Oo1qsuCdIj9kblyaTrdtNw7zhIPv6Xq0TKJt9OWzvdDF4U\nPBeqV6CkpSP7nUejaObMrYxp4pq9sDl5JoYFhlFTuQKBgQDg4eJQX9AmhQqzu6tx\nV28V4ud/weXlNHgdExxtrKcAOfS7URLu3Q9BLpfur6oH4K06k/RZgBYbdSV+MsS1\n9b1rWQ2OL9Deo30eYb6x5os7hviExFBR5O2zLx5ScxzisZr5TAYWh7+UsBs9QCBx\nMZe0XMJTUsQnG+oYYTQJid2l1QKBgQDWmCLhTGVnmvWqYRARh2QcHwoYAHP5Cgbd\nm9KugS2yZdgahpzSzyjd8fXigO3LV7cNGiDV0CjyfShusehtK/UhE5qjMaxGVOIc\nHfbL3UTRHmAsQYPaxi6k1AhiTGwtjsjF3lKATFasnSbV07WzFIVKO/M3MzVf5zB+\nwaDok8NZnQKBgQCSzuQP1HzuqKvz6fBibdH3V8oJfWu31ikT0gYdEzlyzGMYZjUV\n+vqacvB8wfEec26jbzN1uki0ZCW13S7OGz8tdVWEHXMd5V0pGGaFfRwoIFTdV8uX\nqvwCniANc1jIJWomlZrj2nsXdmBR/Csxuk5vUJ8MBlxHq9GHWO2/zGEGgQKBgCeD\n9EhQbQva+Qnavb68k66p+I3a54AgXItKOk1v9B45qsWXrCEVjIzyFTkUTLV4/Xgo\nK4uzvRaJ/XwEvqv7wDPLDFqotvRshQZwbhW0NQvc8BC2L7WFcOlhMfoH4JOzCz2E\nZuTBKeS3O4N8bKUBTloRGAQ+JcH3LHLq7Npm+z3xAoGBAMDB02lB4Z1amAob9+xv\nF9lQ+WXhLxKlFbu4NuPUH6rj3rcZpODCtkgbs4L4D9gy+l1pCs8dX6wRaaBSb5SV\nPdWE6SeGRQKSUgqKyWRLFXsZBmNYvJeoqtdWFU1GH+EjNCCIR2s51lafT2H+vuQ/\najn+eBy0eKlZSLeYvce6prui\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@chartapp-dev.iam.gserviceaccount.com",
  client_id: "100193861415243624161",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url:
    "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40chartapp-dev.iam.gserviceaccount.com",
};

// Initialize Firestore
const db = new Firestore({
  projectId: "chartapp-dev",
  credentials: firebaseCredentials,
});

// Middleware
app.use(cors());
app.use(express.json());

const COLLECTION_NAME = "quote_requests";

// Helper functions
function timestamp() {
  return Math.floor(Date.now() / 1000);
}

function randomId() {
  return `${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}

// Routes

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server running with Firebase Firestore" });
});

// Get all quotes
app.get("/api/quotes", async (req, res) => {
  try {
    const snapshot = await db.collection(COLLECTION_NAME).get();
    const quotes = [];
    snapshot.forEach((doc) => {
      quotes.push({ id: doc.id, ...doc.data() });
    });

    // Sort by created_at (newest first)
    quotes.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

    res.json(quotes);
  } catch (error) {
    console.error("Error fetching quotes:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get quotes by status
app.get("/api/quotes/status/:status", async (req, res) => {
  try {
    const { status } = req.params;
    const snapshot = await db
      .collection(COLLECTION_NAME)
      .where("status", "==", status)
      .get();

    const quotes = [];
    snapshot.forEach((doc) => {
      quotes.push({ id: doc.id, ...doc.data() });
    });

    // Sort by created_at (newest first)
    quotes.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

    res.json(quotes);
  } catch (error) {
    console.error("Error fetching quotes by status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get specific quote
app.get("/api/quotes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await db.collection(COLLECTION_NAME).doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Quote not found" });
    }

    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error("Error fetching quote:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create new quote
app.post("/api/quotes", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      businessType,
      message,
    } = req.body;

    // Validation
    if (
      !firstName ||
      !lastName ||
      !email ||
      !company ||
      !businessType ||
      !message
    ) {
      return res.status(400).json({
        error:
          "Missing required fields: firstName, lastName, email, company, businessType, message",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    const quoteData = {
      firstName,
      lastName,
      email,
      phone: phone || "",
      company,
      businessType,
      message,
      status: "pending",
      created_at: timestamp(),
      updated_at: timestamp(),
    };

    const docRef = await db.collection(COLLECTION_NAME).add(quoteData);

    res.status(201).json({
      id: docRef.id,
      message: "Quote request created successfully",
    });
  } catch (error) {
    console.error("Error creating quote:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update quote status
app.patch("/api/quotes/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "reviewed",
      "quoted",
      "accepted",
      "rejected",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status. Must be one of: " + validStatuses.join(", "),
      });
    }

    const docRef = db.collection(COLLECTION_NAME).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Quote not found" });
    }

    await docRef.update({
      status,
      updated_at: timestamp(),
    });

    res.json({ message: "Quote status updated successfully" });
  } catch (error) {
    console.error("Error updating quote status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update entire quote
app.put("/api/quotes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      businessType,
      message,
      status,
    } = req.body;

    // Validation
    if (
      !firstName ||
      !lastName ||
      !email ||
      !company ||
      !businessType ||
      !message
    ) {
      return res.status(400).json({
        error:
          "Missing required fields: firstName, lastName, email, company, businessType, message",
      });
    }

    const docRef = db.collection(COLLECTION_NAME).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Quote not found" });
    }

    const updateData = {
      firstName,
      lastName,
      email,
      phone: phone || "",
      company,
      businessType,
      message,
      status: status || "pending",
      updated_at: timestamp(),
    };

    await docRef.update(updateData);

    res.json({ message: "Quote updated successfully" });
  } catch (error) {
    console.error("Error updating quote:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete quote
app.delete("/api/quotes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const docRef = db.collection(COLLECTION_NAME).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Quote not found" });
    }

    await docRef.delete();

    res.json({ message: "Quote deleted successfully" });
  } catch (error) {
    console.error("Error deleting quote:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend: Open index.html in browser`);
  console.log(`API Health: http://localhost:${PORT}/health`);
  console.log("Connected to Firebase Firestore");
});
