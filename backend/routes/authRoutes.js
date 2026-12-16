
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { authenticateToken } = require("../middleware/authMiddleware");
const router = express.Router();

// Generate a login token
function generateToken(user) {
    return jwt.sign(
        {
            user_id: user.user_id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
    );
}

// PATIENT REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const { full_name, email, password, phone } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required."
            });
        }

        const cleanName = full_name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2 || cleanName.length > 120) {
            return res.status(400).json({
                success: false,
                message: "Name must contain between 2 and 120 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "Password is too long."
            });
        }

        if (phone && (typeof phone !== "string" || phone.length > 20)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        const [existingUsers] = await db.execute(
            "SELECT user_id FROM users WHERE email = ? LIMIT 1",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        // Public registration ALWAYS creates a patient.
        // The client cannot choose provider or admin roles.
        const [result] = await db.execute(
            `INSERT INTO users
             (full_name, email, password_hash, role, phone)
             VALUES (?, ?, ?, 'patient', ?)`,
            [cleanName, cleanEmail, passwordHash, phone || null]
        );

        return res.status(201).json({
            success: true,
            message: "Patient account created successfully.",
            user_id: result.insertId
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});


// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [users] = await db.execute(
            `SELECT user_id, full_name, email, password_hash, role, is_active
             FROM users
             WHERE email = ?
             LIMIT 1`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: "This account is currently inactive."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing.");

            return res.status(500).json({
                success: false,
                message: "Authentication configuration error."
            });
        }

        // Find facilities assigned to this provider account.
 
let providerIds = [];
let providerFacilities = [];

if (user.role === "provider") {
    const [assignments] = await db.execute(
        `SELECT
            p.provider_id,
            p.provider_name,
            p.provider_type
         FROM provider_users pu
         JOIN providers p ON p.provider_id = pu.provider_id
         WHERE pu.user_id = ?
           AND p.is_active = TRUE
           AND p.verification_status = 'verified'`,
        [user.user_id]
    );

    providerFacilities = assignments;

    providerIds = assignments.map(
        row => row.provider_id
    );

    if (providerFacilities.length === 0) {
        return res.status(403).json({
            success: false,
            message: "No verified provider facility is linked to this account."
        });
    }
}

        const token = generateToken(user);

        return res.json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                provider_ids: providerIds,
                provider_facilities: providerFacilities
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});


// GET CURRENT LOGGED-IN USER
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT user_id, full_name, email, role, phone, is_active
             FROM users
             WHERE user_id = ?
             LIMIT 1`,
            [req.user.user_id]
        );

        if (users.length === 0 || !users[0].is_active) {
            return res.status(401).json({
                success: false,
                message: "Account not found or inactive."
            });
        }

        const user = users[0];

       
let providerIds = [];
let providerFacilities = [];

if (user.role === "provider") {
    const [assignments] = await db.execute(
        `SELECT
            p.provider_id,
            p.provider_name,
            p.provider_type
         FROM provider_users pu
         JOIN providers p ON p.provider_id = pu.provider_id
         WHERE pu.user_id = ?
           AND p.is_active = TRUE
           AND p.verification_status = 'verified'`,
        [user.user_id]
    );

    providerFacilities = assignments;

    providerIds = assignments.map(
        row => row.provider_id
    );
}

        return res.json({
            success: true,
            user: {
                ...user,
                provider_ids: providerIds,
                provider_facilities: providerFacilities
                
            }
        });

    } catch (error) {
        console.error("Current user error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve account details."
        });
    }
});

module.exports = router;
