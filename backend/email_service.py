import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from itsdangerous import URLSafeTimedSerializer
import os
import secrets
import string

class EmailService:
    def __init__(self, app=None):
        self.app = app
        if app:
            self.init_app(app)
    
    def init_app(self, app):
        # Email configuration
        app.config.setdefault('MAIL_SERVER', 'smtp.gmail.com')
        app.config.setdefault('MAIL_PORT', 587)
        app.config.setdefault('MAIL_USE_TLS', True)
        app.config.setdefault('MAIL_USERNAME', os.getenv('MAIL_USERNAME', ''))
        app.config.setdefault('MAIL_PASSWORD', os.getenv('MAIL_PASSWORD', ''))
        app.config.setdefault('MAIL_DEFAULT_SENDER', os.getenv('MAIL_DEFAULT_SENDER', ''))
        app.config.setdefault('SECRET_KEY', os.getenv('SECRET_KEY', 'dev-secret-key'))
        app.config.setdefault('FRONTEND_URL', os.getenv('FRONTEND_URL', 'http://localhost:3000'))
        
        self.serializer = URLSafeTimedSerializer(app.config['SECRET_KEY'])
    
    def generate_temp_password(self, length=12):
        """Generate a temporary password for new employees"""
        alphabet = string.ascii_letters + string.digits + "!@#$%"
        return ''.join(secrets.choice(alphabet) for _ in range(length))
    
    def generate_onboarding_token(self, employee_email):
        """Generate a secure token for onboarding links"""
        return self.serializer.dumps(employee_email, salt='onboarding-salt')
    
    def verify_onboarding_token(self, token, max_age=86400):  # 24 hours
        """Verify an onboarding token"""
        try:
            email = self.serializer.loads(
                token,
                salt='onboarding-salt',
                max_age=max_age
            )
            return email
        except:
            return None
    
    def send_onboarding_email(self, employee_name, employee_email, temp_password):
        """Send onboarding email with temporary password and download link"""
        try:
            # Generate onboarding token
            token = self.generate_onboarding_token(employee_email)
            onboarding_url = f"{self.app.config['FRONTEND_URL']}?email={employee_email}&token={token}"
            
            # Create email content
            subject = "Welcome to Time Tracker - Your Account Details"
            
            html_body = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                    .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                    .header {{ background: #3b82f6; color: white; padding: 20px; text-align: center; }}
                    .content {{ padding: 20px; background: #f8fafc; }}
                    .credentials {{ background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3b82f6; }}
                    .button {{ 
                        display: inline-block; 
                        background: #3b82f6; 
                        color: white; 
                        padding: 12px 24px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        margin: 10px 0;
                    }}
                    .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome to Time Tracker!</h1>
                    </div>
                    <div class="content">
                        <h2>Hello {employee_name},</h2>
                        <p>Your Time Tracker account has been created successfully. Please use the following credentials to access your account:</p>
                        
                        <div class="credentials">
                            <strong>Email:</strong> {employee_email}<br>
                            <strong>Temporary Password:</strong> {temp_password}
                        </div>
                        
                        <p><strong>Important:</strong> This is a temporary password. You will be required to change it during your first login.</p>
                        
                        <h3>Get Started:</h3>
                        <ol>
                            <li>Click the onboarding link below to access the setup page</li>
                            <li>Log in with your credentials</li>
                            <li>Change your password</li>
                            <li>Download the Mac app (M1 optimized)</li>
                        </ol>
                        
                        <div style="text-align: center; margin: 20px 0;">
                            <a href="{onboarding_url}" class="button">Complete Onboarding</a>
                        </div>
                        
                        <p><strong>System Requirements:</strong> Mac with Apple Silicon (M1/M2) processor</p>
                        
                        <p>If you have any questions or need assistance, please contact your administrator.</p>
                    </div>
                    <div class="footer">
                        <p>This email was sent by Time Tracker System. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            text_body = f"""
            Welcome to Time Tracker!
            
            Hello {employee_name},
            
            Your Time Tracker account has been created successfully.
            
            Login Credentials:
            Email: {employee_email}
            Temporary Password: {temp_password}
            
            Important: This is a temporary password. You will be required to change it during your first login.
            
            Complete your onboarding: {onboarding_url}
            
            Steps to get started:
            1. Click the onboarding link above
            2. Log in with your credentials
            3. Change your password
            4. Download the Mac app (M1 optimized)
            
            System Requirements: Mac with Apple Silicon (M1/M2) processor
            
            If you have any questions, please contact your administrator.
            """
            
            return self._send_email(employee_email, subject, html_body, text_body, temp_password)
            
        except Exception as e:
            print(f"Error sending onboarding email: {str(e)}")
            return False
    
    def _send_email(self, to_email, subject, html_body, text_body, temp_password=None):
        """Send email using SMTP"""
        try:
            # Check if email credentials are configured
            if not self.app.config.get('MAIL_USERNAME') or not self.app.config.get('MAIL_PASSWORD'):
                print("=" * 50)
                print("EMAIL NOTIFICATION (Demo Mode - No SMTP Credentials)")
                print("=" * 50)
                print(f"To: {to_email}")
                print(f"Subject: {subject}")
                print("\n--- EMAIL CONTENT ---")
                print(text_body)
                print("=" * 50)
                print("💡 To send real emails, set MAIL_USERNAME and MAIL_PASSWORD environment variables")
                return True
            
            # Send actual email
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = self.app.config['MAIL_DEFAULT_SENDER']
            msg['To'] = to_email
            
            text_part = MIMEText(text_body, 'plain')
            html_part = MIMEText(html_body, 'html')
            
            msg.attach(text_part)
            msg.attach(html_part)
            
            server = smtplib.SMTP(self.app.config['MAIL_SERVER'], self.app.config['MAIL_PORT'])
            server.starttls()
            server.login(self.app.config['MAIL_USERNAME'], self.app.config['MAIL_PASSWORD'])
            server.send_message(msg)
            server.quit()
            
            print(f"✅ Email sent successfully to {to_email}")
            if temp_password:
                print(f"🔑 Temporary password for {to_email}: {temp_password}")
            return True
            
        except Exception as e:
            print(f"❌ Error sending email to {to_email}: {str(e)}")
            print("📧 Email content (for debugging):")
            print(text_body)
            return False
