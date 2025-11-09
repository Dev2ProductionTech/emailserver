# Dev2Production.Tech Email Server

Backend server for handling contact forms and project inquiries with Zoho SMTP integration.

## Features

- ✉️ **Contact Form Handler** - Simple contact form submissions
- 🚀 **Project Inquiry Handler** - Detailed project requirement submissions
- 📧 **Dual Email Notifications** - Sends confirmation to users AND admin
- 🔒 **Rate Limiting** - Prevents spam (5 requests per 15 minutes per IP)
- 🎨 **Beautiful Email Templates** - Professional HTML email templates
- ⚡ **Zoho SMTP Integration** - Reliable email delivery

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

The `.env` file is already configured with your Zoho credentials:

```env
ZOHO_EMAIL=sajjadali@dev2production.tech
ZOHO_PASSWORD=1y48M1fsVuUC
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### 3. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### 1. Health Check
```
GET /api/health
```
Returns server status

### 2. Contact Form
```
POST /api/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Your message here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Your message has been sent successfully! Check your email for confirmation."
}
```

**Email Flow:**
1. Admin receives notification at `sajjadali@dev2production.tech`
2. User receives confirmation email with message copy
3. Both emails are beautifully formatted with HTML templates

### 3. Project Inquiry
```
POST /api/project-inquiry
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "company": "Acme Inc",
  "phone": "+1 (555) 123-4567",
  "projectType": "Web Application",
  "budget": "$10K - $25K",
  "timeline": "3-4 months",
  "description": "Detailed project description...",
  "additionalInfo": "Any additional details..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Your project inquiry has been submitted successfully! Check your email for confirmation and next steps."
}
```

**Email Flow:**
1. Admin receives detailed project inquiry with all information
2. User receives professional confirmation with next steps
3. Includes inquiry ID for tracking

## Frontend Integration

Update your frontend `.env` file:

```env
# Development
VITE_API_URL=http://localhost:3001

# Production (update with your deployed backend URL)
# VITE_API_URL=https://api.dev2production.tech
```

## Email Templates

Both endpoints send beautifully designed HTML emails with:
- Gradient headers
- Professional formatting
- Clear call-to-actions
- Company branding
- Responsive design

### Admin Emails Include:
- All form data in organized sections
- Reply-to set to user's email
- Unique inquiry/message IDs
- Suggested next steps

### User Confirmation Emails Include:
- Personalized greeting
- Copy of their submission
- Expected response time (4 business hours)
- Links to website and services
- Professional signature

## Production Deployment

### Option 1: Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create new app
heroku create dev2production-api

# Set environment variables
heroku config:set ZOHO_EMAIL=sajjadali@dev2production.tech
heroku config:set ZOHO_PASSWORD=1y48M1fsVuUC
heroku config:set FRONTEND_URL=https://dev2production.tech

# Deploy
git push heroku main
```

### Option 2: Deploy to Railway

1. Connect your GitHub repo
2. Add environment variables in Railway dashboard
3. Railway will auto-detect Node.js and deploy

### Option 3: Deploy to VPS (DigitalOcean, AWS, etc.)

```bash
# SSH into your server
ssh user@your-server-ip

# Clone repo and install
git clone your-repo-url
cd server
npm install --production

# Use PM2 for process management
npm install -g pm2
pm2 start index.js --name "email-server"
pm2 save
pm2 startup

# Setup Nginx reverse proxy
# Configure SSL with Let's Encrypt
```

## Security Features

- ✅ CORS configured for your frontend domain
- ✅ Rate limiting (5 requests per 15 minutes per IP)
- ✅ Input validation
- ✅ Email regex validation
- ✅ Error handling and logging
- ✅ Secure SMTP connection (SSL)

## Testing

### Test Contact Form:
```bash
curl -X POST http://localhost:3001/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test message"
  }'
```

### Test Project Inquiry:
```bash
curl -X POST http://localhost:3001/api/project-inquiry \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "projectType": "Web Application",
    "description": "Test project description"
  }'
```

## Troubleshooting

### SMTP Connection Issues:
- Verify Zoho credentials are correct
- Check if Zoho account requires 2FA or app-specific password
- Ensure port 465 is not blocked by firewall

### Rate Limiting Issues:
- Rate limit resets every 15 minutes
- Adjust `windowMs` and `max` in `index.js` if needed

### CORS Issues:
- Update `FRONTEND_URL` in `.env`
- For multiple domains, modify CORS config in `index.js`

## Support

For issues or questions:
- Email: sajjadali@dev2production.tech
- Check server logs for detailed error messages

## License

Private - Dev2Production.Tech © 2024
