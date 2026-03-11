"""
Servidor de desenvolvimento do Mindflow Dashboard
Roda FastAPI com hot-reload
"""

import uvicorn
import os
import sys

# Adicionar diretório atual ao path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    print("=" * 50)
    print(" MINDFLOW DASHBOARD - Multi-Tenant")
    print(" http://localhost:8888")
    print("=" * 50)

    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8888,
        reload=True,
        reload_dirs=["backend", "frontend"]
    )
