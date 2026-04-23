from pydantic import BaseModel
from typing import Optional
from datetime import date
import uuid

class WishBase(BaseModel):
    name: str
    email: Optional[str] = None
    dob: str
    occasion: str = "Birthday"
    message: Optional[str] = "Happy Birthday! Have a wonderful day filled with joy and laughter."
    pin: Optional[str] = None

class WishCreate(WishBase):
    pass

class Wish(WishBase):
    id: str
    pdf_path: Optional[str] = None
    created_at: str
    qr_url: Optional[str] = None
    is_protected: bool = False
    auto_mail_enabled: bool = False
    mail_sent: bool = False

    class Config:
        from_attributes = True
        populate_by_name = True
