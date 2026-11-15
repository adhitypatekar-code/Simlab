import sys
import os
import time
import urllib.request
import json
import threading
import uvicorn

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.core.config import settings
from app.db.session import engine, init_db

print("=== SimuLab Backend Verification ===")
print("1. Testing Pydantic Core Settings:")
print(f"   APP_NAME: {settings.APP_NAME}")
print(f"   APP_ENV: {settings.APP_ENV}")
print(f"   DATABASE_URL: {settings.DATABASE_URL}")
print(f"   FRONTEND_ORIGIN: {settings.FRONTEND_ORIGIN}")

print("\n2. Testing Database Session & SQLite Connection:")
init_db()
with engine.connect() as conn:
    print("   SQLAlchemy connected successfully to SQLite database.")

print("\n3. Starting Uvicorn in background thread on http://127.0.0.1:8000...")
config = uvicorn.Config(app=app, host="127.0.0.1", port=8000, log_level="warning")
server = uvicorn.Server(config)
server_thread = threading.Thread(target=server.run, daemon=True)
server_thread.start()

# Wait for server to bind
time.sleep(1.5)

print("\n4. Probing Live Endpoints via HTTP:")
try:
    # Health endpoint
    with urllib.request.urlopen("http://127.0.0.1:8000/api/v1/health", timeout=5) as response:
        assert response.status == 200, f"Expected 200, got {response.status}"
        data = json.loads(response.read().decode())
        print(f"   GET /api/v1/health -> Status: {response.status}, Body: {data}")
        assert data["status"] == "healthy", f"Expected 'healthy', got '{data['status']}'"
        assert data["application"] == "SimuLab API", f"Expected 'SimuLab API', got '{data['application']}'"

    # Swagger Docs
    with urllib.request.urlopen("http://127.0.0.1:8000/docs", timeout=5) as response:
        assert response.status == 200
        print(f"   GET /docs -> Status: {response.status}")

    # OpenAPI schema
    with urllib.request.urlopen("http://127.0.0.1:8000/api/v1/openapi.json", timeout=5) as response:
        assert response.status == 200
        spec = json.loads(response.read().decode())
        print(f"   GET /api/v1/openapi.json -> Status: {response.status}, Title: {spec['info']['title']}")

    # Root endpoint
    with urllib.request.urlopen("http://127.0.0.1:8000/", timeout=5) as response:
        assert response.status == 200
        root_data = json.loads(response.read().decode())
        print(f"   GET / -> Status: {response.status}, Body: {root_data}")

    # CORS header test
    req = urllib.request.Request("http://127.0.0.1:8000/api/v1/health")
    req.add_header("Origin", "http://localhost:5173")
    with urllib.request.urlopen(req, timeout=5) as response:
        cors_header = response.headers.get("access-control-allow-origin")
        print(f"   CORS Access-Control-Allow-Origin: {cors_header}")
        assert cors_header == "http://localhost:5173", f"Expected http://localhost:5173, got {cors_header}"

    print("\n>>> ALL BACKEND VERIFICATIONS SUCCEEDED! <<<")
finally:
    server.should_exit = True
