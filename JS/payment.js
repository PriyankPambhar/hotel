
// Modern Payment System with Multiple Payment Options
let selectedPaymentMethod = 'card';
let bookingData = null;

// Initialize payment page
function setPage() {
    loadBookingSummary();
    initializePaymentMethods();
    setupEventListeners();
}

// Load booking summary from session storage
function loadBookingSummary() {
    try {
        bookingData = JSON.parse(sessionStorage.getItem('bookingData'));
        
        if (!bookingData) {
            showError('Booking data not found. Redirecting to booking page...');
            setTimeout(() => {
                window.location.href = '../HTML/booking.html';
            }, 2000);
            return;
        }

        // Update summary display
        document.getElementById('summary-venue').textContent = bookingData.hotel_venue || 'N/A';
        document.getElementById('summary-package').textContent = bookingData.package_type || 'N/A';
        document.getElementById('summary-rooms').textContent = bookingData.num_rooms || 'N/A';
        document.getElementById('summary-guests').textContent = bookingData.num_guests || 'N/A';
        
        const totalAmount = bookingData.total_amount || 0;
        document.getElementById('summary-total').textContent = `₹${totalAmount.toLocaleString()}`;
        document.getElementById('pay-amount').textContent = `₹${totalAmount.toLocaleString()}`;
        
    } catch (error) {
        console.error('Error loading booking data:', error);
        showError('Error loading booking information');
    }
}

// Initialize payment method selection
function initializePaymentMethods() {
    const paymentOptions = document.querySelectorAll('.payment-option');
    const paymentForms = document.querySelectorAll('.payment-form');
    
    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            // Remove active class from all options
            paymentOptions.forEach(opt => opt.classList.remove('active'));
            paymentForms.forEach(form => form.classList.remove('active'));
            
            // Add active class to selected option
            option.classList.add('active');
            selectedPaymentMethod = option.dataset.method;
            
            // Show corresponding form
            const targetForm = document.getElementById(`${selectedPaymentMethod}-form`);
            if (targetForm) {
                targetForm.classList.add('active');
            }
        });
    });
}

// Setup event listeners for interactive elements
function setupEventListeners() {
    // Card number formatting
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', formatCardNumber);
    }
    
    // UPI app selection
    const upiApps = document.querySelectorAll('.upi-app');
    upiApps.forEach(app => {
        app.addEventListener('click', () => selectUpiApp(app.dataset.app));
    });
    
    // Bank selection
    const bankOptions = document.querySelectorAll('.bank-option');
    bankOptions.forEach(bank => {
        bank.addEventListener('click', () => selectBank(bank.dataset.bank));
    });
    
    // Wallet selection
    const walletOptions = document.querySelectorAll('.wallet-option');
    walletOptions.forEach(wallet => {
        wallet.addEventListener('click', () => selectWallet(wallet.dataset.wallet));
    });
}

// Format card number with spaces
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = formattedValue;
}

// Select UPI app
function selectUpiApp(app) {
    document.querySelectorAll('.upi-app').forEach(el => el.classList.remove('selected'));
    document.querySelector(`[data-app="${app}"]`).classList.add('selected');
}

// Select bank
function selectBank(bank) {
    document.querySelectorAll('.bank-option').forEach(el => el.classList.remove('selected'));
    document.querySelector(`[data-bank="${bank}"]`).classList.add('selected');
}

// Select wallet
function selectWallet(wallet) {
    document.querySelectorAll('.wallet-option').forEach(el => el.classList.remove('selected'));
    document.querySelector(`[data-wallet="${wallet}"]`).classList.add('selected');
}

// Show error message
function showError(message) {
    const errorElement = document.getElementById('payment-error');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 5000);
}

// Show success message
function showSuccess(message) {
    const errorElement = document.getElementById('payment-error');
    errorElement.textContent = message;
    errorElement.style.background = '#d4edda';
    errorElement.style.color = '#155724';
    errorElement.style.borderColor = '#c3e6cb';
    errorElement.style.display = 'block';
}

// Validate card payment
function validateCardPayment() {
    const cardName = document.getElementById('cardName').value.trim();
    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const expMonth = document.getElementById('expMonth').value;
    const expYear = document.getElementById('expYear').value;
    const cvv = document.getElementById('cvv').value;
    
    if (!cardName) {
        showError('Please enter cardholder name');
        return false;
    }
    
    if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
        showError('Please enter a valid card number');
        return false;
    }
    
    if (!expMonth || !expYear) {
        showError('Please enter card expiry date');
        return false;
    }
    
    if (!cvv || cvv.length < 3 || cvv.length > 4) {
        showError('Please enter a valid CVV');
        return false;
    }
    
    // Check if card is not expired
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    
    if (parseInt(expYear) < currentYear || 
        (parseInt(expYear) === currentYear && parseInt(expMonth) < currentMonth)) {
        showError('Card has expired');
        return false;
    }
    
    return true;
}

// Validate UPI payment
function validateUpiPayment() {
    const upiId = document.getElementById('upiId').value.trim();
    const selectedApp = document.querySelector('.upi-app.selected');
    
    if (!upiId) {
        showError('Please enter UPI ID');
        return false;
    }
    
    if (!upiId.includes('@')) {
        showError('Please enter a valid UPI ID');
        return false;
    }
    
    return true;
}

// Validate net banking
function validateNetBanking() {
    const selectedBank = document.querySelector('.bank-option.selected');
    
    if (!selectedBank) {
        showError('Please select your bank');
        return false;
    }
    
    return true;
}

// Validate wallet payment
function validateWalletPayment() {
    const selectedWallet = document.querySelector('.wallet-option.selected');
    
    if (!selectedWallet) {
        showError('Please select a wallet');
        return false;
    }
    
    return true;
}

// Generate dynamic OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Main payment processing function
async function processPayment() {
    try {
        // Validate based on selected payment method
        let isValid = false;
        
        switch (selectedPaymentMethod) {
            case 'card':
                isValid = validateCardPayment();
                break;
            case 'upi':
                isValid = validateUpiPayment();
                break;
            case 'netbanking':
                isValid = validateNetBanking();
                break;
            case 'wallet':
                isValid = validateWalletPayment();
                break;
            default:
                showError('Please select a payment method');
                return;
        }
        
        if (!isValid) {
            return;
        }
        
        // Show processing message
        const payButton = document.querySelector('.pay-button');
        const originalText = payButton.innerHTML;
        payButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';
        payButton.disabled = true;
        
        // Generate dynamic OTP
        const otp = generateOTP();
        
        // Simulate payment processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Show OTP to user
        showSuccess(`Payment successful! Your OTP is: ${otp}`);
        
        // Store OTP and payment method
        sessionStorage.setItem('OTP', otp);
        sessionStorage.setItem('paymentMethod', selectedPaymentMethod);
        
        // Add payment method to booking data
        if (bookingData) {
            bookingData.payment_method = getPaymentMethodName(selectedPaymentMethod);
            // Update the stored booking data with payment info
            sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
        }
        
        // Process the booking
        setTimeout(() => {
            processBooking();
        }, 3000);
        
    } catch (error) {
        console.error('Payment processing error:', error);
        showError('Payment processing failed. Please try again.');
        
        // Reset button
        const payButton = document.querySelector('.pay-button');
        payButton.innerHTML = originalText;
        payButton.disabled = false;
    }
}

// Get user-friendly payment method name
function getPaymentMethodName(method) {
    const methodNames = {
        'card': 'Credit/Debit Card',
        'upi': 'UPI Payment',
        'netbanking': 'Net Banking',
        'wallet': 'Digital Wallet'
    };
    return methodNames[method] || 'Online Payment';
}

async function processBooking() {
    try {
        if (!bookingData) {
            showError('Booking data not found. Please try again.');
            setTimeout(() => {
                window.location.href = '../HTML/booking.html';
            }, 2000);
            return;
        }

        // Check if booking was already created (to prevent duplicates)
        const existingBookingResult = sessionStorage.getItem('bookingResult');
        let result;
        
        if (existingBookingResult) {
            // Booking already exists, use existing data
            result = JSON.parse(existingBookingResult);
            console.log('Using existing booking:', result);
        } else {
            // This should not happen as booking should be created in booking.js
            showError('Booking not found. Please restart the booking process.');
            setTimeout(() => {
                window.location.href = '../HTML/booking.html';
            }, 2000);
            return;
        }

        // Store booking details for confirmation page
        sessionStorage.setItem('bookingId', result.bookingId);
        sessionStorage.setItem('confirmationCode', result.confirmationCode);
        sessionStorage.setItem('roomNumbers', JSON.stringify(result.roomNumbers || []));
        sessionStorage.setItem('otpCode', sessionStorage.getItem('OTP')); // Use the payment OTP
        
        // Store current booking data for OTP page
        localStorage.setItem('currentBooking', JSON.stringify({
            ...bookingData,
            bookingId: result.bookingId,
            confirmationCode: result.confirmationCode,
            roomNumbers: result.roomNumbers || [],
            paymentStatus: 'completed'
        }));
        
        // Show success message
        showSuccess(`Payment successful! Redirecting to OTP verification...`);
        
        // Store additional payment data for OTP page
        localStorage.setItem('paymentData', JSON.stringify({
            totalAmount: bookingData.total_amount,
            venue: bookingData.hotel_venue,
            package: bookingData.package_type,
            rooms: bookingData.num_rooms,
            guests: bookingData.total_guests || bookingData.num_guests,
            checkIn: bookingData.check_in_date,
            checkOut: bookingData.check_out_date
        }));
        
        // Redirect to OTP verification page
        setTimeout(() => {
            window.location.href = `otp-verification.html?bookingId=${result.bookingId}&guestName=${encodeURIComponent(bookingData.name)}&phone=${encodeURIComponent(bookingData.phone || '')}`;
        }, 2000);
        
    } catch (error) {
        console.error('Booking processing error:', error);
        showError('An error occurred while processing your booking. Please try again.');
        setTimeout(() => {
            window.location.href = '../HTML/booking.html';
        }, 3000);
    }
}