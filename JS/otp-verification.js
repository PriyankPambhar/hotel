document.addEventListener('DOMContentLoaded', function() {
    console.log('OTP verification page loaded!');
    let generatedOTP = '';
    let timerInterval;
    let timeRemaining = 600; // 10 minutes in seconds
    
    // Initialize page
    initializePage();
    
    function initializePage() {
        loadBookingData();
        setupOTPInputs();
        setupEventListeners();
        // Don't generate OTP automatically - wait for user to click button
        showGenerateOTPState();
    }
    
    function loadBookingData() {
        // Get booking data from localStorage or URL parameters
        const bookingData = JSON.parse(localStorage.getItem('currentBooking')) || {};
        const urlParams = new URLSearchParams(window.location.search);
        
        const bookingId = urlParams.get('bookingId') || bookingData.bookingId || 'ARJ-' + Date.now();
        const guestName = urlParams.get('guestName') || bookingData.name || 'Guest';
        const phone = urlParams.get('phone') || bookingData.phone || '+91-XXXXXXXXXX';
        
        document.getElementById('bookingId').textContent = bookingId;
        document.getElementById('guestName').textContent = guestName;
        document.getElementById('mobileNumber').textContent = phone;
        
        // Store for later use
        window.currentBookingData = {
            bookingId,
            guestName,
            phone,
            ...bookingData
        };
    }
    
    function showGenerateOTPState() {
        console.log('Initializing generate OTP state...');
        
        // Show dashes initially
        const otpDigits = document.querySelectorAll('.otp-digit');
        console.log('Found OTP digits for initialization:', otpDigits.length);
        otpDigits.forEach(digit => {
            digit.textContent = '-';
            digit.style.animation = 'none';
        });
        
        // Disable verify button initially
        const verifyBtn = document.getElementById('verifyBtn');
        if (verifyBtn) {
            verifyBtn.disabled = true;
            verifyBtn.style.opacity = '0.5';
        }
        
        // Disable resend button initially
        const resendBtn = document.getElementById('resendBtn');
        if (resendBtn) {
            resendBtn.disabled = true;
        }
        
        // Update validity text
        const validityText = document.getElementById('otpValidityText');
        if (validityText) {
            validityText.textContent = 'Click "Generate New OTP" to get your verification code';
        }
        
        // Make sure generate button is enabled
        const generateBtn = document.getElementById('generateOtpBtn');
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.style.opacity = '1';
            console.log('Generate OTP button is ready!');
        } else {
            console.error('Generate OTP button not found during initialization!');
        }
    }
    
    function generateNewOTP() {
        console.log('Generate OTP button clicked!'); // Debug log
        
        try {
            // Generate 6-digit OTP
            generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
            console.log('Generated OTP:', generatedOTP); // For testing purposes
            
            // Display OTP digits with animation
            const otpDigits = document.querySelectorAll('.otp-digit');
            console.log('Found OTP digits:', otpDigits.length); // Debug log
            
            otpDigits.forEach((digit, index) => {
                setTimeout(() => {
                    digit.textContent = generatedOTP[index];
                    digit.style.animation = 'pulse 2s infinite';
                    digit.style.animationDelay = `${index * 0.1}s`;
                }, index * 100);
            });
            
            // Store OTP with timestamp
            localStorage.setItem('currentOTP', JSON.stringify({
                otp: generatedOTP,
                timestamp: Date.now(),
                bookingId: window.currentBookingData?.bookingId
            }));
            
            // Enable verify button
            const verifyBtn = document.getElementById('verifyBtn');
            if (verifyBtn) {
                verifyBtn.disabled = false;
                verifyBtn.style.opacity = '1';
            }
            
            // Update generate button
            const generateBtn = document.getElementById('generateOtpBtn');
            if (generateBtn) {
                generateBtn.innerHTML = '<i class="fas fa-check"></i> OTP Generated!';
                generateBtn.disabled = true;
                generateBtn.style.background = 'rgba(39, 174, 96, 0.3)';
            }
            
            // Update validity text and start timer
            const validityText = document.getElementById('otpValidityText');
            if (validityText) {
                validityText.textContent = 'This OTP is valid for 10 minutes';
            }
            
            // Reset timer and start new one
            if (timerInterval) {
                clearInterval(timerInterval);
            }
            timeRemaining = 600; // Reset to 10 minutes
            startTimer();
            
            // Re-enable generate button after 30 seconds
            setTimeout(() => {
                if (generateBtn) {
                    generateBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Generate New OTP';
                    generateBtn.disabled = false;
                    generateBtn.style.background = 'rgba(255, 255, 255, 0.2)';
                }
                const resendBtn = document.getElementById('resendBtn');
                if (resendBtn) {
                    resendBtn.disabled = false;
                }
            }, 30000);
            
        } catch (error) {
            console.error('Error generating OTP:', error);
            alert('Error generating OTP. Please try again.');
        }
    }
    
    function setupOTPInputs() {
        const inputs = document.querySelectorAll('.otp-input');
        
        inputs.forEach((input, index) => {
            input.addEventListener('input', function(e) {
                const value = e.target.value;
                
                // Only allow numbers
                if (!/^\d$/.test(value) && value !== '') {
                    e.target.value = '';
                    return;
                }
                
                // Add filled class for styling
                if (value) {
                    e.target.classList.add('filled');
                    // Move to next input
                    if (index < inputs.length - 1) {
                        inputs[index + 1].focus();
                    }
                } else {
                    e.target.classList.remove('filled');
                }
                
                // Check if all inputs are filled
                checkAllInputsFilled();
            });
            
            input.addEventListener('keydown', function(e) {
                // Handle backspace
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    inputs[index - 1].focus();
                    inputs[index - 1].value = '';
                    inputs[index - 1].classList.remove('filled');
                }
                
                // Handle paste
                if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
                    setTimeout(() => handlePaste(e.target), 10);
                }
            });
            
            input.addEventListener('focus', function() {
                this.select();
            });
        });
    }
    
    function handlePaste(targetInput) {
        navigator.clipboard.readText().then(text => {
            const numbers = text.replace(/\D/g, '').slice(0, 6);
            if (numbers.length === 6) {
                const inputs = document.querySelectorAll('.otp-input');
                inputs.forEach((input, index) => {
                    if (numbers[index]) {
                        input.value = numbers[index];
                        input.classList.add('filled');
                    }
                });
                checkAllInputsFilled();
            }
        });
    }
    
    function checkAllInputsFilled() {
        const inputs = document.querySelectorAll('.otp-input');
        const allFilled = Array.from(inputs).every(input => input.value);
        
        if (allFilled) {
            document.getElementById('verifyBtn').style.background = 
                'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)';
        } else {
            document.getElementById('verifyBtn').style.background = 
                'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    }
    
    function setupEventListeners() {
        // Generate OTP button
        const generateBtn = document.getElementById('generateOtpBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Generate OTP button event triggered!');
                generateNewOTP();
            });
            console.log('Generate OTP button event listener attached');
        } else {
            console.error('Generate OTP button not found!');
        }
        
        // Verify button
        const verifyBtn = document.getElementById('verifyBtn');
        if (verifyBtn) {
            verifyBtn.addEventListener('click', verifyOTP);
        }
        
        // Skip button
        const skipBtn = document.getElementById('skipBtn');
        if (skipBtn) {
            skipBtn.addEventListener('click', skipVerification);
        }
        
        // Resend button
        const resendBtn = document.getElementById('resendBtn');
        if (resendBtn) {
            resendBtn.addEventListener('click', resendOTP);
        }
        
        // Enter key to verify
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                verifyOTP();
            }
        });
    }
    
    function verifyOTP() {
        const inputs = document.querySelectorAll('.otp-input');
        const enteredOTP = Array.from(inputs).map(input => input.value).join('');
        const errorElement = document.getElementById('otpError');
        
        if (enteredOTP.length !== 6) {
            showError('Please enter complete 6-digit OTP');
            return;
        }
        
        if (enteredOTP === generatedOTP) {
            // Success
            clearError();
            showSuccess();
        } else {
            // Wrong OTP
            showError('Invalid OTP. Please check and try again.');
            shakeInputs();
        }
    }
    
    function skipVerification() {
        if (confirm('Are you sure you want to skip OTP verification? This may affect your booking security.')) {
            showSuccess();
        }
    }
    
    function resendOTP() {
        console.log('Resend OTP clicked!');
        generateNewOTP();
        clearInputs();
        clearError();
        
        // Show feedback
        const resendBtn = document.getElementById('resendBtn');
        if (resendBtn) {
            const originalText = resendBtn.innerHTML;
            resendBtn.innerHTML = '<i class="fas fa-check"></i> OTP Sent!';
            resendBtn.style.background = '#27ae60';
            resendBtn.style.color = 'white';
            
            setTimeout(() => {
                resendBtn.innerHTML = originalText;
                resendBtn.style.background = 'transparent';
                resendBtn.style.color = '#667eea';
            }, 2000);
        }
    }
    
    function showError(message) {
        const errorElement = document.getElementById('otpError');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    
    function clearError() {
        const errorElement = document.getElementById('otpError');
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    
    function shakeInputs() {
        const inputs = document.querySelectorAll('.otp-input');
        inputs.forEach(input => {
            input.style.animation = 'shake 0.5s ease-in-out';
            input.style.borderColor = '#e74c3c';
        });
        
        setTimeout(() => {
            inputs.forEach(input => {
                input.style.animation = '';
                input.style.borderColor = '#ddd';
            });
        }, 500);
    }
    
    function clearInputs() {
        const inputs = document.querySelectorAll('.otp-input');
        inputs.forEach(input => {
            input.value = '';
            input.classList.remove('filled');
        });
        inputs[0].focus();
    }
    
    function showSuccess() {
        // Hide OTP section
        document.querySelector('.otp-section').style.display = 'none';
        
        // Show success section
        const successSection = document.getElementById('successSection');
        successSection.style.display = 'block';
        
        // Update booking status
        updateBookingStatus();
        
        // Redirect after delay
        setTimeout(() => {
            redirectToConfirmation();
        }, 3000);
    }
    
    function updateBookingStatus() {
        // Update booking with OTP verification status
        const bookingData = window.currentBookingData;
        if (bookingData) {
            // Store verification status
            localStorage.setItem('otpVerified', 'true');
            localStorage.setItem('verificationTime', new Date().toISOString());
        }
    }
    
    function redirectToConfirmation() {
        // Redirect to booking confirmation page
        const bookingId = window.currentBookingData?.bookingId;
        if (bookingId) {
            window.location.href = `booking-success.html?bookingId=${bookingId}&verified=true`;
        } else {
            window.location.href = 'booking-success.html?verified=true';
        }
    }
    
    function startTimer() {
        console.log('Starting timer with', timeRemaining, 'seconds');
        updateTimerDisplay();
        
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                handleTimerExpiry();
            }
            
            // Enable resend button when 30 seconds left
            if (timeRemaining <= 30) {
                const resendBtn = document.getElementById('resendBtn');
                if (resendBtn) {
                    resendBtn.disabled = false;
                }
            }
        }, 1000);
    }
    
    function resetTimer() {
        clearInterval(timerInterval);
        timeRemaining = 600; // Reset to 10 minutes
        document.getElementById('resendBtn').disabled = true;
        startTimer();
    }
    
    function updateTimerDisplay() {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        const timerElement = document.getElementById('timer');
        
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Change color based on time remaining
        if (timeRemaining <= 60) {
            timerElement.style.color = '#e74c3c';
        } else if (timeRemaining <= 180) {
            timerElement.style.color = '#f39c12';
        } else {
            timerElement.style.color = '#27ae60';
        }
    }
    
    function handleTimerExpiry() {
        showError('OTP has expired. Please click "Resend OTP" to get a new code.');
        document.getElementById('resendBtn').disabled = false;
        document.getElementById('verifyBtn').disabled = true;
        
        // Disable all inputs
        const inputs = document.querySelectorAll('.otp-input');
        inputs.forEach(input => {
            input.disabled = true;
            input.style.opacity = '0.5';
        });
    }
});

// Add shake animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);
