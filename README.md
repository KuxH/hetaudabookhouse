# 📚 Hetauda Book House - E-commerce Website

A full-featured e-commerce website for Hetauda Book House, a local stationery shop in Nepal. Built with the MERN stack (MongoDB, Express, React, Node.js) with modern security features and responsive design.

## ✨ Features

### 🔐 Authentication & Authorization

- JWT-based login and signup system
- Password hashing with bcrypt
- Role-based access control (Admin/User)
- Protected routes with middleware
- Secure session management

### 🏪 Frontend Features

- **Homepage**: Hero section, featured products, category showcase
- **Product Management**: Browse, search, filter, and view product details
- **Shopping Cart**: Add/remove items, quantity updates, persistent storage
- **User Dashboard**: Profile management, order history
- **Admin Panel**: Product management, order tracking, user management
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### 🛠️ Backend Features

- **RESTful API**: Complete CRUD operations
- **Data Models**: User, Product, and Order management
- **Validation**: Input validation with express-validator
- **Security**: Helmet, CORS, rate limiting
- **File Upload**: Image management with Cloudinary support

### 🔒 Security Features

- Password hashing with bcrypt
- JWT token validation
- Input sanitization and validation
- Secure HTTP headers with Helmet
- Rate limiting protection
- Environment variable configuration

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd hetauda-book-house
   ```

2. **Install backend dependencies**

   ```bash
   npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Configuration**

   ```bash
   cp env.example .env
   ```

   Update `.env` with your configuration:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/hetauda-book-house
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=30d
   ```

5. **Start the development servers**

   ```bash
   # Start both frontend and backend
   npm run dev

   # Or start separately:
   npm run server    # Backend only
   npm run client    # Frontend only
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

```
hetauda-book-house/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   └── App.js         # Main app component
│   ├── package.json
│   └── tailwind.config.js
├── models/                 # Mongoose models
│   ├── User.js
│   ├── Product.js
│   └── Order.js
├── routes/                 # API routes
│   ├── auth.js
│   ├── products.js
│   ├── orders.js
│   └── users.js
├── middleware/             # Custom middleware
│   ├── auth.js
│   ├── admin.js
│   └── validate.js
├── server.js               # Express server
├── package.json
└── README.md
```

## 🗄️ Database Models

### User Model

- Authentication fields (email, password)
- Profile information (name, phone, address)
- Role-based access (user/admin)
- Account status management

### Product Model

- Product details (name, description, category)
- Pricing and inventory management
- Image management with Cloudinary
- Rating and review system

### Order Model

- Order tracking and status management
- Customer shipping information
- Payment processing support
- Order history and analytics

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Products

- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Orders

- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (admin)

### Users (Admin Only)

- `GET /api/users` - Get all users
- `PUT /api/users/:id/role` - Update user role
- `PUT /api/users/:id/status` - Toggle user status

## 🎨 Frontend Components

### Core Components

- **Navbar**: Navigation with search, cart, and user menu
- **ProductCard**: Product display with add to cart
- **Cart**: Shopping cart management
- **Checkout**: Order completion form
- **Admin Dashboard**: Admin panel components

### Pages

- **Home**: Landing page with hero and featured products
- **Products**: Product listing with filters and search
- **Product Detail**: Individual product view
- **Cart & Checkout**: Shopping flow
- **User Profile**: Account management
- **Admin Panel**: Business management tools

## 🚀 Deployment

### Frontend (Vercel)

1. Build the React app: `npm run build`
2. Deploy to Vercel with automatic builds
3. Configure environment variables in Vercel dashboard

### Backend (Render)

1. Connect your GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Configure environment variables

### Database (MongoDB Atlas)

1. Create MongoDB Atlas cluster
2. Configure network access and database user
3. Update connection string in environment variables

## 🔧 Configuration

### Environment Variables

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hetauda-book-house

# JWT
JWT_SECRET=your-production-jwt-secret
JWT_EXPIRE=30d

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Tailwind CSS

The frontend uses Tailwind CSS with custom color schemes and responsive utilities. Configuration is in `client/tailwind.config.js`.

## 🧪 Testing

### Backend Testing

```bash
# Run tests (when implemented)
npm test

# API testing with Postman/Insomnia
# Import the provided collection
```

### Frontend Testing

```bash
cd client
npm test
```

## 📱 Responsive Design

The website is fully responsive with:

- Mobile-first approach
- Breakpoint-specific layouts
- Touch-friendly interactions
- Optimized for all device sizes

## 🔒 Security Considerations

- JWT tokens stored securely
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting protection
- Secure HTTP headers
- CORS configuration
- Environment variable protection

## 🚀 Future Enhancements

- [ ] Payment gateway integration (eSewa, Khalti)
- [ ] Advanced search and filtering
- [ ] Email notifications
- [ ] Inventory management
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] PWA capabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:

- Email: support@hetaudabookhouse.com
- Phone: +977-XXX-XXXXXXX
- Address: Hetauda, Makwanpur, Nepal

## 🙏 Acknowledgments

- MERN stack community
- Tailwind CSS team
- Heroicons for beautiful icons
- All contributors and supporters

---

**Built with ❤️ for Hetauda Book House**
