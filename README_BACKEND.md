# Hotel Management System with Owner Dashboard

This project now includes a complete backend system with an owner dashboard for managing hotel bookings.

## Features Added

### Backend Features
- **Node.js Express Server** - RESTful API backend
- **SQLite Database** - Lightweight database for storing bookings and users
- **JWT Authentication** - Secure authentication for admin access
- **CORS Support** - Cross-origin resource sharing enabled
- **Booking Management** - Complete CRUD operations for bookings

### Owner Dashboard Features
- **Secure Login** - Admin authentication with JWT tokens
- **Dashboard Overview** - Statistics and recent bookings
- **Booking Management** - View, filter, and manage all bookings
- **Status Updates** - Change booking status (pending, confirmed, cancelled, completed)
- **Analytics** - View top venues and booking statistics
- **Responsive Design** - Works on desktop and mobile devices

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
# For development (with auto-restart)
npm run dev

# For production
npm start
```

### 3. Access the Application
- **Main Website**: http://localhost:3000
- **Owner Dashboard**: http://localhost:3000/owner

### 4. Default Admin Credentials
- **Email**: admin@arjunhotel.com
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get all bookings (admin only)
- `PUT /api/bookings/:id/status` - Update booking status (admin only)
- `DELETE /api/bookings/:id` - Delete booking (admin only)

### Statistics
- `GET /api/stats` - Get booking statistics (admin only)

## Database Schema

### Users Table
- id (Primary Key)
- name
- email (Unique)
- password (Hashed)
- role (customer/admin)
- created_at

### Bookings Table
- id (Primary Key)
- user_id (Foreign Key)
- name
- email
- hotel_venue
- package_type
- num_rooms
- num_guests
- booking_date
- booking_time
- parking_facilities
- special_instructions
- tax_amount
- total_amount
- status (pending/confirmed/cancelled/completed)
- created_at

## File Structure

```
├── server.js                 # Main server file
├── package.json             # Dependencies and scripts
├── hotel_management.db      # SQLite database (auto-created)
├── HTML/
│   └── owner-dashboard.html # Owner dashboard page
├── CSS/
│   └── owner-dashboard.css  # Dashboard styles
├── JS/
│   ├── owner-dashboard.js   # Dashboard functionality
│   └── booking.js          # Updated booking with backend integration
└── README_BACKEND.md       # This file
```

## Usage

### For Customers
1. Visit the main website at http://localhost:3000
2. Register/Login to create an account
3. Make bookings through the booking form
4. Bookings are automatically saved to the database

### For Hotel Owners
1. Visit http://localhost:3000/owner
2. Login with admin credentials
3. View dashboard with booking statistics
4. Manage bookings (view, confirm, cancel, complete, delete)
5. View analytics and reports

## Features Overview

### Dashboard Statistics
- Total bookings count
- Pending bookings count
- Confirmed bookings count
- Total revenue from confirmed bookings

### Booking Management
- Filter by status, venue, and date
- View detailed booking information
- Update booking status
- Delete bookings
- Real-time updates

### Analytics
- Top performing venues
- Booking status distribution
- Revenue tracking

## Security Features
- Password hashing with bcrypt
- JWT token authentication
- Admin-only access to sensitive operations
- Input validation and sanitization

## Customization

### Adding New Venues
Update the venue options in:
- `HTML/booking.html` (booking form)
- `HTML/owner-dashboard.html` (filter dropdown)

### Changing Package Prices
Update the pricing logic in:
- `JS/booking.js` (setAmt function)

### Styling
Modify the CSS files to match your brand:
- `CSS/owner-dashboard.css` for dashboard styling
- Existing CSS files for main website styling

## Troubleshooting

### Common Issues
1. **Port already in use**: Change the PORT in server.js
2. **Database errors**: Delete hotel_management.db to reset
3. **Login issues**: Check admin credentials in server.js
4. **CORS errors**: Ensure server is running on correct port

### Development Tips
- Use `npm run dev` for development with auto-restart
- Check browser console for JavaScript errors
- Monitor server logs for API errors
- Use browser dev tools to inspect network requests

## Production Deployment

### Environment Variables
Set these in production:
- `PORT` - Server port
- `JWT_SECRET` - Secure JWT secret key
- `NODE_ENV=production`

### Security Considerations
- Change default admin password
- Use strong JWT secret
- Enable HTTPS
- Implement rate limiting
- Add input validation

## Support

For issues or questions:
1. Check the browser console for errors
2. Check server logs for API errors
3. Verify database connectivity
4. Ensure all dependencies are installed

The system is now fully functional with both customer booking and owner management capabilities!
