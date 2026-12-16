const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());
const providerRoutes = require("./routes/providerRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const matchingRoutes = require("./routes/matchingRoutes");
const providerResponseRoutes = require("./routes/providerResponseRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const authRoutes = require("./routes/authRoutes");

app.use("/api/providers", providerRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/matching", matchingRoutes);
app.use("/api/provider-responses", providerResponseRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "ResQNet backend is running"
    });
});

app.get("/api/db-check", async (req, res) => {
    try {
        const [rows] = await db.query("SHOW TABLES");

        res.json({
            success: true,
            message: "MySQL connected successfully",
            tables: rows.length
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ResQNet backend running on port ${PORT}`);
});