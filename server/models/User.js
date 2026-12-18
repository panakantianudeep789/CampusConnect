const mongoose = require('mongoose');

/**
 * User Schema
 * Stores authentication credentials and role information.
 * Passwords are stored as bcrypt hashes and excluded from normal queries (select: false).
 */
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false // Never return password hashes in normal queries
        },
        role: {
            type: String,
            enum: ['student', 'admin'],
            default: 'student'
        }
    },
    {
        timestamps: true // Automatically adds createdAt and updatedAt
    }
);

module.exports = mongoose.model('User', userSchema);
