const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3002;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

// Database setup
const db = new sqlite3.Database('./hotel_management.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables with proper error handling
function initializeDatabase() {
    console.log('🔄 Reconstructing database with fresh schema...');
    
    try {
        // Drop existing tables to start fresh - do this sequentially
        db.serialize(() => {
            db.run('DROP TABLE IF EXISTS room_prices');
            db.run('DROP TABLE IF EXISTS rooms'); 
            db.run('DROP TABLE IF EXISTS bookings');
            db.run('DROP TABLE IF EXISTS users');
            
            // Create tables in proper order after drops are complete
            createUsersTable();
        });
    } catch (error) {
        console.error('❌ Critical error during database initialization:', error);
        // Try to continue with basic setup
        createUsersTable();
    }
}

function createUsersTable() {
    db.run(`CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('❌ Error creating users table:', err);
            // Continue anyway to prevent complete failure
            createBookingsTable();
        } else {
            console.log('✅ Users table created');
            createBookingsTable();
        }
    });
}

function createBookingsTable() {
    db.run(`CREATE TABLE bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        age INTEGER,
        nationality TEXT,
        id_type TEXT,
        id_number TEXT,
        address TEXT,
        hotel_venue TEXT NOT NULL,
        package_type TEXT NOT NULL,
        num_rooms INTEGER NOT NULL,
        num_guests INTEGER NOT NULL,
        total_guests INTEGER,
        guests_per_room TEXT,
        additional_guests TEXT,
        booking_date DATE NOT NULL,
        booking_time TIME NOT NULL,
        check_in_date DATE,
        check_out_date DATE,
        actual_check_in DATETIME,
        actual_check_out DATETIME,
        check_in_notes TEXT,
        check_out_notes TEXT,
        additional_charges DECIMAL(10,2) DEFAULT 0,
        damage_charges DECIMAL(10,2) DEFAULT 0,
        parking_facilities TEXT DEFAULT 'No',
        special_instructions TEXT,
        tax_amount DECIMAL(10,2),
        total_amount DECIMAL(10,2),
        payment_method TEXT DEFAULT 'Card',
        payment_status TEXT DEFAULT 'pending',
        status TEXT DEFAULT 'pending',
        room_numbers TEXT,
        otp_code TEXT,
        confirmation_code TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`, (err) => {
        if (err) {
            console.error('❌ Error creating bookings table:', err);
            // Continue anyway to prevent complete failure
            createRoomsTable();
        } else {
            console.log('✅ Bookings table created');
            createRoomsTable();
        }
    });
}

function createRoomsTable() {
    db.run(`CREATE TABLE rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venue TEXT NOT NULL,
        room_number INTEGER NOT NULL,
        room_type TEXT NOT NULL DEFAULT 'Standard',
        floor_number INTEGER,
        is_occupied BOOLEAN DEFAULT 0,
        occupied_by_booking_id INTEGER,
        guest_name TEXT,
        check_in_date DATE,
        check_out_date DATE,
        actual_check_in DATETIME,
        actual_check_out DATETIME,
        last_cleaned DATETIME,
        last_maintenance DATETIME,
        room_status TEXT DEFAULT 'available',
        maintenance_notes TEXT,
        maintenance_type TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(venue, room_number),
        FOREIGN KEY (occupied_by_booking_id) REFERENCES bookings (id)
    )`, (err) => {
        if (err) {
            console.error('❌ Error creating rooms table:', err);
            // Continue anyway to prevent complete failure
            createRoomPricesTable();
        } else {
            console.log('✅ Rooms table created');
            createRoomPricesTable();
        }
    });
}

function createRoomPricesTable() {
    db.run(`CREATE TABLE room_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venue TEXT NOT NULL,
        package_type TEXT NOT NULL,
        price_per_room DECIMAL(10,2) NOT NULL,
        seasonal_multiplier DECIMAL(3,2) DEFAULT 1.0,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(venue, package_type)
    )`, (err) => {
        if (err) {
            console.error('❌ Error creating room_prices table:', err);
            // Continue anyway to prevent complete failure
        } else {
            console.log('✅ Room prices table created');
        }
        
        // Always try to initialize data, even if there were errors
        console.log('🔄 Initializing default data...');
        createAdminUser(() => {
            console.log('🏨 Creating 160 rooms across 8 venues...');
            initializeRooms();
            console.log('💰 Setting up dynamic pricing...');
            initializeRoomPrices();
        });
    });
}

// Initialize all default data (now handled in callback chain)

function createAdminUser(callback) {
    const adminPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (name, email, password, role, phone) 
            VALUES (?, ?, ?, ?, ?)`, 
            ['Hotel Admin', 'admin@arjunhotel.com', adminPassword, 'admin', '+91-9876543210'], 
            (err) => {
        if (err) {
            console.error('❌ Error creating admin user:', err);
        } else {
            console.log('✅ Admin user created: admin@arjunhotel.com / admin123');
        }
        // Call callback regardless of success/failure to continue initialization
        if (callback) callback();
    });
}

// Initialize rooms with better structure
function initializeRooms() {
    const venues = ['Matheran', 'Kashmir', 'Mumbai', 'Surat', 'Kerala', 'Diu', 'Rajasthan', 'Chennai'];
    const roomTypes = ['Standard', 'Deluxe', 'Premium', 'Suite'];
    
    let roomsCreated = 0;
    const totalRooms = venues.length * 20;
    
    venues.forEach((venue, venueIndex) => {
        // Create 20 rooms per venue (101-120)
        for (let roomNum = 101; roomNum <= 120; roomNum++) {
            const floor = Math.floor(roomNum / 100);
            const roomType = roomTypes[Math.floor(Math.random() * roomTypes.length)];
            
            db.run(`INSERT INTO rooms (venue, room_number, room_type, floor_number, room_status) 
                    VALUES (?, ?, ?, ?, ?)`, 
                   [venue, roomNum, roomType, floor, 'available'], 
                   (err) => {
                if (err) {
                    console.error(`❌ Error creating room ${venue}-${roomNum}:`, err);
                } else {
                    roomsCreated++;
                    if (roomsCreated === totalRooms) {
                        console.log(`✅ ${totalRooms} rooms created successfully!`);
                    }
                }
            });
        }
    });
}

// Initialize room prices with better pricing structure
function initializeRoomPrices() {
    const venues = ['Matheran', 'Kashmir', 'Mumbai', 'Surat', 'Kerala', 'Diu', 'Rajasthan', 'Chennai'];
    const packages = ['Standard', 'Deluxe', 'Premium', 'Suite'];
    
    // Different base prices for different venues
    const venuePriceMultipliers = {
        'Mumbai': 1.5, 'Kashmir': 1.3, 'Kerala': 1.2, 'Rajasthan': 1.1,
        'Chennai': 1.0, 'Surat': 0.9, 'Diu': 0.8, 'Matheran': 0.7
    };
    
    const basePrices = { 
        'Standard': 1500, 
        'Deluxe': 2500, 
        'Premium': 4000, 
        'Suite': 6500 
    };
    
    let pricesCreated = 0;
    const totalPrices = venues.length * packages.length;
    
    venues.forEach(venue => {
        packages.forEach(packageType => {
            const basePrice = basePrices[packageType];
            const multiplier = venuePriceMultipliers[venue] || 1.0;
            const finalPrice = Math.round(basePrice * multiplier);
            
            db.run(`INSERT INTO room_prices (venue, package_type, price_per_room, seasonal_multiplier) 
                    VALUES (?, ?, ?, ?)`,
                   [venue, packageType, finalPrice, 1.0], 
                   (err) => {
                if (err) {
                    console.error(`❌ Error creating price ${venue}-${packageType}:`, err);
                } else {
                    pricesCreated++;
                    if (pricesCreated === totalPrices) {
                        console.log(`✅ ${totalPrices} price entries created successfully!`);
                        console.log('🎉 Database reconstruction completed!');
                    }
                }
            });
        });
    });
}

// Authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

// Routes

// User registration
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', 
           [name, email, hashedPassword], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Email already exists' });
            }
            return res.status(500).json({ error: 'Registration failed' });
        }
        res.json({ message: 'User registered successfully', userId: this.lastID });
    });
});

// User login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    console.log('Login attempt:', { email, password: '***' });
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) {
            console.error('Database error during login:', err);
            return res.status(500).json({ error: 'Login failed' });
        }
        
        console.log('User found:', user ? { id: user.id, email: user.email, role: user.role } : 'No user found');
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials - user not found' });
        }
        
        const passwordMatch = bcrypt.compareSync(password, user.password);
        console.log('Password match:', passwordMatch);
        
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials - wrong password' });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('Login successful for:', user.email);
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    });
});

// Create booking with enhanced features
app.post('/api/bookings', (req, res) => {
    console.log('Received booking request:', req.body);
    
    const {
        name, email, phone, hotel_venue, package_type, num_rooms, num_guests, 
        booking_date, booking_time, check_in_date, check_out_date, total_amount
    } = req.body;

    // Basic validation
    if (!name || !email || !hotel_venue || !package_type) {
        console.log('Validation failed - missing required fields');
        return res.status(400).json({ 
            error: 'Required fields are missing: name, email, hotel_venue, package_type' 
        });
    }

    // Generate dynamic OTP and confirmation code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const confirmationCode = `ARJ-${Date.now()}`;

    // Prepare booking data
    const bookingData = {
        name: name,
        email: email,
        phone: phone || '',
        hotel_venue: hotel_venue,
        package_type: package_type,
        num_rooms: parseInt(num_rooms) || 1,
        num_guests: parseInt(num_guests) || 1,
        booking_date: booking_date || new Date().toISOString().split('T')[0],
        booking_time: booking_time || new Date().toTimeString().split(' ')[0],
        check_in_date: check_in_date || booking_date,
        check_out_date: check_out_date || booking_date,
        total_amount: parseFloat(total_amount) || 0,
        status: 'pending'
    };

    console.log('Processed booking data:', bookingData);

    // Insert booking into database
    db.run(`INSERT INTO bookings (
        name, email, phone, hotel_venue, package_type, num_rooms, num_guests,
        booking_date, booking_time, check_in_date, check_out_date, total_amount, 
        status, otp_code, confirmation_code, payment_method, payment_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
        bookingData.name,
        bookingData.email, 
        bookingData.phone,
        bookingData.hotel_venue,
        bookingData.package_type,
        bookingData.num_rooms,
        bookingData.num_guests,
        bookingData.booking_date,
        bookingData.booking_time,
        bookingData.check_in_date,
        bookingData.check_out_date,
        bookingData.total_amount,
        bookingData.status,
        otpCode,
        confirmationCode,
        'Card',
        'pending'
    ], function(err) {
        if (err) {
            console.error('Booking creation error:', err);
            console.error('Error details:', err.message);
            return res.status(500).json({ 
                error: 'Failed to create booking', 
                details: err.message 
            });
        }

        const bookingId = this.lastID;
        console.log('Booking created successfully with ID:', bookingId);

        // Return success response
        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            bookingId: bookingId,
            confirmationCode: confirmationCode,
            otpCode: otpCode,
            status: bookingData.status,
            data: {
                id: bookingId,
                name: bookingData.name,
                email: bookingData.email,
                hotel_venue: bookingData.hotel_venue,
                package_type: bookingData.package_type,
                num_rooms: bookingData.num_rooms,
                num_guests: bookingData.num_guests,
                check_in_date: bookingData.check_in_date,
                check_out_date: bookingData.check_out_date,
                total_amount: bookingData.total_amount
            }
        });
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    db.get("SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name='bookings'", (err, row) => {
        if (err) {
            return res.status(500).json({ 
                status: 'error', 
                message: 'Database error',
                error: err.message 
            });
        }
        
        res.json({ 
            status: 'ok', 
            message: 'Server is running',
            database: row.count > 0 ? 'bookings table exists' : 'bookings table missing',
            timestamp: new Date().toISOString()
        });
    });
});

// Get all bookings (admin only)
app.get('/api/bookings', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, venue, date } = req.query;
    let query = 'SELECT * FROM bookings WHERE 1=1';
    let params = [];

    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }
    if (venue) {
        query += ' AND hotel_venue = ?';
        params.push(venue);
    }
    if (date) {
        query += ' AND booking_date = ?';
        params.push(date);
    }

    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, bookings) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch bookings' });
        }
        res.json(bookings);
    });
});

// Update booking status
app.put('/api/bookings/:id/status', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    db.run('UPDATE bookings SET status = ? WHERE id = ?', [status, id], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to update booking' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        res.json({ message: 'Booking status updated successfully' });
    });
});

// Delete booking
app.delete('/api/bookings/:id', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;

    db.run('DELETE FROM bookings WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete booking' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        res.json({ message: 'Booking deleted successfully' });
    });
});

// Get booking statistics
app.get('/api/stats', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    // Get statistics with individual queries to avoid SQLite aggregate issues
    db.get('SELECT COUNT(*) as total FROM bookings', (err, totalResult) => {
        if (err) {
            console.error('Total count error:', err);
            return res.status(500).json({ error: 'Failed to fetch statistics' });
        }

        db.get('SELECT COUNT(*) as pending FROM bookings WHERE status = ?', ['pending'], (err, pendingResult) => {
            if (err) {
                console.error('Pending count error:', err);
                return res.status(500).json({ error: 'Failed to fetch statistics' });
            }

            db.get('SELECT COUNT(*) as confirmed FROM bookings WHERE status = ?', ['confirmed'], (err, confirmedResult) => {
                if (err) {
                    console.error('Confirmed count error:', err);
                    return res.status(500).json({ error: 'Failed to fetch statistics' });
                }

                db.get('SELECT COUNT(*) as cancelled FROM bookings WHERE status = ?', ['cancelled'], (err, cancelledResult) => {
                    if (err) {
                        console.error('Cancelled count error:', err);
                        return res.status(500).json({ error: 'Failed to fetch statistics' });
                    }

                    db.get('SELECT COUNT(*) as completed FROM bookings WHERE status = ?', ['completed'], (err, completedResult) => {
                        if (err) {
                            console.error('Completed count error:', err);
                            return res.status(500).json({ error: 'Failed to fetch statistics' });
                        }

                        db.get('SELECT SUM(total_amount) as revenue FROM bookings WHERE status IN (?, ?)', ['confirmed', 'completed'], (err, revenueResult) => {
                            if (err) {
                                console.error('Revenue sum error:', err);
                                return res.status(500).json({ error: 'Failed to fetch statistics' });
                            }

                            db.all('SELECT hotel_venue, COUNT(*) as count FROM bookings GROUP BY hotel_venue ORDER BY count DESC LIMIT 5', (err, venuesResult) => {
                                if (err) {
                                    console.error('Venues error:', err);
                                    return res.status(500).json({ error: 'Failed to fetch statistics' });
                                }

                                const stats = {
                                    total: totalResult.total || 0,
                                    pending: pendingResult.pending || 0,
                                    confirmed: confirmedResult.confirmed || 0,
                                    cancelled: cancelledResult.cancelled || 0,
                                    completed: completedResult.completed || 0,
                                    revenue: revenueResult.revenue || 0,
                                    topVenues: venuesResult || []
                                };

                                console.log('Sending stats:', stats);
                                res.json(stats);
                            });
                        });
                    });
                });
            });
        });
    });
});

// Get room status for a venue
app.get('/api/rooms/:venue', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue } = req.params;
    
    db.all(`SELECT r.*, b.name as guest_name, b.booking_date, b.check_out_date 
            FROM rooms r 
            LEFT JOIN bookings b ON r.occupied_by_booking_id = b.id 
            WHERE r.venue = ? 
            ORDER BY r.room_number`, [venue], (err, rooms) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch room data' });
        }
        
        const availableRooms = rooms.filter(room => !room.is_occupied);
        const occupiedRooms = rooms.filter(room => room.is_occupied);
        
        res.json({
            venue,
            totalRooms: rooms.length,
            availableCount: availableRooms.length,
            occupiedCount: occupiedRooms.length,
            availableRooms: availableRooms.map(r => r.room_number),
            occupiedRooms: occupiedRooms.map(r => ({
                roomNumber: r.room_number,
                guestName: r.guest_name,
                bookingDate: r.booking_date,
                checkOutDate: r.check_out_date
            })),
            allRooms: rooms
        });
    });
});

// Get all venues room summary
app.get('/api/rooms-summary', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    db.all(`SELECT venue, 
                   COUNT(*) as total_rooms,
                   SUM(CASE WHEN is_occupied = 1 THEN 1 ELSE 0 END) as occupied_rooms,
                   SUM(CASE WHEN is_occupied = 0 THEN 1 ELSE 0 END) as available_rooms
            FROM rooms 
            GROUP BY venue 
            ORDER BY venue`, (err, summary) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch room summary' });
        }
        res.json(summary);
    });
});

// Get room prices
app.get('/api/room-prices', (req, res) => {
    const { venue } = req.query;
    let query = 'SELECT * FROM room_prices';
    let params = [];
    
    if (venue) {
        query += ' WHERE venue = ?';
        params.push(venue);
    }
    
    query += ' ORDER BY venue, package_type';
    
    db.all(query, params, (err, prices) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch room prices' });
        }
        res.json(prices);
    });
});

// Update room prices (admin only)
app.put('/api/room-prices', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, package_type, price_per_room } = req.body;
    
    if (!venue || !package_type || !price_per_room) {
        return res.status(400).json({ error: 'Venue, package type, and price are required' });
    }

    db.run(`INSERT OR REPLACE INTO room_prices (venue, package_type, price_per_room, updated_at) 
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
           [venue, package_type, price_per_room], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to update room price' });
        }
        res.json({ message: 'Room price updated successfully' });
    });
});

// Refresh price cache endpoint (for user website updates)
app.post('/api/refresh-prices', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, package_type, price } = req.body;
    
    // Log the price update for monitoring
    console.log(`Price updated: ${venue} - ${package_type} - ₹${price}`);
    
    // Here you could implement cache invalidation, websocket notifications, etc.
    // For now, we'll just acknowledge the update
    res.json({ 
        message: 'Price refresh notification received',
        venue,
        package_type,
        price,
        timestamp: new Date().toISOString()
    });
});

// Check booking status and room availability
app.get('/api/booking-status/:id', (req, res) => {
    const { id } = req.params;
    
    db.get(`SELECT b.*, 
                   CASE WHEN b.room_numbers IS NOT NULL THEN 'confirmed' ELSE b.status END as current_status
            FROM bookings b 
            WHERE b.id = ?`, [id], (err, booking) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch booking status' });
        }
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        res.json({
            booking,
            isConfirmed: booking.current_status === 'confirmed',
            roomNumbers: booking.room_numbers ? booking.room_numbers.split(',') : null
        });
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    db.get('SELECT COUNT(*) as count FROM sqlite_master WHERE type="table"', (err, result) => {
        if (err) {
            return res.status(500).json({ 
                status: 'error', 
                message: 'Database connection failed',
                error: err.message 
            });
        }
        
        res.json({ 
            status: 'ok', 
            message: 'Server is running',
            tables: result.count,
            timestamp: new Date().toISOString()
        });
    });
});

// Debug endpoint to check if admin user exists
app.get('/api/debug/admin', (req, res) => {
    db.get('SELECT id, name, email, role FROM users WHERE email = ?', ['admin@arjunhotel.com'], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error', details: err.message });
        }
        
        if (user) {
            res.json({ 
                message: 'Admin user found', 
                user: { id: user.id, name: user.name, email: user.email, role: user.role }
            });
        } else {
            res.json({ message: 'Admin user not found' });
        }
    });
});

// Debug endpoint to check database contents
app.get('/api/debug/bookings', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    db.all('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 10', (err, bookings) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch debug data' });
        }
        res.json({
            bookings,
            count: bookings.length,
            sample: bookings[0] || null
        });
    });
});

// Get check-in/check-out data for dashboard
app.get('/api/checkin-data', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, status, date } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const targetDate = date || today;

    // Build the query with filters
    let whereConditions = ['1=1'];
    let params = [];

    if (venue) {
        whereConditions.push('hotel_venue = ?');
        params.push(venue);
    }

    if (status) {
        whereConditions.push('status = ?');
        params.push(status);
    }

    // Filter by check-in date for today's operations
    whereConditions.push('DATE(check_in_date) = ?');
    params.push(targetDate);

    const query = `
        SELECT DISTINCT
            id,
            name,
            email,
            phone,
            hotel_venue,
            check_in_date,
            check_out_date,
            status,
            room_numbers,
            num_rooms,
            num_guests,
            package_type,
            total_amount,
            actual_check_in,
            actual_check_out,
            booking_date,
            booking_time
        FROM bookings 
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY 
            CASE status 
                WHEN 'pending' THEN 0
                WHEN 'confirmed' THEN 1 
                WHEN 'checked_in' THEN 2 
                WHEN 'checked_out' THEN 3 
                ELSE 4 
            END,
            id ASC
    `;

    db.all(query, params, (err, bookings) => {
        if (err) {
            console.error('Check-in data query error:', err);
            return res.status(500).json({ error: 'Failed to fetch check-in data' });
        }

        // Calculate statistics
        const stats = {
            pendingCheckins: bookings.filter(b => b.status === 'confirmed').length,
            pendingCheckouts: bookings.filter(b => b.status === 'checked_in').length,
            currentOccupancy: bookings.filter(b => b.status === 'checked_in').length,
            totalBookings: bookings.length
        };

        res.json({
            bookings: bookings,
            stats: stats,
            date: targetDate
        });
    });
});

// Confirm booking with room assignment
app.post('/api/confirm-booking/:bookingId', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { bookingId } = req.params;
    const { roomNumbers } = req.body; // Array of room numbers
    
    if (!roomNumbers || roomNumbers.length === 0) {
        return res.status(400).json({ error: 'Room numbers are required' });
    }

    // First, get the booking details
    db.get('SELECT * FROM bookings WHERE id = ?', [bookingId], (err, booking) => {
        if (err) {
            console.error('Error fetching booking:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        // Check if all requested rooms are available
        const roomCheckPromises = roomNumbers.map(roomNum => {
            return new Promise((resolve, reject) => {
                db.get('SELECT * FROM rooms WHERE venue = ? AND room_number = ? AND is_occupied = 0', 
                       [booking.hotel_venue, roomNum], (err, room) => {
                    if (err) reject(err);
                    else if (!room) reject(new Error(`Room ${roomNum} not available in ${booking.hotel_venue}`));
                    else resolve(room);
                });
            });
        });

        Promise.all(roomCheckPromises)
            .then(availableRooms => {
                // All rooms are available, proceed with assignment
                const roomNumbersStr = roomNumbers.join(',');
                
                // Update booking with room numbers and confirm status
                db.run(`UPDATE bookings SET 
                        status = 'confirmed',
                        room_numbers = ?,
                        updated_at = CURRENT_TIMESTAMP
                        WHERE id = ?`, 
                       [roomNumbersStr, bookingId], function(err) {
                    if (err) {
                        console.error('Error updating booking:', err);
                        return res.status(500).json({ error: 'Failed to confirm booking' });
                    }

                    // Update room status to occupied
                    const roomUpdatePromises = roomNumbers.map(roomNum => {
                        return new Promise((resolve, reject) => {
                            db.run(`UPDATE rooms SET 
                                    is_occupied = 1,
                                    occupied_by_booking_id = ?,
                                    guest_name = ?,
                                    check_in_date = ?,
                                    check_out_date = ?
                                    WHERE venue = ? AND room_number = ?`,
                                   [bookingId, booking.name, booking.check_in_date, booking.check_out_date, booking.hotel_venue, roomNum],
                                   (err) => {
                                if (err) reject(err);
                                else resolve();
                            });
                        });
                    });

                    Promise.all(roomUpdatePromises)
                        .then(() => {
                            res.json({ 
                                message: 'Booking confirmed and rooms assigned successfully',
                                bookingId: bookingId,
                                roomNumbers: roomNumbers,
                                venue: booking.hotel_venue
                            });
                        })
                        .catch(err => {
                            console.error('Error updating rooms:', err);
                            res.status(500).json({ error: 'Booking confirmed but room update failed' });
                        });
                });
            })
            .catch(err => {
                console.error('Room availability check failed:', err);
                res.status(400).json({ error: err.message });
            });
    });
});

// Check-in guest
app.post('/api/checkin/:bookingId', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { bookingId } = req.params;
    const { actualCheckInTime, notes } = req.body;
    
    const checkInTime = actualCheckInTime || new Date().toISOString();

    // Update booking with check-in information
    db.run(`UPDATE bookings SET 
            status = 'checked_in',
            actual_check_in = ?,
            check_in_notes = ?,
            updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`, 
           [checkInTime, notes || '', bookingId], function(err) {
        if (err) {
            console.error('Check-in error:', err);
            return res.status(500).json({ error: 'Failed to process check-in' });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        // Update room status to occupied
        db.run(`UPDATE rooms SET 
                room_status = 'occupied',
                actual_check_in = ?
                WHERE occupied_by_booking_id = ?`,
               [checkInTime, bookingId], (roomErr) => {
            if (roomErr) {
                console.error('Room update error:', roomErr);
            }
        });

        res.json({ 
            message: 'Guest checked in successfully',
            checkInTime: checkInTime
        });
    });
});

// Check-out guest
app.post('/api/checkout/:bookingId', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { bookingId } = req.params;
    const { actualCheckOutTime, notes, additionalCharges, damageCharges } = req.body;
    
    const checkOutTime = actualCheckOutTime || new Date().toISOString();

    // Update booking with check-out information
    db.run(`UPDATE bookings SET 
            status = 'checked_out',
            actual_check_out = ?,
            check_out_notes = ?,
            additional_charges = ?,
            damage_charges = ?,
            updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`, 
           [checkOutTime, notes || '', additionalCharges || 0, damageCharges || 0, bookingId], function(err) {
        if (err) {
            console.error('Check-out error:', err);
            return res.status(500).json({ error: 'Failed to process check-out' });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        // Update room status to cleaning required
        db.run(`UPDATE rooms SET 
                is_occupied = 0,
                room_status = 'cleaning_required',
                actual_check_out = ?,
                guest_name = NULL,
                occupied_by_booking_id = NULL
                WHERE occupied_by_booking_id = ?`,
               [checkOutTime, bookingId], (roomErr) => {
            if (roomErr) {
                console.error('Room update error:', roomErr);
            }
        });

        res.json({ 
            message: 'Guest checked out successfully',
            checkOutTime: checkOutTime,
            totalCharges: (additionalCharges || 0) + (damageCharges || 0)
        });
    });
});

// Get check-in/check-out history
app.get('/api/checkin-history', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { date, venue, status } = req.query;
    let query = `SELECT b.*, 
                        r.room_number, r.room_type, r.floor_number
                 FROM bookings b
                 LEFT JOIN rooms r ON r.occupied_by_booking_id = b.id
                 WHERE b.status IN ('checked_in', 'checked_out')`;
    let params = [];

    if (date) {
        query += ' AND DATE(b.actual_check_in) = ?';
        params.push(date);
    }
    if (venue) {
        query += ' AND b.hotel_venue = ?';
        params.push(venue);
    }
    if (status) {
        query += ' AND b.status = ?';
        params.push(status);
    }

    query += ' ORDER BY b.actual_check_in DESC';

    db.all(query, params, (err, records) => {
        if (err) {
            console.error('Check-in history error:', err);
            return res.status(500).json({ error: 'Failed to fetch check-in history' });
        }
        res.json(records);
    });
});

// Update room maintenance status
app.put('/api/rooms/:roomId/maintenance', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { roomId } = req.params;
    const { status, notes, maintenanceType } = req.body;
    
    const validStatuses = ['available', 'occupied', 'cleaning_required', 'maintenance', 'out_of_order'];
    
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid room status' });
    }

    db.run(`UPDATE rooms SET 
            room_status = ?,
            maintenance_notes = ?,
            maintenance_type = ?,
            last_maintenance = CURRENT_TIMESTAMP
            WHERE id = ?`,
           [status, notes || '', maintenanceType || '', roomId], function(err) {
        if (err) {
            console.error('Room maintenance update error:', err);
            return res.status(500).json({ error: 'Failed to update room status' });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }

        res.json({ message: 'Room status updated successfully' });
    });
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Add room endpoint
app.post('/api/rooms', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, room_number, room_type } = req.body;
    
    if (!venue || !room_number || !room_type) {
        return res.status(400).json({ error: 'Venue, room number, and room type are required' });
    }

    const floor = Math.floor(room_number / 100);
    
    db.run(`INSERT INTO rooms (venue, room_number, room_type, floor_number, room_status) 
            VALUES (?, ?, ?, ?, ?)`, 
           [venue, room_number, room_type, floor, 'available'], 
           function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Room number already exists for this venue' });
            }
            return res.status(500).json({ error: 'Failed to add room' });
        }
        res.json({ 
            message: 'Room added successfully', 
            roomId: this.lastID,
            room: { venue, room_number, room_type, floor }
        });
    });
});

// Remove room endpoint
app.delete('/api/rooms/:venue/:roomNumber', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, roomNumber } = req.params;
    
    // Check if room is occupied
    db.get('SELECT * FROM rooms WHERE venue = ? AND room_number = ?', [venue, roomNumber], (err, room) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        if (room.is_occupied) {
            return res.status(400).json({ error: 'Cannot remove occupied room' });
        }
        
        // Remove the room
        db.run('DELETE FROM rooms WHERE venue = ? AND room_number = ?', [venue, roomNumber], function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to remove room' });
            }
            
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Room not found' });
            }
            
            res.json({ message: 'Room removed successfully' });
        });
    });
});

// Room maintenance endpoint
app.post('/api/room-maintenance', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, roomNumber, maintenanceType, notes } = req.body;
    
    if (!venue || !roomNumber || !maintenanceType) {
        return res.status(400).json({ error: 'Venue, room number, and maintenance type are required' });
    }

    // Check if room exists
    db.get('SELECT * FROM rooms WHERE venue = ? AND room_number = ?', [venue, roomNumber], (err, room) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!room) {
            return res.status(404).json({ error: `Room ${roomNumber} not found in ${venue}` });
        }

        // Update room status based on maintenance type
        let newStatus = 'maintenance';
        if (maintenanceType === 'cleaning') {
            newStatus = 'cleaning_required';
        }

        db.run(`UPDATE rooms SET 
                room_status = ?,
                maintenance_notes = ?,
                maintenance_type = ?,
                last_maintenance = CURRENT_TIMESTAMP
                WHERE venue = ? AND room_number = ?`, 
               [newStatus, notes || '', maintenanceType, venue, roomNumber], 
               function(err) {
            if (err) {
                console.error('Room maintenance update error:', err);
                return res.status(500).json({ error: 'Failed to update room maintenance status' });
            }

            res.json({ 
                message: `Room ${roomNumber} in ${venue} marked for ${maintenanceType}`,
                roomNumber: roomNumber,
                venue: venue,
                maintenanceType: maintenanceType,
                status: newStatus
            });
        });
    });
});

// Complete room maintenance endpoint
app.post('/api/complete-maintenance', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { venue, roomNumber } = req.body;
    
    if (!venue || !roomNumber) {
        return res.status(400).json({ error: 'Venue and room number are required' });
    }

    // First get the current maintenance notes to preserve them
    db.get('SELECT maintenance_notes, maintenance_type FROM rooms WHERE venue = ? AND room_number = ?', 
           [venue, roomNumber], (err, room) => {
        if (err) {
            console.error('Error fetching room data:', err);
            return res.status(500).json({ error: 'Failed to fetch room data' });
        }
        
        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        // Preserve the maintenance notes and type in completion history
        const completionNotes = room.maintenance_notes ? 
            `${room.maintenance_notes} [Completed on ${new Date().toLocaleString()}]` : 
            `${room.maintenance_type || 'Maintenance'} completed on ${new Date().toLocaleString()}`;
        
        db.run(`UPDATE rooms SET 
                room_status = 'available',
                maintenance_notes = ?,
                maintenance_type = 'completed',
                last_maintenance = CURRENT_TIMESTAMP
                WHERE venue = ? AND room_number = ?`, 
               [completionNotes, venue, roomNumber], 
               function(err) {
            if (err) {
                console.error('Complete maintenance error:', err);
                return res.status(500).json({ error: 'Failed to complete maintenance' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Room not found' });
            }

            res.json({ 
                message: `Room ${roomNumber} in ${venue} maintenance completed and marked as available`,
                roomNumber: roomNumber,
                venue: venue,
                status: 'available',
                completionNotes: completionNotes
            });
        });
    });
});

// Get customers data
app.get('/api/customers', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const query = `
        SELECT 
            email as customer_id,
            name,
            email,
            phone,
            COUNT(id) as total_bookings,
            SUM(total_amount) as total_spent,
            MAX(booking_date) as last_visit,
            CASE 
                WHEN COUNT(id) >= 5 THEN 'VIP'
                WHEN COUNT(id) >= 3 THEN 'Loyal'
                ELSE 'Regular'
            END as status
        FROM bookings 
        GROUP BY email, name, phone
        ORDER BY total_spent DESC
    `;

    db.all(query, [], (err, customers) => {
        if (err) {
            console.error('Customers query error:', err);
            return res.status(500).json({ error: 'Failed to fetch customers data' });
        }

        // Calculate stats
        const stats = {
            totalCustomers: customers.length,
            newCustomers: customers.filter(c => {
                const lastVisit = new Date(c.last_visit);
                const oneMonthAgo = new Date();
                oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                return lastVisit > oneMonthAgo;
            }).length,
            vipCustomers: customers.filter(c => c.status === 'VIP').length,
            loyalCustomers: customers.filter(c => c.status === 'Loyal').length
        };

        res.json({
            customers: customers,
            stats: stats
        });
    });
});

// Get transactions data
app.get('/api/transactions', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, date } = req.query;
    let whereConditions = ['1=1'];
    let params = [];

    if (status && status !== 'all') {
        whereConditions.push('payment_status = ?');
        params.push(status);
    }

    if (date) {
        whereConditions.push('DATE(booking_date) = ?');
        params.push(date);
    }

    const query = `
        SELECT 
            id as transaction_id,
            id as booking_id,
            name as customer,
            total_amount as amount,
            payment_method,
            payment_status as status,
            booking_date as date,
            confirmation_code
        FROM bookings 
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY booking_date DESC
    `;

    db.all(query, params, (err, transactions) => {
        if (err) {
            console.error('Transactions query error:', err);
            return res.status(500).json({ error: 'Failed to fetch transactions data' });
        }

        // Calculate stats
        const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
        const todayRevenue = transactions.filter(t => {
            const transactionDate = new Date(t.date).toDateString();
            const today = new Date().toDateString();
            return transactionDate === today;
        }).reduce((sum, t) => sum + (t.amount || 0), 0);

        const stats = {
            totalRevenue: totalRevenue,
            totalTransactions: transactions.length,
            avgTransaction: transactions.length > 0 ? Math.round(totalRevenue / transactions.length) : 0,
            todayRevenue: todayRevenue
        };

        res.json({
            transactions: transactions,
            stats: stats
        });
    });
});

app.get('/owner', (req, res) => {
    res.sendFile(path.join(__dirname, 'HTML', 'owner-dashboard.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Owner Dashboard: http://localhost:${PORT}/owner`);
    console.log('Default admin credentials: admin@arjunhotel.com / admin123');
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
