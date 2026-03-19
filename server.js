const express = require('express');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Data files
const DATA_DIR = path.join(__dirname, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const CONTACT_FILE = path.join(DATA_DIR, 'contacts.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(BOOKINGS_FILE)) {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(CONTACT_FILE)) {
    fs.writeFileSync(CONTACT_FILE, JSON.stringify([], null, 2));
}

// Helper functions
const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// ============ ROUTES ============

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Menu page
app.get('/menu', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'menu.html'));
});

// Booking page
app.get('/booking', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'booking.html'));
});

// Contact page
app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

// ============ API ROUTES ============

// Get menu items
app.get('/api/menu', (req, res) => {
    const menu = require('./data/menu.json');
    res.json(menu);
});

// Create booking
app.post('/api/booking', (req, res) => {
    try {
        const { name, phone, email, date, time, guests, tablePreference, specialRequests } = req.body;
        
        // Validation
        if (!name || !phone || !date || !time || !guests) {
            return res.status(400).json({ 
                success: false, 
                message: 'กรุณากรอกข้อมูลที่จำเป็น / Please fill in all required fields' 
            });
        }
        
        const bookings = readJSON(BOOKINGS_FILE);
        
        const newBooking = {
            id: uuidv4(),
            name,
            phone,
            email: email || '',
            date,
            time,
            guests: parseInt(guests),
            tablePreference: tablePreference || 'standard',
            specialRequests: specialRequests || '',
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        bookings.push(newBooking);
        writeJSON(BOOKINGS_FILE, bookings);
        
        res.json({ 
            success: true, 
            message: 'จองโต๊ะสำเร็จ! เราจะติดต่อกลับเพื่อยืนยัน / Booking successful! We will contact you to confirm',
            bookingId: newBooking.id
        });
    } catch (error) {
        console.error('Booking error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'เกิดข้อผิดพลาด กรุณาลองใหม่ / An error occurred, please try again' 
        });
    }
});

// Get all bookings (admin)
app.get('/api/bookings', (req, res) => {
    const bookings = readJSON(BOOKINGS_FILE);
    res.json(bookings);
});

// Submit contact form
app.post('/api/contact', (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        
        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                message: 'กรุณากรอกข้อมูลที่จำเป็น / Please fill in all required fields' 
            });
        }
        
        const contacts = readJSON(CONTACT_FILE);
        
        const newContact = {
            id: uuidv4(),
            name,
            email,
            subject: subject || 'General Inquiry',
            message,
            createdAt: new Date().toISOString()
        };
        
        contacts.push(newContact);
        writeJSON(CONTACT_FILE, contacts);
        
        res.json({ 
            success: true, 
            message: 'ส่งข้อความสำเร็จ! ขอบคุณที่ติดต่อเรา / Message sent successfully! Thank you for contacting us'
        });
    } catch (error) {
        console.error('Contact error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'เกิดข้อผิดพลาด กรุณาลองใหม่ / An error occurred, please try again' 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`☕ ร้านกาแฟ ABC server running on port ${PORT}`);
    console.log(`🌐 http://localhost:${PORT}`);
});

module.exports = app;
