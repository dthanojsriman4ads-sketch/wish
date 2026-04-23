import smtplib
import os
import requests
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

# SMTP Configuration - Use environment variables for security
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "thanojsriman085@gmail.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "your-app-password-here")

def send_birthday_email(
    to_email: str,
    recipient_name: str,
    message: str,
    wish_url: str,
    pdf_path: Optional[str] = None
):
    try:
        msg = MIMEMultipart()
        msg['From'] = SMTP_USER
        msg['To'] = to_email
        msg['Subject'] = f"🎂 A Special Birthday Surprise for {recipient_name}!"

        # HTML Body
        html_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #6366f1;">Happy Birthday, {recipient_name}! 🎉</h2>
                    <p>Someone has prepared a beautiful surprise for you to celebrate your special day.</p>
                    <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p style="font-style: italic;">"{message}"</p>
                    </div>
                    <p>Click the link below to unlock your full birthday experience:</p>
                    <a href="{wish_url}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Unlock My Surprise</a>
                    <p style="margin-top: 30px; font-size: 0.8em; color: #777;">Enjoy your special day!</p>
                </div>
            </body>
        </html>
        """
        msg.attach(MIMEText(html_body, 'html'))

        # Attach PDF if available
        if pdf_path:
            if pdf_path.startswith("http"):
                # It's a Supabase URL
                try:
                    response = requests.get(pdf_path)
                    if response.status_code == 200:
                        part = MIMEApplication(response.content, Name="Birthday_Card.pdf")
                        part['Content-Disposition'] = 'attachment; filename="Birthday_Card.pdf"'
                        msg.attach(part)
                except Exception as e:
                    print(f"Error downloading PDF for attachment: {e}")
            else:
                # Fallback to local path (for backward compatibility or local testing)
                if os.path.exists(pdf_path):
                    with open(pdf_path, "rb") as f:
                        part = MIMEApplication(f.read(), Name=os.path.basename(pdf_path))
                        part['Content-Disposition'] = f'attachment; filename="{os.path.basename(pdf_path)}"'
                        msg.attach(part)

        # Connect and send
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
            
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
