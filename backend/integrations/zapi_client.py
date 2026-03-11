"""
Cliente Z-API para WhatsApp
"""

import requests
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)


class ZAPIClient:
    BASE_URL = "https://api.z-api.io"

    def __init__(self, instance_id: str, token: str, client_token: str = ""):
        self.instance_id = instance_id
        self.token = token
        self.client_token = client_token
        self.base_url = f"{self.BASE_URL}/instances/{instance_id}/token/{token}"

    def _get_headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.client_token:
            headers["Client-Token"] = self.client_token
        return headers

    def get_status(self) -> Dict[str, Any]:
        try:
            response = requests.get(
                f"{self.base_url}/status",
                headers=self._get_headers(),
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    "success": True,
                    "connected": data.get("connected", False),
                    "smartphoneConnected": data.get("smartphoneConnected", False),
                    "session": data.get("session", ""),
                    "raw": data
                }
            else:
                return {"success": False, "connected": False, "error": response.text, "status_code": response.status_code}
        except Exception as e:
            logger.error(f"Erro ao verificar status Z-API: {e}")
            return {"success": False, "connected": False, "error": str(e)}

    def get_qr_code(self) -> Dict[str, Any]:
        try:
            response = requests.get(
                f"{self.base_url}/qr-code",
                headers=self._get_headers(),
                timeout=30
            )
            if response.status_code == 200:
                data = response.json()
                qr_value = data.get("value") or data.get("qrcode") or data.get("base64")
                if qr_value:
                    if qr_value.startswith("data:image"):
                        qr_base64 = qr_value
                    else:
                        qr_base64 = f"data:image/png;base64,{qr_value}"
                    return {"success": True, "qr_code": qr_base64, "message": "Escaneie o QR Code com o WhatsApp"}
                else:
                    return {"success": False, "qr_code": None, "message": "QR Code não disponível. Verifique se já está conectado.", "raw": data}
            elif response.status_code == 400:
                return {"success": False, "qr_code": None, "message": "Sessão já conectada ou Client-Token não configurado", "error": response.text}
            else:
                return {"success": False, "qr_code": None, "error": response.text, "status_code": response.status_code}
        except Exception as e:
            logger.error(f"Erro ao obter QR Code: {e}")
            return {"success": False, "qr_code": None, "error": str(e)}

    def disconnect(self) -> Dict[str, Any]:
        try:
            response = requests.get(
                f"{self.base_url}/disconnect",
                headers=self._get_headers(),
                timeout=10
            )
            return {"success": response.status_code == 200, "message": "Sessão desconectada" if response.status_code == 200 else response.text}
        except Exception as e:
            logger.error(f"Erro ao desconectar: {e}")
            return {"success": False, "error": str(e)}

    def restart(self) -> Dict[str, Any]:
        try:
            response = requests.get(
                f"{self.base_url}/restart",
                headers=self._get_headers(),
                timeout=30
            )
            return {"success": response.status_code == 200, "message": "Instância reiniciada" if response.status_code == 200 else response.text}
        except Exception as e:
            logger.error(f"Erro ao reiniciar: {e}")
            return {"success": False, "error": str(e)}
