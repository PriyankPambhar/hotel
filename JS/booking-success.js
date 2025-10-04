document.addEventListener('DOMContentLoaded', function() {
    // Initialize confetti animation
    initializeConfetti();
    
    // Load booking data
    loadBookingData();
    
    // Start confetti after a short delay
    setTimeout(() => {
        startConfetti();
    }, 1000);
    
    // Stop confetti after 5 seconds
    setTimeout(() => {
        stopConfetti();
    }, 6000);
});

function loadBookingData() {
    // Get booking data from various sources
    const urlParams = new URLSearchParams(window.location.search);
    const bookingData = JSON.parse(localStorage.getItem('currentBooking')) || {};
    const paymentData = JSON.parse(localStorage.getItem('paymentData')) || {};
    
    console.log('Loading booking data:', { bookingData, paymentData }); // Debug log
    
    // Extract data with fallbacks
    const guestName = urlParams.get('guestName') || bookingData.name || paymentData.guestName || 'Valued Guest';
    const bookingId = urlParams.get('bookingId') || bookingData.bookingId || paymentData.bookingId || generateBookingId();
    const hotelVenue = bookingData.hotel_venue || paymentData.venue || 'ARJUN HOTEL';
    const packageType = bookingData.package_type || paymentData.package || 'Deluxe';
    const numRooms = bookingData.num_rooms || paymentData.rooms || 1;
    const numGuests = bookingData.num_guests || bookingData.total_guests || paymentData.guests || 2;
    const checkInDate = bookingData.check_in_date || paymentData.checkIn || bookingData.booking_date || getTodayDate();
    const checkOutDate = bookingData.check_out_date || paymentData.checkOut || getNextDay(checkInDate);
    const totalAmount = bookingData.total_amount || paymentData.totalAmount || 0;
    const roomNumbers = bookingData.room_numbers || paymentData.roomNumbers;
    
    console.log('Extracted total amount:', totalAmount); // Debug log
    
    // Update DOM elements
    document.getElementById('guestName').textContent = guestName;
    document.getElementById('confirmationCode').textContent = bookingId;
    document.getElementById('checkInDate').textContent = formatDate(checkInDate);
    document.getElementById('checkOutDate').textContent = formatDate(checkOutDate);
    document.getElementById('roomsGuests').textContent = `${numRooms} Room${numRooms > 1 ? 's' : ''}, ${numGuests} Guest${numGuests > 1 ? 's' : ''}`;
    document.getElementById('packageType').textContent = packageType;
    document.getElementById('totalAmount').textContent = `₹${formatAmount(totalAmount)}`;
    
    // Show room numbers if available
    if (roomNumbers && roomNumbers.length > 0) {
        const roomAssignment = document.getElementById('roomAssignment');
        const roomNumbersContainer = document.getElementById('roomNumbers');
        
        roomNumbersContainer.innerHTML = roomNumbers.map(roomNum => 
            `<div class="room-number-badge">${roomNum}</div>`
        ).join('');
        
        roomAssignment.style.display = 'block';
    }
    
    // Update hotel information
    document.getElementById('hotelName').textContent = `ARJUN HOTEL - ${hotelVenue}`;
    document.getElementById('hotelLocation').textContent = `${hotelVenue}, India`;
    
    // Update hotel image based on venue
    updateHotelImage(hotelVenue);
    
    // Update package information
    document.getElementById('packageName').textContent = packageType;
    document.getElementById('packageDescription').textContent = getPackageDescription(packageType);
    // Store final booking data for receipt generation
    window.finalBookingData = {
        guestName,
        bookingId,
        hotelVenue,
        packageType,
        numRooms,
        numGuests,
        checkInDate,
        checkOutDate,
        totalAmount,
        roomNumbers,
        confirmationTime: new Date().toISOString()
    };
}

function generateBookingId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ARJ-${timestamp}-${random}`;
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function getNextDay(dateString) {
    const date = new Date(dateString);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
}

function getPackageDescription(packageType) {
    const descriptions = {
        'Silver': 'Essential comfort with quality amenities',
        'Gold': 'Enhanced luxury with premium services',
        'Deluxe': 'Superior experience with exclusive benefits',
        'Platinum': 'Ultimate luxury with personalized service'
    };
    return descriptions[packageType] || 'Luxury accommodation experience';
}

function updateHotelImage(venue) {
    const hotelImageElement = document.getElementById('hotelImage');
    if (!hotelImageElement) return;
    
    // Hotel images based on venue using local images
    const hotelImages = {
        'Kerala': '../IMAGES/Tropical maldives resort hotel and island with beach and sea for holiday vacation concept _ Premium Photo.jpg', // Beach resort
        'Kashmir': '../IMAGES/Regalia Resort & Spa, Tangshan, Nanjing, China_ Source_ Source：http___jingpin.qunar.com_city_nanjing_dt-4994_img', // Mountain resort
        'Mumbai': '../IMAGES/Free Luxurious Hotel Lobby Image _ Download at StockCake.jpg', // Modern city hotel
        'Matheran': '../IMAGES/Hotel Rendering - Brenda Xiao.jpg', // Hill station hotel
        'Surat': '../IMAGES/Bestar Hospitality Furniture.jpg', // Business hotel
        'Diu': '../IMAGES/Aqua Boracay - Boracay - Philippines.jpg', // Beach resort
        'Rajasthan': '../IMAGES/★★★★ Enigmatic Beach Hotel, Isla Mujeres, Mexico.jpg', // Palace hotel
        'Chennai': '../IMAGES/Hotel.jpg'  // Metropolitan hotel
    };
    
    // Set image source with fallback
    const imageSrc = hotelImages[venue] || '../IMAGES/Hotel.jpg';
    hotelImageElement.src = imageSrc;
    hotelImageElement.alt = `ARJUN HOTEL - ${venue}`;
    
    // Add error handling for missing images
    hotelImageElement.onerror = function() {
        this.src = '../IMAGES/Hotel.jpg'; // Fallback to default hotel image
        this.alt = 'ARJUN HOTEL';
    };
}

function formatDate(dateString) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

function formatAmount(amount) {
    return new Intl.NumberFormat('en-IN').format(amount);
}

function displayRoomNumbers(roomNumbers) {
    const roomAssignment = document.getElementById('roomAssignment');
    const roomNumbersContainer = document.getElementById('roomNumbers');
    
    roomAssignment.style.display = 'block';
    roomNumbersContainer.innerHTML = '';
    
    const rooms = Array.isArray(roomNumbers) ? roomNumbers : roomNumbers.split(',');
    
    rooms.forEach((roomNum, index) => {
        const roomElement = document.createElement('div');
        roomElement.className = 'room-number';
        roomElement.textContent = `Room ${roomNum.trim()}`;
        roomElement.style.animationDelay = `${index * 0.1}s`;
        roomNumbersContainer.appendChild(roomElement);
    });
}


// Action Button Functions
function downloadReceipt() {
    console.log('Download receipt function called');
    
    // Check if jsPDF is available
    console.log('Checking jsPDF availability...');
    console.log('window.jspdf:', typeof window.jspdf);
    console.log('window.jsPDF:', typeof window.jsPDF);
    
    if (typeof window.jspdf === 'undefined' && typeof window.jsPDF === 'undefined') {
        console.error('jsPDF library not loaded');
        alert('PDF library not loaded. Please refresh the page and try again.');
        return;
    }
    
    // Try to get booking data from multiple sources
    let bookingData = window.finalBookingData;
    
    if (!bookingData) {
        console.log('Booking data not found in window.finalBookingData, trying other sources...');
        
        // Try to get from localStorage
        const storedBooking = localStorage.getItem('currentBooking');
        const storedPayment = localStorage.getItem('paymentData');
        
        if (storedBooking || storedPayment) {
            const booking = storedBooking ? JSON.parse(storedBooking) : {};
            const payment = storedPayment ? JSON.parse(storedPayment) : {};
            
            bookingData = {
                guestName: booking.name || payment.guestName || 'Guest',
                bookingId: booking.bookingId || payment.bookingId || 'N/A',
                hotelVenue: booking.hotel_venue || payment.venue || 'ARJUN HOTEL',
                packageType: booking.package_type || payment.package || 'Standard',
                numRooms: booking.num_rooms || payment.rooms || 1,
                numGuests: booking.total_guests || booking.num_guests || payment.guests || 1,
                checkInDate: booking.check_in_date || payment.checkIn || new Date().toISOString().split('T')[0],
                checkOutDate: booking.check_out_date || payment.checkOut || new Date().toISOString().split('T')[0],
                totalAmount: booking.total_amount || payment.totalAmount || 0,
                confirmationTime: booking.booking_date || new Date().toISOString(),
                roomNumbers: booking.room_numbers || payment.roomNumbers || []
            };
            
            // Store for future use
            window.finalBookingData = bookingData;
        } else {
            // Create minimal booking data for testing
            console.log('No stored data found, creating minimal booking data for testing');
            bookingData = {
                guestName: 'Test Guest',
                bookingId: 'TEST-123',
                hotelVenue: 'Kerala',
                packageType: 'Deluxe',
                numRooms: 1,
                numGuests: 2,
                checkInDate: new Date().toISOString().split('T')[0],
                checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                totalAmount: 5000,
                confirmationTime: new Date().toISOString(),
                roomNumbers: []
            };
            window.finalBookingData = bookingData;
        }
    }
    
    // Use the available booking data
    const finalBookingData = bookingData;
    console.log('Using booking data:', finalBookingData);
    
    // Create luxurious PDF receipt
    let jsPDF, doc;
    try {
        // Try different ways to access jsPDF
        if (window.jspdf && window.jspdf.jsPDF) {
            jsPDF = window.jspdf.jsPDF;
        } else if (window.jsPDF) {
            jsPDF = window.jsPDF;
        } else if (window.jspdf) {
            jsPDF = window.jspdf;
        } else {
            throw new Error('jsPDF not found');
        }
        
        console.log('jsPDF constructor found:', typeof jsPDF);
        doc = new jsPDF();
        console.log('PDF document created successfully');
    } catch (error) {
        console.error('Error creating PDF:', error);
        alert('Error creating PDF: ' + error.message);
        return;
    }
    
    // Create professional PDF receipt matching the design
    try {
        // Set page background to white
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, 210, 297, 'F');
        
        // Purple header background
        doc.setFillColor(102, 126, 234); // Purple colorrgb(248, 0, 0) 248, 0)
        doc.rect(0, 0, 210, 45, 'F');
        
        // Hotel logo circle (white background)
        doc.setFillColor(255, 255, 255);
        doc.circle(25, 22, 12, 'F');
        
        // Logo text
        doc.setTextColor(102, 126, 234);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('ARJUN', 18, 20);
        doc.text('HOTEL', 18, 26);
        
        // Header text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('ARJUN HOTEL', 50, 20);
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text('LUXURY BOOKING RECEIPT', 50, 30);
        
        // Main content area with border
        doc.setDrawColor(102, 126, 234);
        doc.setLineWidth(2);
        doc.rect(15, 55, 180, 210);
        
        // Gold accent line
        doc.setDrawColor(255, 215, 0);
        doc.setLineWidth(3);
        doc.line(20, 75, 190, 75);
        
        // BOOKING CONFIRMATION section
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('BOOKING CONFIRMATION', 20, 90);
        
        doc.setFontSize(12);
        doc.setTextColor(102, 126, 234);
        doc.setFont('helvetica', 'normal');
        doc.text(`Confirmation Code: ${finalBookingData.bookingId}`, 20, 100);
        
        // GUEST INFORMATION section
        doc.setFillColor(248, 249, 250);
        doc.rect(20, 110, 170, 45, 'F');
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.rect(20, 110, 170, 45);
        
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('GUEST INFORMATION', 25, 125);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Guest Name: ${finalBookingData.guestName}`, 25, 135);
        doc.text(`Hotel Location: ${finalBookingData.hotelVenue}, India`, 25, 142);
        doc.text(`Booking Date: ${new Date(finalBookingData.confirmationTime).toLocaleDateString('en-IN')}`, 25, 149);
        
        // STAY DETAILS section
        doc.setFillColor(248, 249, 250);
        doc.rect(20, 165, 170, 50, 'F');
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.rect(20, 165, 170, 50);
        
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('STAY DETAILS', 25, 180);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Check-in: ${formatDate(finalBookingData.checkInDate)}`, 25, 190);
        doc.text(`Check-out: ${formatDate(finalBookingData.checkOutDate)}`, 25, 197);
        doc.text(`Package: ${finalBookingData.packageType}`, 25, 204);
        doc.text(`Rooms: ${finalBookingData.numRooms} | Guests: ${finalBookingData.numGuests}`, 25, 211);
        
        // PAYMENT SUMMARY section (Gold background)
        doc.setFillColor(255, 215, 0);
        doc.rect(20, 225, 170, 25, 'F');
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.rect(20, 225, 170, 25);
        
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PAYMENT SUMMARY', 25, 240);
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`Total Amount: ₹${formatAmount(finalBookingData.totalAmount)}`, 25, 250);
        
        // Footer section
        doc.setTextColor(128, 128, 128);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Thank you for choosing ARJUN HOTEL', 20, 270);
        doc.text('Experience luxury and comfort at its finest', 20, 277);
        
        // Contact information
        doc.text('📞 +91 12345 67890 | 📧 support@arjunhotel.com', 20, 287);
        doc.text('🌐 www.arjunhotel.com', 20, 294);
        
        // QR Code placeholder
        doc.setFillColor(240, 240, 240);
        doc.rect(160, 260, 25, 25, 'F');
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(8);
        doc.text('QR CODE', 167, 275);
        
        // Save the PDF
        doc.save(`ARJUN_HOTEL_Receipt_${finalBookingData.bookingId}.pdf`);
        console.log('PDF saved successfully with professional design');
        
    } catch (pdfError) {
        console.error('Error generating PDF content:', pdfError);
        alert('Error generating PDF content: ' + pdfError.message);
    }
}

// Test function to verify the button works
function testReceipt() {
    alert('Receipt button clicked! Check console for details.');
    console.log('Test receipt function called');
}

// Simple social sharing functions
function shareOnFacebook() {
    alert('Share on Facebook: Your ARJUN HOTEL booking is confirmed!');
}

function shareOnTwitter() {
    alert('Share on Twitter: Your ARJUN HOTEL booking is confirmed!');
}

function shareOnInstagram() {
    alert('Share on Instagram: Your ARJUN HOTEL booking is confirmed!');
}

function shareOnWhatsApp() {
    alert('Share on WhatsApp: Your ARJUN HOTEL booking is confirmed!');
}

// View booking details function
function viewBookingDetails() {
    console.log('View booking details clicked');
    
    const bookingData = window.finalBookingData;
    if (!bookingData) {
        alert('Booking data not available. Please refresh the page.');
        return;
    }
    
    // Create a detailed view in a new window
    const detailsWindow = window.open('', '_blank', 'width=700,height=800,scrollbars=yes');
    
    const detailsHTML = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Booking Details - ${bookingData.bookingId}</title>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
            <style>
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    margin: 0; 
                    padding: 20px; 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    min-height: 100vh;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 15px;
                    overflow: hidden;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                }
                .header { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-align: center; 
                    padding: 30px 20px;
                }
                .header h1 {
                    margin: 0;
                    font-size: 2rem;
                    font-weight: 300;
                }
                .header h2 {
                    margin: 10px 0 0 0;
                    font-size: 1.2rem;
                    opacity: 0.9;
                }
                .content {
                    padding: 30px;
                }
                .detail-section {
                    margin-bottom: 25px;
                    border-left: 4px solid #667eea;
                    padding-left: 20px;
                }
                .section-title {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #333;
                    margin-bottom: 15px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .detail-row { 
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin: 12px 0; 
                    padding: 12px 15px; 
                    background: #f8f9ff; 
                    border-radius: 8px;
                    border-left: 3px solid #e3f2fd;
                }
                .label { 
                    font-weight: 600; 
                    color: #555;
                    flex: 1;
                }
                .value {
                    font-weight: 500;
                    color: #333;
                    text-align: right;
                    flex: 1;
                }
                .amount {
                    color: #27ae60;
                    font-size: 1.2rem;
                    font-weight: 700;
                }
                .status-confirmed {
                    background: #27ae60;
                    color: white;
                    padding: 5px 15px;
                    border-radius: 20px;
                    font-size: 0.9rem;
                }
                .footer {
                    background: #f8f9fa;
                    padding: 20px;
                    text-align: center;
                    color: #666;
                    font-size: 0.9rem;
                }
                .print-btn {
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    margin: 10px;
                }
                .print-btn:hover {
                    background: #5a67d8;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1><i class="fas fa-hotel"></i> ARJUN HOTEL</h1>
                    <h2>Booking Confirmation Details</h2>
                </div>
                
                <div class="content">
                    <div class="detail-section">
                        <div class="section-title">
                            <i class="fas fa-receipt"></i> Booking Information
                        </div>
                        <div class="detail-row">
                            <span class="label">Confirmation Code:</span>
                            <span class="value"><strong>${bookingData.bookingId}</strong></span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Status:</span>
                            <span class="value"><span class="status-confirmed">CONFIRMED</span></span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Booking Date:</span>
                            <span class="value">${new Date(bookingData.confirmationTime).toLocaleDateString('en-IN')}</span>
                        </div>
                    </div>

                    <div class="detail-section">
                        <div class="section-title">
                            <i class="fas fa-user"></i> Guest Information
                        </div>
                        <div class="detail-row">
                            <span class="label">Guest Name:</span>
                            <span class="value">${bookingData.guestName}</span>
                        </div>
                    </div>

                    <div class="detail-section">
                        <div class="section-title">
                            <i class="fas fa-map-marker-alt"></i> Hotel Details
                        </div>
                        <div class="detail-row">
                            <span class="label">Hotel Location:</span>
                            <span class="value">ARJUN HOTEL - ${bookingData.hotelVenue}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Package Type:</span>
                            <span class="value">${bookingData.packageType}</span>
                        </div>
                    </div>

                    <div class="detail-section">
                        <div class="section-title">
                            <i class="fas fa-calendar"></i> Stay Details
                        </div>
                        <div class="detail-row">
                            <span class="label">Check-in Date:</span>
                            <span class="value">${formatDate(bookingData.checkInDate)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Check-out Date:</span>
                            <span class="value">${formatDate(bookingData.checkOutDate)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Number of Rooms:</span>
                            <span class="value">${bookingData.numRooms}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Number of Guests:</span>
                            <span class="value">${bookingData.numGuests}</span>
                        </div>
                        ${bookingData.roomNumbers && bookingData.roomNumbers.length > 0 ? `
                        <div class="detail-row">
                            <span class="label">Room Numbers:</span>
                            <span class="value">${bookingData.roomNumbers.join(', ')}</span>
                        </div>
                        ` : ''}
                    </div>

                    <div class="detail-section">
                        <div class="section-title">
                            <i class="fas fa-credit-card"></i> Payment Summary
                        </div>
                        <div class="detail-row">
                            <span class="label">Total Amount:</span>
                            <span class="value amount">₹${formatAmount(bookingData.totalAmount)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Payment Status:</span>
                            <span class="value"><span class="status-confirmed">PAID</span></span>
                        </div>
                    </div>

                    <div style="text-align: center; margin-top: 30px;">
                        <button class="print-btn" onclick="window.print()">
                            <i class="fas fa-print"></i> Print Details
                        </button>
                        <button class="print-btn" onclick="window.close()">
                            <i class="fas fa-times"></i> Close
                        </button>
                    </div>
                </div>

                <div class="footer">
                    <p><strong>Thank you for choosing ARJUN HOTEL!</strong></p>
                    <p>📞 +91 12345 67890 | 📧 support@arjunhotel.com | 🌐 www.arjunhotel.com</p>
                </div>
            </div>

            <script>
                function formatDate(dateString) {
                    const options = { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    };
                    return new Date(dateString).toLocaleDateString('en-IN', options);
                }

                function formatAmount(amount) {
                    return new Intl.NumberFormat('en-IN').format(amount);
                }
            </script>
        </body>
        </html>
    `;
    
    detailsWindow.document.write(detailsHTML);
    detailsWindow.document.close();
}

function viewBookingDetails() {
    // Get booking data
    const bookingData = JSON.parse(localStorage.getItem('currentBooking')) || {};
    const paymentData = JSON.parse(localStorage.getItem('paymentData')) || {};
    
    // Extract booking details
    const urlParams = new URLSearchParams(window.location.search);
    const bookingId = urlParams.get('bookingId') || bookingData.bookingId || paymentData.bookingId;
    const confirmationCode = urlParams.get('confirmationCode') || bookingData.confirmationCode || paymentData.confirmationCode;
    
    if (bookingId || confirmationCode) {
        // Redirect to receipt page with booking details
        const receiptUrl = `modern-receipt.html?bookingId=${bookingId}&confirmationCode=${confirmationCode}`;
        window.location.href = receiptUrl;
    } else {
        // Show detailed modal if no booking ID
        showBookingDetailsModal();
    }
}

function showBookingDetailsModal() {
    const bookingData = JSON.parse(localStorage.getItem('currentBooking')) || {};
    const paymentData = JSON.parse(localStorage.getItem('paymentData')) || {};
    
    // Extract data
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('guestName') || bookingData.name || paymentData.guestName || 'Valued Guest';
    const bookingId = urlParams.get('bookingId') || bookingData.bookingId || paymentData.bookingId || 'N/A';
    const hotelVenue = bookingData.hotel_venue || paymentData.venue || 'ARJUN HOTEL';
    const packageType = bookingData.package_type || paymentData.package || 'Deluxe';
    const numRooms = bookingData.num_rooms || paymentData.rooms || 1;
    const numGuests = bookingData.num_guests || paymentData.guests || 2;
    const checkInDate = bookingData.check_in_date || paymentData.checkIn || getTodayDate();
    const checkOutDate = bookingData.check_out_date || paymentData.checkOut || getNextDay(checkInDate);
    const totalAmount = bookingData.total_amount || paymentData.totalAmount || 0;
    const email = bookingData.email || paymentData.email || 'N/A';
    const phone = bookingData.phone || paymentData.phone || 'N/A';
    
    const modalHTML = `
        <div id="bookingDetailsModal" class="modal-overlay" style="display: flex;">
            <div class="modal-content booking-details-modal">
                <div class="modal-header">
                    <h3><i class="fas fa-file-alt"></i> Booking Details</h3>
                    <button class="close-btn" onclick="closeBookingDetailsModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="details-grid">
                        <div class="detail-item">
                            <label>Booking ID:</label>
                            <span>${bookingId}</span>
                        </div>
                        <div class="detail-item">
                            <label>Guest Name:</label>
                            <span>${guestName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Email:</label>
                            <span>${email}</span>
                        </div>
                        <div class="detail-item">
                            <label>Phone:</label>
                            <span>${phone}</span>
                        </div>
                        <div class="detail-item">
                            <label>Hotel Venue:</label>
                            <span>${hotelVenue}</span>
                        </div>
                        <div class="detail-item">
                            <label>Package Type:</label>
                            <span>${packageType}</span>
                        </div>
                        <div class="detail-item">
                            <label>Rooms:</label>
                            <span>${numRooms}</span>
                        </div>
                        <div class="detail-item">
                            <label>Guests:</label>
                            <span>${numGuests}</span>
                        </div>
                        <div class="detail-item">
                            <label>Check-in Date:</label>
                            <span>${formatDate(checkInDate)}</span>
                        </div>
                        <div class="detail-item">
                            <label>Check-out Date:</label>
                            <span>${formatDate(checkOutDate)}</span>
                        </div>
                        <div class="detail-item total-amount">
                            <label>Total Amount:</label>
                            <span>₹${formatAmount(totalAmount)}</span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="downloadReceipt()">
                        <i class="fas fa-download"></i> Download Receipt
                    </button>
                    <button class="btn btn-secondary" onclick="closeBookingDetailsModal()">
                        <i class="fas fa-times"></i> Close
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('bookingDetailsModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add CSS for modal
    addModalCSS();
}

function closeBookingDetailsModal() {
    const modal = document.getElementById('bookingDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function addModalCSS() {
    const css = `
        <style>
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }
        
        .booking-details-modal {
            background: white;
            border-radius: 12px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .modal-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 12px 12px 0 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .modal-header h3 {
            margin: 0;
            font-size: 1.3em;
        }
        
        .close-btn {
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.3s;
        }
        
        .close-btn:hover {
            background-color: rgba(255, 255, 255, 0.2);
        }
        
        .modal-body {
            padding: 25px;
        }
        
        .details-grid {
            display: grid;
            gap: 15px;
        }
        
        .detail-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
        
        .detail-item:last-child {
            border-bottom: none;
        }
        
        .detail-item label {
            font-weight: 600;
            color: #333;
            flex: 1;
        }
        
        .detail-item span {
            flex: 1;
            text-align: right;
            color: #666;
        }
        
        .detail-item.total-amount {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border: none;
            margin-top: 10px;
        }
        
        .detail-item.total-amount label,
        .detail-item.total-amount span {
            font-size: 1.2em;
            font-weight: bold;
            color: #333;
        }
        
        .modal-footer {
            padding: 20px 25px;
            background: #f8f9fa;
            border-radius: 0 0 12px 12px;
            display: flex;
            gap: 10px;
            justify-content: flex-end;
        }
        
        .modal-footer .btn {
            padding: 10px 20px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }
        
        .modal-footer .btn-primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        
        .modal-footer .btn-primary:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }
        
        .modal-footer .btn-secondary {
            background: #6c757d;
            color: white;
        }
        
        .modal-footer .btn-secondary:hover {
            background: #5a6268;
            transform: translateY(-1px);
        }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', css);
}

function goHome() {
    window.location.href = '../index.html';
}

// Initialize page when loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Booking success page loaded');
    loadBookingData();
});
