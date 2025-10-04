# Hotel Management Database Schema

```mermaid
erDiagram
    USERS {
        int user_id PK
        string username
        string email
        string role
        timestamp created_at
    }
    
    GUESTS {
        int guest_id PK
        int user_id FK
        string id_proof_number
        string address
        string phone
    }
    
    ROOMS {
        int room_id PK
        string room_number
        int room_type_id FK
        string status
        int floor_number
    }
    
    ROOM_TYPES {
        int room_type_id PK
        string name
        decimal base_price
        int capacity
        string amenities
    }
    
    RESERVATIONS {
        int reservation_id PK
        int guest_id FK
        int room_id FK
        date check_in_date
        date check_out_date
        string status
    }
    
    BOOKINGS {
        int booking_id PK
        int reservation_id FK
        decimal total_amount
        string payment_status
        timestamp created_at
    }
    
    PAYMENTS {
        int payment_id PK
        int booking_id FK
        decimal amount
        string payment_method
        string status
    }
    
    SERVICES {
        int service_id PK
        string name
        decimal price
        boolean is_available
    }
    
    BOOKING_SERVICES {
        int booking_service_id PK
        int booking_id FK
        int service_id FK
        int quantity
        decimal price_at_booking
    }

    USERS ||--o{ GUESTS : "has profile"
    ROOM_TYPES ||--o{ ROOMS : "categorizes"
    GUESTS ||--o{ RESERVATIONS : "makes"
    ROOMS ||--o{ RESERVATIONS : "reserved for"
    RESERVATIONS ||--|| BOOKINGS : "confirmed as"
    BOOKINGS ||--o{ PAYMENTS : "paid through"
    BOOKINGS ||--o{ BOOKING_SERVICES : "includes"
    SERVICES ||--o{ BOOKING_SERVICES : "provided in"
```

## Key Entities:
- **Users**: System users (admin, staff, guests)
- **Guests**: Customer profiles with contact details
- **Rooms**: Individual hotel rooms with status tracking
- **Room Types**: Room categories with pricing
- **Reservations**: Booking requests and confirmations
- **Bookings**: Confirmed reservations with payment info
- **Payments**: Transaction records
- **Services**: Additional hotel services (spa, dining, etc.)
