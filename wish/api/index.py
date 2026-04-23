from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import uuid
import os
from datetime import datetime
import qrcode
from io import BytesIO
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

load_dotenv()

from models import Wish, WishCreate
import storage
from mailer import send_birthday_email
import asyncio
from contextlib import asynccontextmanager

# Domain configuration for QR codes and Emails
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start the email scheduler
    asyncio.create_task(email_scheduler())
    yield

app = FastAPI(title="Birthday Wish API", lifespan=lifespan)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Birthday Wish API is running"}

@app.post("/api/wishes", response_model=Wish)
async def create_wish(
    name: str = Form(...),
    email: Optional[str] = Form(None),
    dob: str = Form(...),
    occasion: str = Form("Birthday"),
    message: Optional[str] = Form(None),
    pin: Optional[str] = Form(None),
    auto_mail_enabled: bool = Form(False),
    pdf_file: Optional[UploadFile] = File(None)
):
    wish_id = str(uuid.uuid4())
    pdf_url = None

    if pdf_file:
        file_extension = os.path.splitext(pdf_file.filename)[1]
        file_name = f"{wish_id}{file_extension}"
        
        # Upload to Supabase Storage
        file_content = await pdf_file.read()
        client = storage.get_client()
        if client:
            try:
                # Ensure "uploads" bucket exists or this will fail
                client.storage.from_("uploads").upload(file_name, file_content)
                pdf_url = client.storage.from_("uploads").get_public_url(file_name)
            except Exception as e:
                print(f"Error uploading to Supabase: {e}")

    new_wish = Wish(
        id=wish_id,
        name=name,
        email=email,
        dob=dob,
        occasion=occasion,
        message=message or f"Happy {occasion}! Have a wonderful day filled with joy and laughter.",
        pdf_path=pdf_url, # Now stores the full public URL
        pin=pin if pin and pin.strip() else None,
        created_at=datetime.now().isoformat(),
        qr_url=f"/api/qr/{wish_id}",
        is_protected=bool(pin and pin.strip()),
        auto_mail_enabled=auto_mail_enabled,
        mail_sent=False
    )

    storage.add_wish(new_wish.dict())
    return new_wish

@app.get("/api/wishes", response_model=List[Wish])
async def list_wishes():
    return storage.get_all_wishes()

@app.get("/api/wishes/{wish_id}")
async def get_wish(wish_id: str):
    wish = storage.get_wish_by_id(wish_id)
    if not wish:
        raise HTTPException(status_code=404, detail="Wish not found")
    
    # Mask sensitive data if protected
    response_wish = wish.copy()
    wish_pin = response_wish.get("pin")
    if wish_pin and str(wish_pin).strip():
        response_wish["is_protected"] = True
        response_wish["message"] = None
        response_wish["pdf_path"] = None
        response_wish["pin"] = None
    else:
        response_wish["is_protected"] = False
        
    return response_wish

@app.post("/api/wishes/{wish_id}/verify")
async def verify_pin(wish_id: str, pin: str = Form(...)):
    wish = storage.get_wish_by_id(wish_id)
    if not wish:
        raise HTTPException(status_code=404, detail="Wish not found")
    
    if wish.get("pin") != pin:
        raise HTTPException(status_code=401, detail="Invalid PIN")
    
    response_wish = wish.copy()
    response_wish["is_protected"] = True
    return response_wish

@app.delete("/api/wishes/{wish_id}")
async def delete_wish(wish_id: str):
    success = storage.delete_wish(wish_id)
    if not success:
        raise HTTPException(status_code=404, detail="Wish not found")
    return {"message": "Wish deleted successfully"}

@app.put("/api/wishes/{wish_id}")
async def update_wish(
    wish_id: str,
    name: str = Form(...),
    email: Optional[str] = Form(None),
    dob: str = Form(...),
    occasion: str = Form("Birthday"),
    message: Optional[str] = Form(None),
    pin: Optional[str] = Form(None),
    auto_mail_enabled: bool = Form(False),
    pdf_file: Optional[UploadFile] = File(None)
):
    existing_wish = storage.get_wish_by_id(wish_id)
    if not existing_wish:
        raise HTTPException(status_code=404, detail="Wish not found")

    pdf_path = existing_wish.get("pdf_path")
    if pdf_file:
        file_extension = os.path.splitext(pdf_file.filename)[1]
        file_name = f"{wish_id}{file_extension}"
        
        file_content = await pdf_file.read()
        client = storage.get_client()
        if client:
            try:
                # Use upsert to overwrite existing file
                client.storage.from_("uploads").upload(file_name, file_content, {"upsert": "true"})
                pdf_path = client.storage.from_("uploads").get_public_url(file_name)
            except Exception as e:
                print(f"Error updating Supabase file: {e}")

    updated_data = {
        "name": name,
        "email": email,
        "dob": dob,
        "occasion": occasion,
        "message": message,
        "pin": pin if pin and pin.strip() else None,
        "pdf_path": pdf_path,
        "is_protected": bool(pin and pin.strip()),
        "auto_mail_enabled": auto_mail_enabled
    }
    
    updated_wish = storage.update_wish(wish_id, updated_data)
    return updated_wish

@app.get("/api/qr/{wish_id}")
async def get_qr(wish_id: str):
    url = f"{FRONTEND_URL}/wish/{wish_id}"
    
    img = qrcode.make(url)
    buf = BytesIO()
    img.save(buf)
    buf.seek(0)
    
    return StreamingResponse(buf, media_type="image/png")

async def email_scheduler():
    """Background task that checks for birthdays every hour and sends emails."""
    while True:
        try:
            wishes = storage.get_all_wishes()
            today_str = datetime.now().strftime("%m-%d")
            
            for wish in wishes:
                wish_id = wish.get("id")
                email = wish.get("email")
                dob = wish.get("dob")
                
                if wish.get("auto_mail_enabled") and not wish.get("mail_sent") and email:
                    try:
                        dob_date = datetime.strptime(dob, "%Y-%m-%d")
                        if dob_date.strftime("%m-%d") == today_str:
                            wish_url = f"{FRONTEND_URL}/wish/{wish_id}"
                            
                            success = send_birthday_email(
                                to_email=email,
                                recipient_name=wish.get("name"),
                                message=wish.get("message"),
                                wish_url=wish_url,
                                pdf_path=wish.get("pdf_path") # Now a URL
                            )
                            
                            if success:
                                storage.update_wish(wish_id, {"mail_sent": True})
                    except Exception as e:
                        print(f"Error processing wish {wish_id}: {e}")

        except Exception as e:
            print(f"Email scheduler error: {e}")
            
        await asyncio.sleep(3600)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
