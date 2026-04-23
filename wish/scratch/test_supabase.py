import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

URL = os.getenv("SUPABASE_URL")
KEY = os.getenv("SUPABASE_KEY")

try:
    supabase: Client = create_client(URL, KEY)
    
    print("Testing REAL UPLOAD to 'uploads' bucket...")
    
    test_content = b"This is a test file to verify storage access."
    file_name = "connection_test.txt"
    
    try:
        # Try to upload
        response = supabase.storage.from_("uploads").upload(
            path=file_name,
            file=test_content,
            file_options={"upsert": "true"}
        )
        print("RESULT: SUCCESS! Upload worked!")
        
        # Try to get public URL
        public_url = supabase.storage.from_("uploads").get_public_url(file_name)
        print(f"Public URL: {public_url}")
        
    except Exception as e:
        print(f"RESULT: FAILED! Could not upload. Error: {e}")
        print("\nPossible reasons:")
        print("1. The bucket name is not exactly 'uploads'")
        print("2. You haven't created the 'uploads' bucket yet.")
        print("3. You haven't added a 'Policy' to allow 'INSERT' for the 'anon' role.")

except Exception as e:
    print(f"Connection Error: {e}")
