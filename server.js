require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

/* ================= AUTH MIDDLEWARE ================= */

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "No token provided" });

    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: "Invalid or expired token" });
        req.user = decoded;
        next();
    });
}

/* ================= ROLE MIDDLEWARE ================= */

function roleMiddleware(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Role not allowed" });
        }
        next();
    };
}

/* ================= ABAC MIDDLEWARE ================= */

function departmentMiddleware(department) {
    return (req, res, next) => {
        if (req.user.department !== department) {
            return res.status(403).json({ message: "Department access denied" });
        }
        next();
    };
}

/* ================= WORKING HOURS RULE ================= */

function workingHoursOnly(req, res, next) {
    const hour = new Date().getHours();
    if (hour < 8 || hour > 17) {
        return res.status(403).json({ message: "Access allowed only during working hours" });
    }
    next();
}

/* ================= VALIDATION MIDDLEWARE ================= */

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

/* ================= REGISTER ================= */

app.post('/api/register', [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['admin', 'user', 'manager']).withMessage('Invalid role'),
    body('department').optional().isString()
], handleValidationErrors, async (req, res) => {
    const { username, password, role, department } = req.body;

    db.query("SELECT * FROM users WHERE username = ?", [username], async (err, result) => {
        if (result.length > 0) {
            return res.status(400).json({ message: "Username already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (username, password, role, department) VALUES (?, ?, ?, ?)",
            [username, hashedPassword, role, department],
            (err) => {
                if (err) return res.status(500).json(err);
                res.json({ message: "User registered successfully" });
            }
        );
    });
});

/* ================= LOGIN ================= */

app.post('/api/login', [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
], handleValidationErrors, (req, res) => {
    const { username, password } = req.body;

    db.query("SELECT * FROM users WHERE username = ?", [username], async (err, users) => {
        if (users.length === 0) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const user = users[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, department: user.department },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });
    });
});

/* ================= ADMIN ONLY ================= */

app.get('/api/admin', authMiddleware, roleMiddleware('admin'), (req, res) => {
    res.json({ message: "Admin access granted" });
});

/* ================= FINANCE DEPARTMENT ================= */

app.get('/api/finance', authMiddleware, departmentMiddleware('Finance'), (req, res) => {
    res.json({ message: "Finance access granted" });
});

/* ================= RESOURCE OWNERSHIP ================= */

app.get('/api/profile/:id', authMiddleware, (req, res) => {
    const requestedId = req.params.id;

    if (req.user.role !== 'admin' && req.user.id != requestedId) {
        return res.status(403).json({ message: "Access denied" });
    }

    res.json({ message: "Profile access granted" });
});

/* ================= CUSTOM RULE ================= */

app.get('/api/work', authMiddleware, workingHoursOnly, (req, res) => {
    res.json({ message: "Access allowed during working hours" });
});

/* ================= SERVER ================= */

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
