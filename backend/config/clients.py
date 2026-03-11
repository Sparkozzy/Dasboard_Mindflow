"""
Configuração Multi-Tenant
Cada cliente tem suas próprias credenciais e configurações
"""

import os
from typing import Dict, Any, List
from dataclasses import dataclass, field

@dataclass
class ClientConfig:
    """Configuração de um cliente"""
    id: str
    name: str
    supabase_url: str
    supabase_key: str
    leads_table: str
    calls_table: str
    whatsapp_table: str
    modules: List[str]
    zapi_instance: str = ""
    zapi_token: str = ""
    zapi_client_token: str = ""
    meta_ads_config: Dict[str, str] = field(default_factory=dict)

    @property
    def zapi_qr_url(self) -> str:
        if self.zapi_instance and self.zapi_token:
            return f"https://api.z-api.io/instances/{self.zapi_instance}/token/{self.zapi_token}/qr-code"
        return ""

    @property
    def zapi_status_url(self) -> str:
        if self.zapi_instance and self.zapi_token:
            return f"https://api.z-api.io/instances/{self.zapi_instance}/token/{self.zapi_token}/status"
        return ""


CLIENTS: Dict[str, ClientConfig] = {
    "mindflow": ClientConfig(
        id="mindflow",
        name="Mindflow",
        supabase_url=os.getenv("MINDFLOW_SUPABASE_URL", "https://ghayhpwthdbmnpsptcnb.supabase.co"),
        supabase_key=os.getenv("MINDFLOW_SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdoYXlocHd0aGRibW5wc3B0Y25iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY3MTI3MTMsImV4cCI6MjA2MjI4ODcxM30.S2eyQXNn222n7eHMAXIzfAub8dBiWYlOSyXGFo1LIpA"),
        leads_table="Leads_Mindflow",
        calls_table="Retell_calls_Mindflow",
        whatsapp_table="n8n_chat_histories",
        modules=["voice_outbound", "whatsapp", "meta_ads", "calendar"],
        zapi_instance=os.getenv("MINDFLOW_ZAPI_INSTANCE", ""),
        zapi_token=os.getenv("MINDFLOW_ZAPI_TOKEN", ""),
    ),
    "tikpag": ClientConfig(
        id="tikpag",
        name="Tik Pag",
        supabase_url=os.getenv("TIKPAG_SUPABASE_URL", "https://hkshqqstbfnuqgzpydgg.supabase.co"),
        supabase_key=os.getenv("TIKPAG_SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhrc2hxcXN0YmZudXFnenB5ZGdnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDY2Mjc3NSwiZXhwIjoyMDg2MjM4Nzc1fQ.Uv-FkyhOiCbYy-zwAVAwQPVxixx-pPH8D9SVcrw4X2o"),
        leads_table="Leads",
        calls_table="Retell_calls_Mindflow",
        whatsapp_table="n8n_chat_histories",
        modules=["voice_outbound", "whatsapp"],
        zapi_instance=os.getenv("TIKPAG_ZAPI_INSTANCE", "3E5F252F583800117B3E5ED75F1870FF"),
        zapi_token=os.getenv("TIKPAG_ZAPI_TOKEN", "B2DBDB410613AA53131EC271"),
    ),
}


def get_client(client_id: str) -> ClientConfig:
    if client_id not in CLIENTS:
        raise ValueError(f"Cliente '{client_id}' não encontrado")
    return CLIENTS[client_id]


def get_all_clients() -> Dict[str, ClientConfig]:
    return CLIENTS


def get_client_list() -> List[Dict[str, str]]:
    return [
        {"id": c.id, "name": c.name, "modules": c.modules}
        for c in CLIENTS.values()
    ]
