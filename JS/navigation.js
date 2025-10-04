// Global navigation handler for all pages
document.addEventListener('DOMContentLoaded', function() {
    updateNavigationState();
});

function updateNavigationState() {
    const authLink = document.getElementById('auth-link');
    const userName = localStorage.getItem('Name');
    
    if (authLink) {
        if (userName) {
            // User is logged in
            authLink.textContent = `Logout (${userName})`;
            authLink.href = '#';
            authLink.onclick = function(e) {
                e.preventDefault();
                logoutUser();
            };
        } else {
            // User is not logged in
            authLink.textContent = 'Login';
            // Determine correct path to login page based on current location
            const isInSubfolder = window.location.pathname.includes('/HTML/');
            authLink.href = isInSubfolder ? '../login.html' : 'login.html';
            authLink.onclick = null;
        }
    }
}

function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        
        // Clear cookies
        document.cookie.split(";").forEach(function(c) { 
            document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
        });
        
        alert('You have been logged out successfully!');
        
        // Redirect to home page
        const isInSubfolder = window.location.pathname.includes('/HTML/');
        window.location.href = isInSubfolder ? '../index.html' : 'index.html';
    }
}

// Add this to pages that need login protection
function requireLogin() {
    const userName = localStorage.getItem('Name');
    const userEmail = localStorage.getItem('Email');
    
    if (!userName || !userEmail) {
        alert('Please login first to access this page!');
        const isInSubfolder = window.location.pathname.includes('/HTML/');
        window.location.href = isInSubfolder ? '../login.html' : 'login.html';
        return false;
    }
    return true;
}

// Utility function to get correct path based on current location
function getCorrectPath(filename) {
    const isInSubfolder = window.location.pathname.includes('/HTML/');
    return isInSubfolder ? `../${filename}` : filename;
}
