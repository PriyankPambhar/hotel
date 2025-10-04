import os
import re
from pathlib import Path

# Define the new navigation menu HTML
NEW_NAV = '''<nav class="navbar">
    <div class="nav-container">
        <a href="index.html" class="nav-logo">
            <img src="../IMAGES/Gemini_Generated_Image_akabd6akabd6akab.png" alt="ARJUN HOTEL">
            <span>ARJUN HOTEL</span>
        </a>
        <div class="nav-menu">
            <a href="index.html">Home</a>
            <a href="booking.html">Book Now</a>
            <a href="facilities.html">Facilities</a>
            <a href="contact.html">Contact</a>
        </div>
    </div>
</nav>'''

# Define the directory containing HTML files
HTML_DIR = os.path.join(os.path.dirname(__file__), 'HTML')

# Regular expression to find the navigation menu
NAV_PATTERN = re.compile(
    r'<nav[^>]*class=[\'\"]navbar[\'\"][^>]*>.*?<\/nav>',
    re.DOTALL
)

def update_nav_in_file(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Skip if it's the booking receipt or confirmation pages
        if 'booking-receipt' in file_path or 'waiting-confirmation' in file_path:
            return False
            
        # Replace the navigation menu
        new_content = NAV_PATTERN.sub(NEW_NAV, content)
        
        # Only write if there was a change
        if new_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            return True
        return False
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def main():
    # Get all HTML files in the directory
    html_files = list(Path(HTML_DIR).glob('*.html'))
    updated_count = 0
    
    print(f"Found {len(html_files)} HTML files to process...")
    
    for file_path in html_files:
        if update_nav_in_file(str(file_path)):
            print(f"Updated navigation in: {file_path.name}")
            updated_count += 1
    
    print(f"\nUpdate complete! {updated_count} files were updated.")

if __name__ == "__main__":
    main()
