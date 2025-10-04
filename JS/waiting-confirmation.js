// Get booking data from sessionStorage
let bookingData = null;
let bookingId = null;
let checkInterval = null;

document.addEventListener('DOMContentLoaded', function() {
    // Get booking data from sessionStorage (set during booking process)
    const storedBookingData = sessionStorage.getItem('bookingData');
    const storedBookingId = sessionStorage.getItem('bookingId');
    
    if (storedBookingData) {
        bookingData = JSON.parse(storedBookingData);
        displayBookingInfo(bookingData);
    }
    
    if (storedBookingId) {
        bookingId = storedBookingId;
        startStatusCheck();
    } else {
        // If no booking ID, show error
        showError('No booking information found. Please try booking again.');
    }
});

function displayBookingInfo(data) {
    document.getElementById('bookingId').textContent = bookingId || 'Loading...';
    document.getElementById('guestName').textContent = data.name || 'Loading...';
    document.getElementById('hotelVenue').textContent = data.hotel_venue || 'Loading...';
    document.getElementById('checkInDate').textContent = data.booking_date || 'Loading...';
    document.getElementById('numRooms').textContent = data.num_rooms || 'Loading...';
    document.getElementById('totalAmount').textContent = data.total_amount ? `₹${data.total_amount}` : 'Loading...';
}

function startStatusCheck() {
    // Check status immediately
    checkBookingStatus();
    
    // Then check every 3 seconds
    checkInterval = setInterval(checkBookingStatus, 3000);
}

async function checkBookingStatus() {
    try {
        const response = await fetch(`/api/booking-status/${bookingId}`);
        const data = await response.json();
        
        if (response.ok) {
            handleStatusUpdate(data);
        } else {
            console.error('Error checking status:', data.error);
        }
    } catch (error) {
        console.error('Network error:', error);
    }
}

function handleStatusUpdate(data) {
    const { booking, isConfirmed, roomNumbers } = data;
    
    if (isConfirmed) {
        // Booking is confirmed
        clearInterval(checkInterval);
        showConfirmation(booking, roomNumbers);
    } else {
        // Still checking availability
        updateStatusText('Checking room availability...');
    }
}

function showConfirmation(booking, roomNumbers) {
    // Update progress steps
    document.getElementById('availabilityStep').classList.remove('active');
    document.getElementById('availabilityStep').classList.add('completed');
    document.getElementById('confirmationStep').classList.add('completed');
    
    // Hide spinner and update status
    document.querySelector('.spinner').style.display = 'none';
    document.getElementById('statusText').textContent = 'Booking Confirmed!';
    document.getElementById('statusText').style.color = '#4CAF50';
    
    // Show result section
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const actionButtons = document.getElementById('actionButtons');
    
    resultMessage.className = 'result-message success';
    resultMessage.innerHTML = `
        <h3><i class="fas fa-check-circle"></i> Congratulations!</h3>
        <p>Your booking has been confirmed automatically.</p>
        <p><strong>Assigned Room Numbers:</strong> ${roomNumbers.join(', ')}</p>
        <p>You can now download your booking receipt.</p>
    `;
    
    actionButtons.innerHTML = `
        <button class="btn btn-download" onclick="downloadReceipt()">
            <i class="fas fa-download"></i> Download Receipt
        </button>
        <a href="../index.html" class="btn btn-secondary">
            <i class="fas fa-home"></i> Back to Home
        </a>
    `;
    
    resultSection.style.display = 'block';
    
    // Store confirmation data for receipt
    sessionStorage.setItem('confirmedBooking', JSON.stringify({
        ...booking,
        roomNumbers: roomNumbers
    }));
}

function showError(message) {
    clearInterval(checkInterval);
    
    // Hide spinner
    document.querySelector('.spinner').style.display = 'none';
    document.getElementById('statusText').textContent = 'Error occurred';
    document.getElementById('statusText').style.color = '#f44336';
    
    // Show error result
    const resultSection = document.getElementById('resultSection');
    const resultMessage = document.getElementById('resultMessage');
    const actionButtons = document.getElementById('actionButtons');
    
    resultMessage.className = 'result-message error';
    resultMessage.innerHTML = `
        <h3><i class="fas fa-exclamation-triangle"></i> Booking Error</h3>
        <p>${message}</p>
    `;
    
    actionButtons.innerHTML = `
        <a href="../HTML/booking.html" class="btn btn-primary">
            <i class="fas fa-redo"></i> Try Again
        </a>
        <a href="../index.html" class="btn btn-secondary">
            <i class="fas fa-home"></i> Back to Home
        </a>
    `;
    
    resultSection.style.display = 'block';
}

function updateStatusText(text) {
    document.getElementById('statusText').textContent = text;
}

function downloadReceipt() {
    const confirmedBooking = sessionStorage.getItem('confirmedBooking');
    if (confirmedBooking) {
        // Store the booking data for the receipt page
        sessionStorage.setItem('receiptData', confirmedBooking);
        // Redirect to receipt page
        window.location.href = '../HTML/booking-receipt.html';
    } else {
        alert('Receipt data not found. Please contact support.');
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (checkInterval) {
        clearInterval(checkInterval);
    }
});
