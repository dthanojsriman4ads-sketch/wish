import os
from typing import List, Optional
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY else None

def get_client():
    if not supabase:
        print("ERROR: Supabase credentials not found in environment variables.")
    return supabase

def add_wish(wish: dict):
    client = get_client()
    if not client: return
    # Wish is a Pydantic model dict
    client.table("wishes").insert(wish).execute()

def get_wish_by_id(wish_id: str) -> Optional[dict]:
    client = get_client()
    if not client: return None
    response = client.table("wishes").select("*").eq("id", wish_id).execute()
    return response.data[0] if response.data else None

def get_all_wishes() -> List[dict]:
    client = get_client()
    if not client: return []
    response = client.table("wishes").select("*").execute()
    return response.data

def delete_wish(wish_id: str) -> bool:
    client = get_client()
    if not client: return False
    client.table("wishes").delete().eq("id", wish_id).execute()
    return True

def update_wish(wish_id: str, updated_data: dict) -> Optional[dict]:
    client = get_client()
    if not client: return None
    client.table("wishes").update(updated_data).eq("id", wish_id).execute()
    return get_wish_by_id(wish_id)
