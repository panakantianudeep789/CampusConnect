/**
 * Safe Admin Provisioning Script
 * Creates an initial admin user in MongoDB if one does not already exist.
 * Usage: node utils/seedAdmin.js
 *
 * Note: Public registration (/api/auth/register) always assigns the 'student' role.
 * Admin accounts must be provisioned through this controlled script.
 */
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        const adminEmail = process.env.ADMIN_EMAIL || 'admin@campusconnect.edu';
        const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log(`Admin account already exists: ${adminEmail}`);
            await mongoose.connection.close();
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await User.create({
            name: 'Campus Admin',
            email: adminEmail,
            password: hashedPassword,
            role: 'admin'
        });

        console.log(`Admin account created successfully: ${adminEmail}`);
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed admin:', error.message);
        process.exit(1);
    }
};

seedAdmin();
