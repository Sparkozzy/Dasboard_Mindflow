"""
Mindflow Dashboard - API Multi-Tenant
"""

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from typing import Optional
import os

from .config.clients import get_client, get_all_clients, get_client_list
from .integrations.supabase_client import create_client_for_tenant
from .integrations.zapi_client import ZAPIClient

app = FastAPI(
    title="Mindflow Dashboard API",
    description="API Multi-Tenant para Dashboard de Analytics",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- CLIENTES ---

@app.get("/api/clients")
async def list_clients():
    return {"clients": get_client_list(), "total": len(get_client_list())}

@app.get("/api/clients/{client_id}")
async def get_client_info(client_id: str):
    try:
        client = get_client(client_id)
        return {"id": client.id, "name": client.name, "modules": client.modules, "has_zapi": bool(client.zapi_instance)}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# --- DASHBOARD ---

@app.get("/api/dashboard/{client_id}/overview")
async def get_dashboard_overview(client_id: str, days: int = Query(default=30)):
    try:
        client_config = get_client(client_id)
        supabase = create_client_for_tenant(client_config)
        voice = supabase.get_voice_metrics(days)
        whatsapp = supabase.get_whatsapp_metrics(days)
        leads_count = supabase.get_leads_count(days)
        scheduled = supabase.get_scheduled_meetings(days)
        return {
            "client": {"id": client_config.id, "name": client_config.name},
            "period_days": days,
            "voice": voice,
            "whatsapp": whatsapp,
            "leads": {"total": leads_count},
            "scheduled": scheduled,
            "modules": client_config.modules
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/dashboard/{client_id}/voice")
async def get_voice_metrics(client_id: str, days: int = Query(default=30)):
    try:
        client_config = get_client(client_id)
        supabase = create_client_for_tenant(client_config)
        return supabase.get_voice_metrics(days)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/api/dashboard/{client_id}/whatsapp")
async def get_whatsapp_metrics(client_id: str, days: int = Query(default=30)):
    try:
        client_config = get_client(client_id)
        supabase = create_client_for_tenant(client_config)
        return supabase.get_whatsapp_metrics(days)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/api/dashboard/{client_id}/leads")
async def get_leads(client_id: str, days: int = Query(default=30), limit: int = Query(default=100)):
    try:
        client_config = get_client(client_id)
        supabase = create_client_for_tenant(client_config)
        leads = supabase.get_leads(days, limit)
        return {"total": len(leads), "leads": leads}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/api/dashboard/{client_id}/conversations")
async def get_conversations(client_id: str, limit: int = Query(default=20)):
    try:
        client_config = get_client(client_id)
        supabase = create_client_for_tenant(client_config)
        return supabase.get_recent_conversations(limit)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# --- Z-API ---

@app.get("/api/zapi/{client_id}/status")
async def get_zapi_status(client_id: str):
    try:
        client_config = get_client(client_id)
        if not client_config.zapi_instance:
            return {"configured": False, "message": "Z-API não configurada para este cliente"}
        zapi = ZAPIClient(instance_id=client_config.zapi_instance, token=client_config.zapi_token, client_token=client_config.zapi_client_token)
        status = zapi.get_status()
        status["configured"] = True
        return status
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/api/zapi/{client_id}/qr-code")
async def get_zapi_qr_code(client_id: str):
    try:
        client_config = get_client(client_id)
        if not client_config.zapi_instance:
            raise HTTPException(status_code=400, detail="Z-API não configurada para este cliente")
        zapi = ZAPIClient(instance_id=client_config.zapi_instance, token=client_config.zapi_token, client_token=client_config.zapi_client_token)
        return zapi.get_qr_code()
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.post("/api/zapi/{client_id}/disconnect")
async def disconnect_zapi(client_id: str):
    try:
        client_config = get_client(client_id)
        if not client_config.zapi_instance:
            raise HTTPException(status_code=400, detail="Z-API não configurada")
        zapi = ZAPIClient(instance_id=client_config.zapi_instance, token=client_config.zapi_token, client_token=client_config.zapi_client_token)
        return zapi.disconnect()
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.post("/api/zapi/{client_id}/restart")
async def restart_zapi(client_id: str):
    try:
        client_config = get_client(client_id)
        if not client_config.zapi_instance:
            raise HTTPException(status_code=400, detail="Z-API não configurada")
        zapi = ZAPIClient(instance_id=client_config.zapi_instance, token=client_config.zapi_token, client_token=client_config.zapi_client_token)
        return zapi.restart()
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

# --- FRONTEND STATIC ---

frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend")
if os.path.exists(frontend_path):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_path, "assets")), name="assets")

    @app.get("/")
    async def serve_frontend():
        return FileResponse(os.path.join(frontend_path, "index.html"))

    @app.get("/login.html")
    async def serve_login():
        return FileResponse(os.path.join(frontend_path, "login.html"))

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0"}
