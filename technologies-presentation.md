# Technologies Used in Hotel Management System

## **Frontend Technologies**
```mermaid
graph LR
    subgraph "Frontend Stack"
        HTML[HTML5]
        CSS[CSS3]
        JS[JavaScript ES6+]
        BOOTSTRAP[Bootstrap 5]
        JQUERY[jQuery]
    end
    
    HTML --> CSS
    CSS --> JS
    JS --> BOOTSTRAP
    BOOTSTRAP --> JQUERY
    
    classDef frontend fill:#e3f2fd
    class HTML,CSS,JS,BOOTSTRAP,JQUERY frontend
```

## **Backend Technologies**
```mermaid
graph TB
    subgraph "Backend Stack"
        NODE[Node.js]
        EXPRESS[Express.js]
        SQLITE[SQLite3]
        JWT[JWT Authentication]
        BCRYPT[BCrypt Hashing]
    end
    
    NODE --> EXPRESS
    EXPRESS --> SQLITE
    EXPRESS --> JWT
    EXPRESS --> BCRYPT
    
    classDef backend fill:#f3e5f5
    class NODE,EXPRESS,SQLITE,JWT,BCRYPT backend
```

## **Development Tools**
```mermaid
graph LR
    subgraph "Dev Tools"
        NODEMON[Nodemon]
        NPM[NPM Package Manager]
        GIT[Git Version Control]
        VSCODE[VS Code IDE]
    end
    
    classDef tools fill:#e8f5e8
    class NODEMON,NPM,GIT,VSCODE tools
```

---

## **Technology Stack Overview**

### **🎨 Frontend Technologies**
- **HTML5**: Modern semantic markup
- **CSS3**: Responsive design with Flexbox/Grid
- **JavaScript ES6+**: Interactive user interfaces
- **Bootstrap 5**: Mobile-first responsive framework
- **jQuery**: DOM manipulation and AJAX calls

### **⚙️ Backend Technologies**
- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **SQLite3**: Lightweight database system
- **JWT**: Secure user authentication
- **BCrypt**: Password hashing and security

### **🔧 Development Tools**
- **Nodemon**: Auto-restart development server
- **NPM**: Package dependency management
- **Git**: Version control system
- **VS Code**: Integrated development environment

### **📊 Key Features Implemented**
- **Real-time Room Management**: 400+ rooms across 8 venues
- **Dynamic Pricing System**: Live price updates
- **Secure Authentication**: JWT-based user sessions
- **Responsive Design**: Mobile-friendly interface
- **Database Integration**: SQLite for data persistence

### **🚀 Performance Features**
- **CORS Support**: Cross-origin resource sharing
- **Body Parser**: Request data handling
- **Static File Serving**: Optimized asset delivery
- **Error Handling**: Robust error management

---

## **Architecture Pattern**
- **MVC Architecture**: Model-View-Controller design
- **RESTful API**: Standard HTTP methods
- **Single Page Application**: Dynamic content loading
- **Database-driven**: Persistent data storage
