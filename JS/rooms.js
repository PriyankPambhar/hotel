// Modern Rooms Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe room cards for animation
    const roomCards = document.querySelectorAll('.room-card');
    roomCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });

    // Observe amenity items for animation
    const amenityItems = document.querySelectorAll('.amenity-item');
    amenityItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(item);
    });

    // Add hover effects to room cards
    roomCards.forEach(card => {
        const bookBtn = card.querySelector('.btn-primary');
        
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-15px) scale(1.02)';
            if (bookBtn) {
                bookBtn.style.background = 'linear-gradient(135deg, #3730a3 0%, #6b21a8 50%, #db2777 100%)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            if (bookBtn) {
                bookBtn.style.background = 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #ec4899 100%)';
            }
        });
    });

    // Add click effects to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Room comparison functionality
    let selectedRooms = [];
    
    function addCompareButton() {
        roomCards.forEach(card => {
            const compareBtn = document.createElement('button');
            compareBtn.className = 'compare-btn';
            compareBtn.innerHTML = '<i class="fas fa-balance-scale"></i> Compare';
            compareBtn.style.cssText = `
                position: absolute;
                top: 15px;
                left: 15px;
                background: rgba(255, 255, 255, 0.9);
                border: none;
                padding: 8px 12px;
                border-radius: 20px;
                font-size: 0.8rem;
                cursor: pointer;
                transition: all 0.3s ease;
                z-index: 5;
            `;
            
            const roomImage = card.querySelector('.room-image');
            roomImage.style.position = 'relative';
            roomImage.appendChild(compareBtn);
            
            compareBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const roomTitle = card.querySelector('h4').textContent;
                
                if (selectedRooms.includes(roomTitle)) {
                    selectedRooms = selectedRooms.filter(room => room !== roomTitle);
                    this.style.background = 'rgba(255, 255, 255, 0.9)';
                    this.style.color = '#333';
                } else if (selectedRooms.length < 3) {
                    selectedRooms.push(roomTitle);
                    this.style.background = '#4f46e5';
                    this.style.color = 'white';
                }
                
                updateComparePanel();
            });
        });
    }
    
    function updateComparePanel() {
        let comparePanel = document.querySelector('.compare-panel');
        
        if (selectedRooms.length > 0) {
            if (!comparePanel) {
                comparePanel = document.createElement('div');
                comparePanel.className = 'compare-panel';
                comparePanel.style.cssText = `
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    background: white;
                    padding: 20px;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                    z-index: 1000;
                    min-width: 250px;
                `;
                document.body.appendChild(comparePanel);
            }
            
            comparePanel.innerHTML = `
                <h4 style="margin-bottom: 10px; color: #333;">Compare Rooms (${selectedRooms.length}/3)</h4>
                <ul style="list-style: none; padding: 0; margin-bottom: 15px;">
                    ${selectedRooms.map(room => `<li style="margin-bottom: 5px; color: #666;">• ${room}</li>`).join('')}
                </ul>
                <button onclick="showComparison()" style="
                    width: 100%;
                    padding: 10px;
                    background: linear-gradient(135deg, #4f46e5, #7c3aed);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                ">Compare Now</button>
                <button onclick="clearComparison()" style="
                    width: 100%;
                    padding: 8px;
                    background: transparent;
                    color: #666;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    cursor: pointer;
                    margin-top: 8px;
                    font-size: 0.9rem;
                ">Clear All</button>
            `;
        } else if (comparePanel) {
            comparePanel.remove();
        }
    }
    
    // Global functions for comparison
    window.showComparison = function() {
        alert(`Comparing: ${selectedRooms.join(', ')}\n\nThis feature will show detailed comparison in a modal.`);
    };
    
    window.clearComparison = function() {
        selectedRooms = [];
        document.querySelectorAll('.compare-btn').forEach(btn => {
            btn.style.background = 'rgba(255, 255, 255, 0.9)';
            btn.style.color = '#333';
        });
        updateComparePanel();
    };
    
    // Initialize compare functionality
    addCompareButton();

    // Scroll to top functionality
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 30px;
        width: 50px;
        height: 50px;
        border: none;
        border-radius: 50%;
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(79, 70, 229, 0.3);
    `;
    
    document.body.appendChild(scrollToTopBtn);
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            scrollToTopBtn.style.opacity = '1';
            scrollToTopBtn.style.visibility = 'visible';
        } else {
            scrollToTopBtn.style.opacity = '0';
            scrollToTopBtn.style.visibility = 'hidden';
        }
    });
    
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Room filter functionality
    function addRoomFilters() {
        const filterContainer = document.createElement('div');
        filterContainer.className = 'room-filters';
        filterContainer.style.cssText = `
            text-align: center;
            margin-bottom: 3rem;
            padding: 20px;
            background: white;
            border-radius: 15px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        `;
        
        filterContainer.innerHTML = `
            <h3 style="margin-bottom: 1rem; color: #333;">Filter by Price Range</h3>
            <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
                <button class="filter-btn" data-filter="all">All Rooms</button>
                <button class="filter-btn" data-filter="budget">Under ₹3,000</button>
                <button class="filter-btn" data-filter="luxury">₹3,000 - ₹6,000</button>
                <button class="filter-btn" data-filter="premium">Above ₹6,000</button>
            </div>
        `;
        
        const firstCategorySection = document.querySelector('.category-section');
        firstCategorySection.parentNode.insertBefore(filterContainer, firstCategorySection);
        
        // Add filter button styles
        const style = document.createElement('style');
        style.textContent = `
            .filter-btn {
                padding: 10px 20px;
                border: 2px solid #4f46e5;
                background: transparent;
                color: #4f46e5;
                border-radius: 25px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-weight: 500;
            }
            
            .filter-btn:hover,
            .filter-btn.active {
                background: #4f46e5;
                color: white;
            }
        `;
        document.head.appendChild(style);
        
        // Add filter functionality
        const filterBtns = filterContainer.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const filter = this.dataset.filter;
                filterRooms(filter);
            });
        });
        
        // Set default active filter
        filterBtns[0].classList.add('active');
    }
    
    function filterRooms(filter) {
        const categorySections = document.querySelectorAll('.category-section');
        
        categorySections.forEach(section => {
            const roomCard = section.querySelector('.room-card');
            const priceText = roomCard.querySelector('.room-price').textContent;
            const price = parseInt(priceText.replace(/[^\d]/g, ''));
            
            let show = true;
            
            switch(filter) {
                case 'budget':
                    show = price < 3000;
                    break;
                case 'luxury':
                    show = price >= 3000 && price <= 6000;
                    break;
                case 'premium':
                    show = price > 6000;
                    break;
                case 'all':
                default:
                    show = true;
            }
            
            section.style.display = show ? 'block' : 'none';
        });
    }
    
    // Initialize filters
    addRoomFilters();
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .scroll-to-top:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(79, 70, 229, 0.4);
    }
    
    .compare-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }
`;
document.head.appendChild(style);
