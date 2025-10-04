// Debug script to check database and stats
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./hotel_management.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
        return;
    }
    console.log('Connected to SQLite database');
    
    // Check if bookings table exists and has data
    db.all('SELECT COUNT(*) as count FROM bookings', (err, result) => {
        if (err) {
            console.error('Error counting bookings:', err);
            return;
        }
        console.log('Total bookings in database:', result[0].count);
        
        // Get sample booking data
        db.all('SELECT * FROM bookings LIMIT 3', (err, bookings) => {
            if (err) {
                console.error('Error fetching sample bookings:', err);
                return;
            }
            console.log('\nSample bookings:');
            bookings.forEach((booking, index) => {
                console.log(`${index + 1}. ID: ${booking.id}, Name: ${booking.name}, Status: ${booking.status}, Amount: ${booking.total_amount} (Type: ${typeof booking.total_amount})`);
            });
            
            // Test the stats queries
            console.log('\n--- Testing Stats Queries ---');
            
            const queries = [
                { name: 'Total', query: 'SELECT COUNT(*) as total FROM bookings' },
                { name: 'Pending', query: 'SELECT COUNT(*) as pending FROM bookings WHERE status = "pending"' },
                { name: 'Confirmed', query: 'SELECT COUNT(*) as confirmed FROM bookings WHERE status = "confirmed"' },
                { name: 'Cancelled', query: 'SELECT COUNT(*) as cancelled FROM bookings WHERE status = "cancelled"' },
                { name: 'Completed', query: 'SELECT COUNT(*) as completed FROM bookings WHERE status = "completed"' },
                { name: 'Revenue', query: 'SELECT SUM(CAST(total_amount as REAL)) as revenue FROM bookings WHERE status IN ("confirmed", "completed")' }
            ];
            
            queries.forEach(({ name, query }) => {
                db.all(query, (err, result) => {
                    if (err) {
                        console.error(`Error in ${name} query:`, err);
                    } else {
                        console.log(`${name}:`, result[0]);
                    }
                });
            });
            
            // Close database after a short delay
            setTimeout(() => {
                db.close();
                console.log('\nDatabase connection closed');
            }, 1000);
        });
    });
});
