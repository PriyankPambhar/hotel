function setPage() {
    // Check if we have booking data
    const bookingData = JSON.parse(sessionStorage.getItem('bookingData'));
    const otpCode = sessionStorage.getItem('otpCode');
    
    if (!bookingData || !otpCode) {
        // No booking data, redirect to booking page
        showMessage('error', 'No booking information found. Redirecting to booking page...');
        setTimeout(() => {
            window.location.href = 'booking.html';
        }, 3000);
        return;
    }
    
    // Show OTP verification section
    document.getElementById('otp-section').style.display = 'block';
    document.getElementById('receipt-section').style.display = 'none';
    
    // Focus on OTP input
    document.getElementById('otp-input').focus();
}

function validateOTP() {
    const enteredOTP = document.getElementById('otp-input').value.trim();
    const correctOTP = sessionStorage.getItem('otpCode');
    
    if (!enteredOTP) {
        showOTPMessage('error', 'Please enter the OTP');
        return;
    }
    
    if (enteredOTP.length !== 6) {
        showOTPMessage('error', 'OTP must be 6 digits');
        return;
    }
    
    if (enteredOTP === correctOTP) {
        // OTP is correct, show receipt
        showOTPMessage('success', 'OTP verified successfully!');
        
        setTimeout(() => {
            document.getElementById('otp-section').style.display = 'none';
            document.getElementById('receipt-section').classList.add('show');
            populateReceipt();
        }, 1500);
    } else {
        showOTPMessage('error', 'Invalid OTP. Please check and try again.');
        document.getElementById('otp-input').value = '';
        document.getElementById('otp-input').focus();
    }
}

function populateReceipt() {
    try {
        const bookingData = JSON.parse(sessionStorage.getItem('bookingData'));
        const bookingResult = JSON.parse(sessionStorage.getItem('bookingResult'));
        const confirmationCode = sessionStorage.getItem('confirmationCode') || (bookingResult && bookingResult.confirmationCode);
        const roomNumbers = (bookingResult && bookingResult.roomNumbers) || [];
        
        if (!bookingData) {
            throw new Error('Booking data not found');
        }
        
        // Populate receipt fields
        document.getElementById('confirmation-code').textContent = confirmationCode || (bookingResult && bookingResult.bookingId) || 'N/A';
        document.getElementById('guest-name').textContent = bookingData.name || 'N/A';
        document.getElementById('guest-email').textContent = bookingData.email || 'N/A';
        document.getElementById('guest-phone').textContent = bookingData.phone || 'N/A';
        document.getElementById('hotel-venue').textContent = bookingData.hotel_venue || 'N/A';
        document.getElementById('package-type').textContent = bookingData.package_type || 'N/A';
        document.getElementById('num-guests').textContent = bookingData.num_guests || 'N/A';
        
        // Room numbers with status
        const roomDisplay = roomNumbers.length > 0 
            ? `${roomNumbers.join(', ')} (Confirmed)` 
            : `${bookingData.num_rooms} room(s) - Pending allocation`;
        document.getElementById('room-numbers').textContent = roomDisplay;
        
        document.getElementById('checkin-date').textContent = formatDate(bookingData.check_in_date) || 'N/A';
        document.getElementById('checkout-date').textContent = formatDate(bookingData.check_out_date) || 'N/A';
        document.getElementById('parking').textContent = bookingData.parking_facilities || 'No';
        document.getElementById('instructions').textContent = bookingData.special_instructions || 'None';
        document.getElementById('payment-method').textContent = bookingData.payment_method || 'Online Payment';
        document.getElementById('total-amount').textContent = '₹' + (bookingData.total_amount ? parseFloat(bookingData.total_amount).toLocaleString() : '0');
        
        // Generate QR code after populating data
        generateQRCode(bookingData, confirmationCode);
        
    } catch (error) {
        console.error('Error populating receipt:', error);
        showMessage('error', 'Error loading booking details: ' + error.message);
    }
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

function showOTPMessage(type, message) {
    const messageElement = document.getElementById('otp-message');
    messageElement.className = `message ${type}`;
    messageElement.textContent = message;
    messageElement.style.display = 'block';
    
    // Clear message after 5 seconds for errors
    if (type === 'error') {
        setTimeout(() => {
            messageElement.style.display = 'none';
        }, 5000);
    }
}

function showMessage(type, message) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    messageElement.textContent = message;
    
    // Insert at the top of the container
    const container = document.querySelector('.container');
    container.insertBefore(messageElement, container.firstChild.nextSibling);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 5000);
}

function printReceipt() {
    // Hide non-printable elements
    const otpSection = document.getElementById('otp-section');
    const actions = document.querySelector('.actions');
    const navigation = document.querySelector('.navigation');
    
    const originalOTPDisplay = otpSection.style.display;
    const originalActionsDisplay = actions.style.display;
    const originalNavDisplay = navigation.style.display;
    
    otpSection.style.display = 'none';
    actions.style.display = 'none';
    navigation.style.display = 'none';
    
    // Print the page
    window.print();
    
    // Restore elements after printing
    setTimeout(() => {
        otpSection.style.display = originalOTPDisplay;
        actions.style.display = originalActionsDisplay;
        navigation.style.display = originalNavDisplay;
    }, 1000);
}

function generateQRCode(bookingData, confirmationCode) {
    // Check if QR code library is available
    if (typeof QRCode === 'undefined') {
        console.log('QR Code library not loaded');
        return;
    }
    
    const canvas = document.getElementById('qrcode');
    if (!canvas) {
        console.log('QR code canvas not found');
        return;
    }
    
    // Create QR code data
    const qrData = `ARJUN HOTEL BOOKING
Confirmation: ${confirmationCode || 'N/A'}
Guest: ${bookingData.name || 'N/A'}
Location: ${bookingData.hotel_venue || 'N/A'}, India
Check-in: ${bookingData.check_in_date || 'N/A'}
Amount: ₹${bookingData.total_amount || '0'}
Contact: +91 12345 67890`;
    
    // Generate QR code
    QRCode.toCanvas(canvas, qrData, {
        width: 120,
        height: 120,
        margin: 1,
        color: {
            dark: '#333333',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error('QR Code generation error:', error);
            canvas.style.display = 'none';
        }
    });
}

function downloadReceipt() {
    try {
        // Check if jsPDF is available
        if (typeof window.jspdf === 'undefined') {
            alert('PDF library not loaded. Please refresh the page and try again.');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Get booking data
        const bookingData = JSON.parse(sessionStorage.getItem('bookingData')) || {};
        const confirmationCode = sessionStorage.getItem('confirmationCode') || 'N/A';
        
        // Page dimensions
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        
        // Header with gradient background (simulated with rectangle)
        doc.setFillColor(102, 126, 234);
        doc.rect(0, 0, pageWidth, 50, 'F');
        
        // Hotel logo circle (simulated)
        doc.setFillColor(255, 255, 255);
        doc.circle(pageWidth/2, 25, 12, 'F');
        doc.setTextColor(102, 126, 234);
        doc.setFontSize(16);
        doc.text('🏨', pageWidth/2 - 3, 30);
        
        // Hotel name and title
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('ARJUN HOTEL', pageWidth/2, 60, { align: 'center' });
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('LUXURY BOOKING RECEIPT', pageWidth/2, 70, { align: 'center' });
        
        // Main content border
        doc.setDrawColor(102, 126, 234);
        doc.setLineWidth(2);
        doc.rect(15, 80, pageWidth - 30, 180);
        
        // Booking Confirmation Section
        doc.setFillColor(248, 249, 255);
        doc.rect(20, 85, pageWidth - 40, 25, 'F');
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('BOOKING CONFIRMATION', 25, 100);
        
        doc.setFillColor(255, 255, 255);
        doc.rect(25, 105, pageWidth - 50, 15, 'F');
        doc.setDrawColor(102, 126, 234);
        doc.setLineWidth(3);
        doc.line(25, 105, 25, 120);
        
        doc.setTextColor(102, 126, 234);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('Confirmation Code:', 30, 113);
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`${confirmationCode}`, 30, 118);
        
        // Guest Information Section
        let y = 135;
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('👤 GUEST INFORMATION', 25, y);
        y += 10;
        
        const guestInfo = [
            [`Guest Name:`, `${bookingData.name || 'N/A'}`],
            [`Email:`, `${bookingData.email || 'N/A'}`],
            [`Phone:`, `${bookingData.phone || 'N/A'}`],
            [`Hotel Location:`, `${bookingData.hotel_venue || 'N/A'}, India`]
        ];
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        guestInfo.forEach(([label, value]) => {
            doc.setTextColor(102, 102, 102);
            doc.text(label, 30, y);
            doc.setTextColor(51, 51, 51);
            doc.setFont('helvetica', 'bold');
            doc.text(value, 120, y);
            doc.setFont('helvetica', 'normal');
            y += 8;
        });
        
        // Stay Details Section
        y += 5;
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('📅 STAY DETAILS', 25, y);
        y += 10;
        
        const stayInfo = [
            [`Check-in:`, `${formatDate(bookingData.check_in_date)}`],
            [`Check-out:`, `${formatDate(bookingData.check_out_date)}`],
            [`Package:`, `${bookingData.package_type || 'N/A'}`],
            [`Guests:`, `${bookingData.num_guests || 'N/A'}`]
        ];
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        stayInfo.forEach(([label, value]) => {
            doc.setTextColor(102, 102, 102);
            doc.text(label, 30, y);
            doc.setTextColor(51, 51, 51);
            doc.setFont('helvetica', 'bold');
            doc.text(value, 120, y);
            doc.setFont('helvetica', 'normal');
            y += 8;
        });
        
        // Payment Summary Section (Gold background)
        y += 10;
        doc.setFillColor(255, 215, 0);
        doc.rect(20, y, pageWidth - 40, 25, 'F');
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.rect(20, y, pageWidth - 40, 25);
        
        doc.setTextColor(51, 51, 51);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('💳 PAYMENT SUMMARY', 25, y + 10);
        
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text(`Total Amount: ₹${parseFloat(bookingData.total_amount || 0).toLocaleString()}`, 25, y + 20);
        
        // Footer section
        doc.setTextColor(128, 128, 128);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Thank you for choosing ARJUN HOTEL', pageWidth/2, pageHeight - 40, { align: 'center' });
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Experience luxury and comfort at its finest.', pageWidth/2, pageHeight - 30, { align: 'center' });
        doc.text('📞 +91 12345 67890 | 📧 support@arjunhotel.com | 🌐 www.arjunhotel.com', pageWidth/2, pageHeight - 20, { align: 'center' });
        
        // QR Code placeholder
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(1);
        doc.rect(pageWidth - 40, pageHeight - 60, 25, 25);
        doc.setTextColor(128, 128, 128);
        doc.setFontSize(8);
        doc.text('QR CODE', pageWidth - 27.5, pageHeight - 30, { align: 'center' });
        
        // Save PDF
        doc.save(`ARJUN_HOTEL_Receipt_${confirmationCode}.pdf`);
        
    } catch (error) {
        console.error('PDF generation error:', error);
        alert('Error generating PDF: ' + error.message);
    }
}

// Add keyboard support for OTP input
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the page
    setPage();
    
    const otpInput = document.getElementById('otp-input');
    
    if (otpInput) {
        // Only allow numbers
        otpInput.addEventListener('input', function(e) {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
        
        // Submit on Enter key
        otpInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                validateOTP();
            }
        });
        
        // Auto-submit when 6 digits are entered
        otpInput.addEventListener('input', function(e) {
            if (this.value.length === 6) {
                setTimeout(() => {
                    validateOTP();
                }, 500);
            }
        });
    }
});