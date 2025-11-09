const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting to prevent spam
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Configure Zoho SMTP transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.zoho.com',
  port: 465,
  secure: true, // use SSL
  auth: {
    user: process.env.ZOHO_EMAIL || 'sajjadali@dev2production.tech',
    pass: process.env.ZOHO_PASSWORD || '1y48M1fsVuUC'
  }
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP connection error:', error);
  } else {
    console.log('✅ SMTP server is ready to send emails');
  }
});

// Helper function to send email
async function sendEmail(mailOptions) {
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Email service is running' });
});

// Contact Form Endpoint
app.post('/api/contact', limiter, async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, and message'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Send email to admin
    const adminMailOptions = {
      from: `"${name}" <${process.env.ZOHO_EMAIL}>`,
      replyTo: email,
      to: process.env.ZOHO_EMAIL,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">New Contact Form Submission</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">You have received a new message from your website contact form:</p>
            
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0 0 15px 0;"><strong style="color: #1f2937;">Name:</strong> <span style="color: #4b5563;">${name}</span></p>
              <p style="margin: 0 0 15px 0;"><strong style="color: #1f2937;">Email:</strong> <span style="color: #0ea5e9;">${email}</span></p>
              <p style="margin: 0;"><strong style="color: #1f2937;">Message:</strong></p>
              <div style="background: white; padding: 15px; border-radius: 6px; margin-top: 10px; border-left: 4px solid #0ea5e9;">
                <p style="color: #4b5563; line-height: 1.6; margin: 0;">${message.replace(/\n/g, '<br>')}</p>
              </div>
            </div>

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                <strong>Quick Action:</strong> Reply directly to this email to respond to ${name}
              </p>
            </div>
          </div>
          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0;">© ${new Date().getFullYear()} Dev2Production.Tech - All Rights Reserved</p>
          </div>
        </div>
      `
    };

    await sendEmail(adminMailOptions);

    // Send confirmation email to user
    const userMailOptions = {
      from: `"Dev2Production.Tech" <${process.env.ZOHO_EMAIL}>`,
      to: email,
      subject: 'Thank you for contacting Dev2Production.Tech',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Thank You for Reaching Out!</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">Hi <strong>${name}</strong>,</p>
            
            <p style="color: #4b5563; font-size: 15px; line-height: 1.8;">
              Thank you for contacting <strong style="color: #0ea5e9;">Dev2Production.Tech</strong>. We've received your message and our team will review it shortly.
            </p>

            <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #0ea5e9;">
              <p style="color: #1e40af; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>⏱️ Expected Response Time:</strong> Within 4 business hours<br>
                <strong>📧 Your message has been logged with ID:</strong> ${Date.now()}
              </p>
            </div>

            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0; color: #374151;"><strong>Your Message:</strong></p>
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 0;">${message.replace(/\n/g, '<br>')}</p>
            </div>

            <p style="color: #4b5563; font-size: 15px; line-height: 1.8; margin-top: 25px;">
              In the meantime, feel free to explore our services and learn more about how we can help transform your ideas into production-ready applications.
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="https://dev2production.tech" style="display: inline-block; background: linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Visit Our Website</a>
            </div>

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                Best regards,<br>
                <strong style="color: #0ea5e9;">Dev2Production.Tech Team</strong><br>
                <a href="mailto:sajjadali@dev2production.tech" style="color: #8b5cf6; text-decoration: none;">sajjadali@dev2production.tech</a>
              </p>
            </div>
          </div>
          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0 0 10px 0;">© ${new Date().getFullYear()} Dev2Production.Tech - All Rights Reserved</p>
            <p style="margin: 0;">
              <a href="https://dev2production.tech" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">Website</a> | 
              <a href="https://dev2production.tech/#/services" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">Services</a> | 
              <a href="https://dev2production.tech/#/about" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">About</a>
            </p>
          </div>
        </div>
      `
    };

    await sendEmail(userMailOptions);

    res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully! Check your email for confirmation.'
    });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later or email us directly at sajjadali@dev2production.tech'
    });
  }
});

// Project Discussion Form Endpoint
app.post('/api/project-inquiry', limiter, async (req, res) => {
  try {
    const {
      name,
      email,
      company,
      phone,
      projectType,
      budget,
      timeline,
      description,
      additionalInfo
    } = req.body;

    // Validation
    if (!name || !email || !projectType || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, project type, and description'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Send email to admin
    const adminMailOptions = {
      from: `"${name}" <${process.env.ZOHO_EMAIL}>`,
      replyTo: email,
      to: process.env.ZOHO_EMAIL,
      subject: `New Project Inquiry: ${projectType} - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🚀 New Project Inquiry</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <div style="background: linear-gradient(135deg, #eff6ff 0%, #f3e8ff 100%); padding: 20px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #8b5cf6;">
              <h2 style="color: #5b21b6; margin: 0 0 10px 0; font-size: 20px;">Project Type: ${projectType}</h2>
              ${budget ? `<p style="color: #7c3aed; margin: 0; font-size: 15px;"><strong>Budget Range:</strong> ${budget}</p>` : ''}
              ${timeline ? `<p style="color: #7c3aed; margin: 5px 0 0 0; font-size: 15px;"><strong>Timeline:</strong> ${timeline}</p>` : ''}
            </div>

            <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px;">Contact Information</h3>
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 0 0 25px 0;">
              <p style="margin: 0 0 12px 0;"><strong style="color: #1f2937;">Name:</strong> <span style="color: #4b5563;">${name}</span></p>
              <p style="margin: 0 0 12px 0;"><strong style="color: #1f2937;">Email:</strong> <span style="color: #0ea5e9;">${email}</span></p>
              ${company ? `<p style="margin: 0 0 12px 0;"><strong style="color: #1f2937;">Company:</strong> <span style="color: #4b5563;">${company}</span></p>` : ''}
              ${phone ? `<p style="margin: 0;"><strong style="color: #1f2937;">Phone:</strong> <span style="color: #4b5563;">${phone}</span></p>` : ''}
            </div>

            <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px;">Project Description</h3>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 0 0 25px 0; border: 2px solid #e5e7eb;">
              <p style="color: #4b5563; line-height: 1.8; margin: 0;">${description.replace(/\n/g, '<br>')}</p>
            </div>

            ${additionalInfo ? `
              <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px;">Additional Information</h3>
              <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 0 0 25px 0; border-left: 4px solid #f59e0b;">
                <p style="color: #92400e; line-height: 1.8; margin: 0;">${additionalInfo.replace(/\n/g, '<br>')}</p>
              </div>
            ` : ''}

            <div style="margin-top: 30px; padding: 20px; background: linear-gradient(135deg, #ecfdf5 0%, #dbeafe 100%); border-radius: 8px; border-left: 4px solid #10b981;">
              <p style="color: #065f46; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>📌 Next Steps:</strong><br>
                1. Review the project requirements<br>
                2. Schedule a consultation call<br>
                3. Prepare a detailed proposal<br>
                4. Send initial timeline and cost estimate
              </p>
            </div>

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                <strong>Quick Action:</strong> Reply to this email to start the conversation with ${name}
              </p>
            </div>
          </div>
          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0;">Inquiry ID: ${Date.now()}</p>
            <p style="margin: 5px 0 0 0;">© ${new Date().getFullYear()} Dev2Production.Tech</p>
          </div>
        </div>
      `
    };

    await sendEmail(adminMailOptions);

    // Send confirmation email to user
    const userMailOptions = {
      from: `"Dev2Production.Tech" <${process.env.ZOHO_EMAIL}>`,
      to: email,
      subject: `Project Inquiry Received - ${projectType}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
          <div style="background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Project Inquiry Received!</h1>
          </div>
          <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">Hi <strong>${name}</strong>,</p>
            
            <p style="color: #4b5563; font-size: 15px; line-height: 1.8;">
              Thank you for your interest in working with <strong style="color: #8b5cf6;">Dev2Production.Tech</strong>! We're excited to learn about your <strong>${projectType}</strong> project.
            </p>

            <div style="background: linear-gradient(135deg, #eff6ff 0%, #f3e8ff 100%); padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #8b5cf6;">
              <h3 style="color: #5b21b6; margin: 0 0 15px 0; font-size: 18px;">What Happens Next?</h3>
              <div style="color: #6b21a8;">
                <p style="margin: 0 0 10px 0; line-height: 1.6;">✅ <strong>Step 1:</strong> Our team reviews your project requirements (within 4 hours)</p>
                <p style="margin: 0 0 10px 0; line-height: 1.6;">✅ <strong>Step 2:</strong> We'll schedule a free consultation call to discuss details</p>
                <p style="margin: 0 0 10px 0; line-height: 1.6;">✅ <strong>Step 3:</strong> Receive a detailed proposal with timeline and cost breakdown</p>
                <p style="margin: 0; line-height: 1.6;">✅ <strong>Step 4:</strong> Project kickoff and development begins!</p>
              </div>
            </div>

            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h4 style="color: #1f2937; margin: 0 0 15px 0; font-size: 16px;">Your Project Details:</h4>
              <p style="margin: 0 0 10px 0; color: #4b5563;"><strong>Project Type:</strong> ${projectType}</p>
              ${budget ? `<p style="margin: 0 0 10px 0; color: #4b5563;"><strong>Budget:</strong> ${budget}</p>` : ''}
              ${timeline ? `<p style="margin: 0 0 10px 0; color: #4b5563;"><strong>Timeline:</strong> ${timeline}</p>` : ''}
              <p style="margin: 0 0 10px 0; color: #4b5563;"><strong>Inquiry ID:</strong> #${Date.now()}</p>
            </div>

            <div style="background-color: #ecfdf5; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #10b981;">
              <p style="color: #065f46; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>💡 Pro Tip:</strong> While you wait, check out our portfolio and case studies to see similar projects we've delivered successfully.
              </p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="https://dev2production.tech/#/services" style="display: inline-block; background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; margin-right: 10px;">View Services</a>
              <a href="https://dev2production.tech/#/about" style="display: inline-block; background: white; color: #8b5cf6; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; border: 2px solid #8b5cf6;">About Us</a>
            </div>

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                Questions? Reply directly to this email or call us at your convenience.<br><br>
                Best regards,<br>
                <strong style="color: #8b5cf6;">Dev2Production.Tech Team</strong><br>
                <a href="mailto:sajjadali@dev2production.tech" style="color: #ec4899; text-decoration: none;">sajjadali@dev2production.tech</a>
              </p>
            </div>
          </div>
          <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
            <p style="margin: 0 0 10px 0;">© ${new Date().getFullYear()} Dev2Production.Tech - All Rights Reserved</p>
            <p style="margin: 0;">
              <a href="https://dev2production.tech" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">Website</a> | 
              <a href="https://dev2production.tech/#/services" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">Services</a> | 
              <a href="https://dev2production.tech/#/about" style="color: #9ca3af; text-decoration: none; margin: 0 10px;">About</a>
            </p>
          </div>
        </div>
      `
    };

    await sendEmail(userMailOptions);

    res.status(200).json({
      success: true,
      message: 'Your project inquiry has been submitted successfully! Check your email for confirmation and next steps.'
    });

  } catch (error) {
    console.error('Project inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit project inquiry. Please try again later or email us directly at sajjadali@dev2production.tech'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error. Please try again later.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Email server running on port ${PORT}`);
  console.log(`📧 Using Zoho SMTP: ${process.env.ZOHO_EMAIL || 'sajjadali@dev2production.tech'}`);
  console.log(`🌐 Accepting requests from: ${process.env.FRONTEND_URL || 'all origins'}`);
});
