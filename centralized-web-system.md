# Centralized Hotel Management Web System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOBILE[Mobile App]
        ADMIN[Admin Dashboard]
    end
    
    subgraph "Load Balancer"
        LB[Nginx Load Balancer]
    end
    
    subgraph "Application Layer"
        API[REST API Server]
        WS[WebSocket Server]
        AUTH[Authentication Service]
    end
    
    subgraph "Business Logic"
        BOOKING[Booking Service]
        PAYMENT[Payment Service]
        ROOM[Room Management]
        USER[User Management]
        NOTIFY[Notification Service]
    end
    
    subgraph "Data Layer"
        DB[(SQLite Database)]
        CACHE[(Redis Cache)]
        FILES[File Storage]
    end
    
    subgraph "External Services"
        RAZORPAY[Razorpay API]
        EMAIL[SMTP Server]
        SMS[SMS Gateway]
    end
    
    %% Client connections
    WEB --> LB
    MOBILE --> LB
    ADMIN --> LB
    
    %% Load balancer to services
    LB --> API
    LB --> WS
    
    %% API connections
    API --> AUTH
    API --> BOOKING
    API --> PAYMENT
    API --> ROOM
    API --> USER
    API --> NOTIFY
    
    %% WebSocket connections
    WS --> NOTIFY
    WS --> ROOM
    
    %% Service to data connections
    BOOKING --> DB
    PAYMENT --> DB
    ROOM --> DB
    USER --> DB
    AUTH --> DB
    
    %% Cache connections
    ROOM --> CACHE
    USER --> CACHE
    BOOKING --> CACHE
    
    %% External service connections
    PAYMENT --> RAZORPAY
    NOTIFY --> EMAIL
    NOTIFY --> SMS
    
    %% File storage
    USER --> FILES
    ROOM --> FILES
    
    %% Styling
    classDef client fill:#e1f5fe
    classDef server fill:#f3e5f5
    classDef data fill:#e8f5e8
    classDef external fill:#fff3e0
    
    class WEB,MOBILE,ADMIN client
    class API,WS,AUTH,BOOKING,PAYMENT,ROOM,USER,NOTIFY server
    class DB,CACHE,FILES data
    class RAZORPAY,EMAIL,SMS external
```

## System Components

### **Frontend Layer**
- **Web Browser**: Customer booking interface
- **Mobile App**: Mobile booking application
- **Admin Dashboard**: Management interface

### **Backend Services**
- **REST API**: Main application server
- **WebSocket**: Real-time notifications
- **Authentication**: User login/security
- **Booking Service**: Reservation management
- **Payment Service**: Transaction processing
- **Room Management**: Availability tracking
- **Notification Service**: Email/SMS alerts

### **Data Management**
- **SQLite Database**: Primary data storage
- **Redis Cache**: Session & performance caching
- **File Storage**: Images & documents

### **External Integrations**
- **Razorpay**: Payment processing
- **SMTP Server**: Email notifications
- **SMS Gateway**: Text notifications

---

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant C as Client
    participant LB as Load Balancer
    participant API as API Server
    participant AUTH as Auth Service
    participant BOOK as Booking Service
    participant DB as Database
    participant PAY as Payment Service
    participant NOTIFY as Notification
    
    C->>LB: Book Room Request
    LB->>API: Forward Request
    API->>AUTH: Validate User
    AUTH-->>API: User Validated
    API->>BOOK: Check Availability
    BOOK->>DB: Query Rooms
    DB-->>BOOK: Available Rooms
    BOOK-->>API: Room Available
    API->>PAY: Process Payment
    PAY-->>API: Payment Success
    API->>BOOK: Confirm Booking
    BOOK->>DB: Save Booking
    API->>NOTIFY: Send Confirmation
    NOTIFY-->>C: Email/SMS Sent
    API-->>C: Booking Confirmed
```
