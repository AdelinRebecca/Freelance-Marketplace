const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register User
const register = async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            role,
            country,
            phoneNumber,
            companyName,
            skills,
        } = req.body;

        console.log("Register Request:", req.body);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                error: "Email already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        console.log("Creating user:", email);

        const user = await User.create({
            name: fullName,
            email,
            password: hashedPassword,
            role,
            country,
            phoneNumber,
            companyName,
            skills,
        });

        console.log("User created:", user);

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            }
        );

        res.status(201).json({
            token,
            user,
        });

    } catch (err) {
        console.error("Register Error:", err);

        res.status(500).json({
            error: err.message,
        });
    }
};

// Login User
const login = async (req, res) => {
    try {

        const { email, password } = req.body;

        console.log("Login Request:", email);

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                error: "Invalid email or password",
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                error: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            }
        );

        res.json({
            token,
            user,
        });

    } catch (err) {
        console.error("Login Error:", err);

        res.status(500).json({
            error: err.message,
        });
    }
};

module.exports = {
    register,
    login,
};