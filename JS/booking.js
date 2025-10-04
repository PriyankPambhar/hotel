function getPackageDetails() {
    let pkcg = sessionStorage.getItem('packageType');
    
    if (pkcg == "Platinum")
        document.getElementById("packageType").value = "Platinum";
    else if (pkcg == "Delux" || pkcg == "Deluxe")
        document.getElementById("packageType").value = "Deluxe";
    else if (pkcg == "Gold")
        document.getElementById("packageType").value = "Gold";
    else
        document.getElementById("packageType").value = "Silver";
}

function checkLoginAndLoadData() {
    // Check if user is logged in
    const userName = localStorage.getItem("Name");
    const userEmail = localStorage.getItem("Email");
    
    if (!userName || !userEmail) {
        // User not logged in, redirect to login page
        alert("Please login first to make a booking!");
        window.location.href = "../login.html";
        return;
    }
    
    // User is logged in, load their data
    getAccountData();
}

function getAccountData() {   
    document.getElementById("name").value = localStorage.getItem("Name") || "";
    document.getElementById("email").value = localStorage.getItem("Email") || "";
    getPackageDetails();
    
    // Ensure venue is set - check multiple sources
    if (!sessionStorage.getItem('selectedVenue')) {
        // Try to get from URL parameters or other sources
        const urlParams = new URLSearchParams(window.location.search);
        const venueFromUrl = urlParams.get('venue');
        if (venueFromUrl) {
            sessionStorage.setItem('selectedVenue', venueFromUrl);
        } else {
            // Set default venue
            sessionStorage.setItem('selectedVenue', 'Mumbai');
        }
    }
    
    updatePrice();
}

function removeRedBorder(obj) {
    if (obj.style.border == "2px solid red")
        obj.style.border = "";
}

function updateGuestDistribution() {
    const numRooms = parseInt(document.getElementById("num-rooms").value) || 0;
    const totalGuests = parseInt(document.getElementById("total-guests").value) || 0;
    const guestsPerRoomSelect = document.getElementById("guests-per-room");
    const distributionInfo = document.getElementById("guest-distribution-info");
    const distributionText = document.getElementById("distribution-text");
    
    // Clear previous options
    guestsPerRoomSelect.innerHTML = '<option value="" disabled selected>Select distribution</option>';
    
    if (numRooms > 0 && totalGuests > 0) {
        // Calculate possible distributions
        const maxGuestsPerRoom = Math.ceil(totalGuests / numRooms);
        const minGuestsPerRoom = Math.floor(totalGuests / numRooms);
        
        // Add distribution options
        for (let i = 1; i <= Math.min(4, maxGuestsPerRoom); i++) {
            if (i * numRooms >= totalGuests) {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = `${i} Guest${i > 1 ? 's' : ''} per room`;
                guestsPerRoomSelect.appendChild(option);
            }
        }
        
        // Add mixed distribution option if needed
        if (totalGuests % numRooms !== 0) {
            const option = document.createElement('option');
            option.value = 'mixed';
            option.textContent = 'Mixed distribution';
            guestsPerRoomSelect.appendChild(option);
        }
        
        // Show distribution info
        distributionInfo.style.display = 'block';
        
        // Calculate and show distribution
        if (totalGuests % numRooms === 0) {
            const guestsPerRoom = totalGuests / numRooms;
            distributionText.textContent = `${guestsPerRoom} guest${guestsPerRoom > 1 ? 's' : ''} per room (${totalGuests} guests ÷ ${numRooms} rooms)`;
        } else {
            const baseGuests = Math.floor(totalGuests / numRooms);
            const extraGuests = totalGuests % numRooms;
            distributionText.textContent = `${extraGuests} room${extraGuests > 1 ? 's' : ''} with ${baseGuests + 1} guests, ${numRooms - extraGuests} room${numRooms - extraGuests > 1 ? 's' : ''} with ${baseGuests} guest${baseGuests > 1 ? 's' : ''}`;
        }
    } else {
        distributionInfo.style.display = 'none';
    }
    
    // Show/hide additional guest forms
    showAdditionalGuestForms(totalGuests);
}

function showAdditionalGuestForms(totalGuests) {
    const additionalGuestsSection = document.getElementById('additional-guests-section');
    const additionalGuestsContainer = document.getElementById('additional-guests-container');
    
    if (totalGuests > 1) {
        additionalGuestsSection.style.display = 'block';
        additionalGuestsContainer.innerHTML = '';
        
        // Create forms for additional guests (excluding primary guest)
        for (let i = 2; i <= totalGuests; i++) {
            const guestForm = createAdditionalGuestForm(i);
            additionalGuestsContainer.appendChild(guestForm);
        }
    } else {
        additionalGuestsSection.style.display = 'none';
    }
}

function createAdditionalGuestForm(guestNumber) {
    const guestDiv = document.createElement('div');
    guestDiv.className = 'additional-guest-form';
    guestDiv.innerHTML = `
        <div class="form-group">
            <label for="guest${guestNumber}-name">Guest ${guestNumber} Name <span class="required">*</span></label>
            <div class="input-group">
                <i class="fas fa-user"></i>
                <input type="text" id="guest${guestNumber}-name" name="guest${guestNumber}-name" placeholder="Enter guest ${guestNumber} full name" required>
            </div>
        </div>
    `;
    return guestDiv;
}

function checkEmpty(obj) {
    if (obj.value == "") {
        obj.style.border = "2px solid red";
        setTimeout(function () { removeRedBorder(obj) }, 3000);
        return true;
    } else {
        return false;
    }
}

// Updated price calculation function with real-time API pricing
async function updatePrice() {
    const packageType = document.getElementById('packageType').value;
    const numRooms = parseInt(document.getElementById('num-rooms').value) || 1;
    const checkIn = new Date(document.getElementById('check-in').value);
    const checkOut = new Date(document.getElementById('check-out').value);
    const venue = sessionStorage.getItem('selectedVenue') || 'Mumbai'; // Default venue
    
    // Calculate number of nights
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)) || 1;
    
    try {
        // Fetch real-time prices from API with cache busting
        const timestamp = new Date().getTime();
        const response = await fetch(`/api/room-prices?_t=${timestamp}`, {
            method: 'GET',
            headers: {
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        });
        let prices = [];
        
        if (response.ok) {
            prices = await response.json();
            console.log('Fetched prices from API:', prices); // Debug log
        } else {
            console.error('Failed to fetch prices:', response.status, response.statusText);
        }
        
        // Find the price for current venue and package
        console.log('Looking for price:', { venue, packageType }); // Debug log
        const currentPrice = prices.find(p => 
            p.venue === venue && p.package_type === packageType
        );
        console.log('Found price:', currentPrice); // Debug log
        
        // Fallback to default prices if API fails or price not found
        const defaultPrices = {
            'Silver': 1999,
            'Gold': 3999,
            'Deluxe': 7999,
            'Platinum': 15999,
            // Legacy support for old naming
            'Standard': 1999,
            'Premium': 7999,
            'Suite': 15999
        };
        
        const pricePerRoom = currentPrice ? 
            currentPrice.price_per_room : 
            (defaultPrices[packageType] || 1999);
        
        const taxRate = 0.18; // 18% GST
        
        // Calculate total
        const baseRate = pricePerRoom * nights * numRooms;
        const taxes = baseRate * taxRate;
        const total = baseRate + taxes;
        
        // Update the price summary
        document.getElementById('package-name').textContent = packageType;
        document.getElementById('nights').textContent = `${nights} night${nights > 1 ? 's' : ''} × ${numRooms} room${numRooms > 1 ? 's' : ''}`;
        document.getElementById('room-rate').textContent = `₹${baseRate.toLocaleString()}`;
        document.getElementById('taxes').textContent = `₹${Math.round(taxes).toLocaleString()}`;
        document.getElementById('total-price').textContent = `₹${Math.round(total).toLocaleString()}`;
        
        // Show venue-specific pricing info
        const venueInfo = document.getElementById('venue-info');
        if (venueInfo) {
            venueInfo.textContent = `${venue} - ${packageType} Package`;
        }
        
        // Update the hidden input with the total amount
        document.getElementById('total-amount').value = total.toFixed(2);
        
        // Show price update indicator if using real-time prices
        if (currentPrice) {
            showPriceUpdateIndicator(`Updated prices for ${venue}`);
        }
        
    } catch (error) {
        console.error('Error fetching prices:', error);
        // Fallback to default calculation
        updatePriceWithDefaults(packageType, numRooms, nights);
    }
}

// Fallback price calculation with default values
function updatePriceWithDefaults(packageType, numRooms, nights) {
    const defaultPrices = {
        'Silver': 1999,
        'Gold': 3999,
        'Deluxe': 7999,
        'Platinum': 15999,
        // Legacy support
        'Standard': 1999,
        'Premium': 7999,
        'Suite': 15999
    };
    
    const pricePerRoom = defaultPrices[packageType] || 1999;
    const taxRate = 0.18;
    
    const baseRate = pricePerRoom * nights * numRooms;
    const taxes = baseRate * taxRate;
    const total = baseRate + taxes;
    
    document.getElementById('package-name').textContent = packageType;
    document.getElementById('nights').textContent = `${nights} night${nights > 1 ? 's' : ''} × ${numRooms} room${numRooms > 1 ? 's' : ''}`;
    document.getElementById('room-rate').textContent = `₹${baseRate.toLocaleString()}`;
    document.getElementById('taxes').textContent = `₹${Math.round(taxes).toLocaleString()}`;
    document.getElementById('total-price').textContent = `₹${Math.round(total).toLocaleString()}`;
    document.getElementById('total-amount').value = total.toFixed(2);
}

// Show price update indicator
function showPriceUpdateIndicator(message) {
    const indicator = document.createElement('div');
    indicator.className = 'price-update-indicator';
    indicator.innerHTML = `<i class="fas fa-sync-alt"></i> ${message}`;
    indicator.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 10px 15px;
        border-radius: 6px;
        font-size: 12px;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(indicator);
    
    setTimeout(() => {
        indicator.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 300);
    }, 3000);
}

// Legacy function for compatibility
function setAmt() {
    updatePrice();
}


// Enhanced form validation
function validateForm() {
    const form = document.getElementById('bookingForm');
    const checkInDate = new Date(document.getElementById('check-in').value);
    const checkOutDate = new Date(document.getElementById('check-out').value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Clear previous error messages
    document.querySelectorAll('.error-message').forEach(el => el.remove());
    
    // Validate check-in date is not in the past
    if (checkInDate < today) {
        showFieldError(document.getElementById('check-in'), 'Check-in date cannot be in the past');
        return false;
    }
    
    // Validate check-out is after check-in
    if (checkOutDate <= checkInDate) {
        showFieldError(document.getElementById('check-out'), 'Check-out date must be after check-in date');
        return false;
    }
    
    // Validate required fields
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        }
    });
    
    // Validate email format
    const email = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value && !emailRegex.test(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate phone format
    const phone = document.getElementById('phone');
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (phone.value && !phoneRegex.test(phone.value)) {
        showFieldError(phone, 'Please enter a valid phone number');
        isValid = false;
    }
    
    if (!isValid) {
        // Scroll to first error
        const firstError = form.querySelector('.error-message');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.style.borderColor = 'red';
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorMsg = document.createElement('div');
    errorMsg.className = 'error-message';
    errorMsg.style.color = '#dc3545';
    errorMsg.style.fontSize = '0.8rem';
    errorMsg.style.marginTop = '5px';
    errorMsg.textContent = message;
    field.parentNode.appendChild(errorMsg);
    
    // Remove error styling when user starts typing
    field.addEventListener('input', function() {
        field.style.borderColor = '';
        if (errorMsg.parentNode) {
            errorMsg.remove();
        }
    }, { once: true });
}

// Set minimum dates
// Function to force refresh prices (can be called externally)
function refreshPrices() {
    console.log('Forcing price refresh...');
    updatePrice();
}

// Listen for price update events (from admin dashboard)
window.addEventListener('message', function(event) {
    if (event.data && event.data.type === 'PRICE_UPDATED') {
        console.log('Received price update notification:', event.data);
        refreshPrices();
    }
});

// Form submission handler
document.addEventListener('DOMContentLoaded', function() {
    // Set min date for check-in (today)
    const today = new Date();
    const todayFormatted = today.toISOString().split('T')[0];
    
    document.getElementById('check-in').min = todayFormatted;
    document.getElementById('check-in').value = todayFormatted;
    
    // Set default check-out to tomorrow
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowFormatted = tomorrow.toISOString().split('T')[0];
    document.getElementById('check-out').min = tomorrowFormatted;
    document.getElementById('check-out').value = tomorrowFormatted;
    
    // Set minimum check-out date when check-in changes
    document.getElementById('check-in').addEventListener('change', function() {
        const checkInDate = new Date(this.value);
        const nextDay = new Date(checkInDate);
        nextDay.setDate(checkInDate.getDate() + 1);
        
        const checkOutField = document.getElementById('check-out');
        checkOutField.min = nextDay.toISOString().split('T')[0];
        
        if (new Date(checkOutField.value) < nextDay) {
            checkOutField.value = nextDay.toISOString().split('T')[0];
        }
        
        updatePrice();
    });
    
    // Update price when dates or selections change
    document.getElementById('check-out').addEventListener('change', updatePrice);
    document.getElementById('packageType').addEventListener('change', updatePrice);
    document.getElementById('num-rooms').addEventListener('change', updatePrice);
    
    // Initialize price
    updatePrice();
});

// Form submission handler
async function handleFormSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return false;
    }
    
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    
    // Collect additional guest names
    const totalGuests = parseInt(formData.get('total-guests')) || 2;
    const additionalGuests = [];
    for (let i = 2; i <= totalGuests; i++) {
        const guestName = formData.get(`guest${i}-name`);
        if (guestName) {
            additionalGuests.push(guestName);
        }
    }
    
    // Create booking data object
    const bookingData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        age: parseInt(formData.get('age')),
        nationality: formData.get('nationality'),
        id_type: formData.get('id-type'),
        id_number: formData.get('id-number'),
        address: formData.get('address'),
        hotel_venue: formData.get('hotel-venue'),
        package_type: formData.get('packageType'),
        num_rooms: parseInt(formData.get('num-rooms')),
        num_guests: parseInt(formData.get('total-guests')) || 2,
        total_guests: parseInt(formData.get('total-guests')) || 2,
        guests_per_room: formData.get('guests-per-room'),
        additional_guests: additionalGuests,
        booking_date: new Date().toISOString().split('T')[0],
        booking_time: new Date().toTimeString().split(' ')[0],
        check_in_date: formData.get('check-in'),
        check_out_date: formData.get('check-out'),
        parking_facilities: formData.get('parking') || 'No',
        special_instructions: formData.get('special-instructions') || '',
        tax_amount: calculateTax(),
        total_amount: calculateTotalAmount(),
        payment_method: 'Credit Card'
    };
    
    try {
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;
        
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Booking successful - redirect to payment
            alert(`Booking created! Proceeding to payment...`);
            
            // Store booking details for payment page
            sessionStorage.setItem('bookingResult', JSON.stringify(result));
            sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
            sessionStorage.setItem('otpCode', result.otpCode);
            sessionStorage.setItem('confirmationCode', result.confirmationCode);
            
            // Redirect to payment page
            window.location.href = 'payment.html';
        } else {
            // Booking failed
            alert(`Booking failed: ${result.error || 'Unknown error occurred'}`);
        }
        
    } catch (error) {
        console.error('Booking error:', error);
        alert('Network error. Please check your connection and try again.');
    } finally {
        // Reset button state
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
    
    return false;
}

// Calculate tax amount
function calculateTax() {
    const baseAmount = calculateBaseAmount();
    return Math.round(baseAmount * 0.18); // 18% GST
}

// Calculate total amount including tax
function calculateTotalAmount() {
    const baseAmount = calculateBaseAmount();
    const taxAmount = calculateTax();
    return baseAmount + taxAmount;
}

// Calculate base amount before tax
function calculateBaseAmount() {
    const venue = document.getElementById('hotel-venue').value;
    const packageType = document.getElementById('packageType').value;
    const numRooms = parseInt(document.getElementById('num-rooms').value) || 1;
    const checkIn = new Date(document.getElementById('check-in').value);
    const checkOut = new Date(document.getElementById('check-out').value);
    
    // Calculate number of nights
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Base prices per room per night
    const basePrices = {
        'Standard': 1500,
        'Deluxe': 2500,
        'Premium': 4000,
        'Suite': 6500
    };
    
    // Venue multipliers
    const venueMultipliers = {
        'Mumbai': 1.5,
        'Kashmir': 1.3,
        'Kerala': 1.2,
        'Rajasthan': 1.1,
        'Chennai': 1.0,
        'Surat': 0.9,
        'Diu': 0.8,
        'Matheran': 0.7
    };
    
    const basePrice = basePrices[packageType] || 1500;
    const multiplier = venueMultipliers[venue] || 1.0;
    
    return Math.round(basePrice * multiplier * numRooms * nights);
}

// Handle form submission with backend integration
async function handleFormSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return false;
    }
    
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    
    // Collect additional guest names
    const totalGuests = parseInt(formData.get('total-guests')) || parseInt(formData.get('num-guests')) || 2;
    const additionalGuests = [];
    for (let i = 2; i <= totalGuests; i++) {
        const guestName = formData.get(`guest${i}-name`);
        if (guestName) {
            additionalGuests.push(guestName);
        }
    }
    
    // Create booking data object
    const bookingData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        age: parseInt(formData.get('age')) || 25,
        nationality: formData.get('nationality') || 'Indian',
        id_type: formData.get('id-type') || 'Aadhar',
        id_number: formData.get('id-number') || '',
        address: formData.get('address') || '',
        hotel_venue: formData.get('hotel-venue') || sessionStorage.getItem('selectedVenue') || 'Mumbai',
        package_type: formData.get('packageType'),
        num_rooms: parseInt(formData.get('num-rooms')) || 1,
        num_guests: totalGuests,
        total_guests: totalGuests,
        guests_per_room: formData.get('guests-per-room') || 'Standard',
        additional_guests: additionalGuests,
        booking_date: new Date().toISOString().split('T')[0],
        booking_time: new Date().toTimeString().split(' ')[0],
        check_in_date: formData.get('check-in'),
        check_out_date: formData.get('check-out'),
        parking_facilities: formData.get('parking') || 'No',
        special_instructions: formData.get('special-instructions') || 'Online booking via website',
        tax_amount: calculateTax(),
        total_amount: calculateTotalAmount(),
        payment_method: 'Online Payment'
    };
    
    try {
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]') || document.getElementById('book-now-btn');
        const originalText = submitBtn.innerHTML || submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        console.log('Submitting booking data:', bookingData);
        console.log('Form data check:');
        console.log('- hotel-venue field:', formData.get('hotel-venue'));
        console.log('- selectedVenue from session:', sessionStorage.getItem('selectedVenue'));
        console.log('- packageType field:', formData.get('packageType'));
        
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Booking successful - store data and redirect to payment
            console.log('Booking successful:', result);
            
            // Store booking details for payment page
            sessionStorage.setItem('bookingResult', JSON.stringify(result));
            sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
            
            if (result.otpCode) {
                sessionStorage.setItem('otpCode', result.otpCode);
            }
            if (result.confirmationCode) {
                sessionStorage.setItem('confirmationCode', result.confirmationCode);
            }
            
            // Store individual items for backward compatibility
            sessionStorage.setItem('name', bookingData.name);
            sessionStorage.setItem('email', bookingData.email);
            sessionStorage.setItem('guests', bookingData.num_guests.toString());
            sessionStorage.setItem('hotel-venue', bookingData.hotel_venue);
            sessionStorage.setItem('rooms', bookingData.num_rooms.toString());
            sessionStorage.setItem('booking-date', bookingData.check_in_date);
            sessionStorage.setItem('booking-time', bookingData.booking_time);
            sessionStorage.setItem('bill-amount', bookingData.total_amount.toString());
            sessionStorage.setItem('extra-instruction', bookingData.special_instructions);
            sessionStorage.setItem('parking-facilities', bookingData.parking_facilities);
            sessionStorage.setItem('packageType', bookingData.package_type);
            
            alert('Booking created successfully! Proceeding to payment...');
            
            // Redirect to payment page
            setTimeout(() => {
                window.location.href = 'payment.html';
            }, 1000);
            
        } else {
            // Booking failed
            console.error('Booking failed:', result);
            console.error('Response status:', response.status);
            const errorMessage = result.details ? `${result.error}\nDetails: ${result.details}` : result.error || 'Unknown error occurred';
            alert(`Booking failed: ${errorMessage}\nPlease check your details and try again.`);
        }
        
    } catch (error) {
        console.error('Booking submission error:', error);
        alert('Network error. Please check your connection and try again.');
    } finally {
        // Reset button state
        const submitBtn = form.querySelector('button[type="submit"]') || document.getElementById('book-now-btn');
        if (submitBtn) {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
    
    return false;
}

// Calculate tax amount
function calculateTax() {
    try {
        const taxElement = document.getElementById('taxes');
        if (taxElement) {
            const taxText = taxElement.textContent.replace(/[^\d.]/g, '');
            return parseFloat(taxText) || 0;
        }
        // Fallback calculation
        const baseAmount = calculateBaseAmount();
        return Math.round(baseAmount * 0.18); // 18% GST
    } catch (error) {
        console.error('Tax calculation error:', error);
        return 0;
    }
}

// Calculate total amount including tax
function calculateTotalAmount() {
    try {
        const totalElement = document.getElementById('total-amount');
        if (totalElement) {
            return parseFloat(totalElement.value) || 0;
        }
        // Fallback calculation
        const baseAmount = calculateBaseAmount();
        const taxAmount = calculateTax();
        return baseAmount + taxAmount;
    } catch (error) {
        console.error('Total calculation error:', error);
        return 0;
    }
}

// Calculate base amount
function calculateBaseAmount() {
    try {
        const rateElement = document.getElementById('room-rate');
        if (rateElement) {
            const rateText = rateElement.textContent.replace(/[^\d.]/g, '');
            return parseFloat(rateText) || 0;
        }
        return 0;
    } catch (error) {
        console.error('Base amount calculation error:', error);
        return 0;
    }
}

// Logout function
function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        sessionStorage.clear();
        alert('You have been logged out successfully!');
        window.location.href = '../login.html';
    }
}