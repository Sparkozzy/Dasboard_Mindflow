"""
Cliente Supabase Multi-Tenant
"""

from datetime import datetime, timedelta
from typing import Dict, Any, List
from supabase import create_client, Client
import logging

logger = logging.getLogger(__name__)


class SupabaseMultiTenant:
    def __init__(self, url: str, key: str, leads_table: str, calls_table: str, whatsapp_table: str):
        self.client: Client = create_client(url, key)
        self.leads_table = leads_table
        self.calls_table = calls_table
        self.whatsapp_table = whatsapp_table
        self.usd_to_brl = 5.50

    def get_voice_metrics(self, days: int = 30) -> Dict[str, Any]:
        start_date = datetime.now() - timedelta(days=days)
        start_str = start_date.strftime("%Y-%m-%dT%H:%M:%S")

        try:
            response = self.client.table(self.calls_table) \
                .select("*") \
                .gte("created_at", start_str) \
                .execute()

            all_calls = response.data if response.data else []
            calls = [c for c in all_calls if c.get("status") == "ended"] if any(c.get("status") for c in all_calls) else all_calls

            total_calls = len(calls)
            connected = 0
            conducted = 0
            ai_cost_total = 0.0
            daily_data = {}
            unique_numbers = set()

            for call in calls:
                duracao_raw = call.get("Duracao") or call.get("duration") or 0
                try:
                    duracao_ms = int(duracao_raw) if duracao_raw else 0
                    duracao_seconds = duracao_ms / 1000 if duracao_ms > 10000 else duracao_ms
                except (ValueError, TypeError):
                    duracao_seconds = 0

                if duracao_seconds > 30:
                    connected += 1
                if duracao_seconds > 60:
                    conducted += 1

                combined_cost = call.get("combined_cost") or call.get("Custo_call") or 0
                try:
                    cost_value = float(combined_cost) if combined_cost else 0
                    if cost_value < 100:
                        cost_brl = cost_value * self.usd_to_brl
                    else:
                        cost_brl = cost_value / 100 * self.usd_to_brl
                    ai_cost_total += cost_brl
                except (ValueError, TypeError):
                    pass

                phone = call.get("to_number") or call.get("Numero") or ""
                if phone:
                    unique_numbers.add(phone)

                created_at = call.get("created_at", "")[:10]
                if created_at:
                    if created_at not in daily_data:
                        daily_data[created_at] = {"calls": 0, "connected": 0, "conducted": 0}
                    daily_data[created_at]["calls"] += 1
                    if duracao_seconds > 30:
                        daily_data[created_at]["connected"] += 1
                    if duracao_seconds > 60:
                        daily_data[created_at]["conducted"] += 1

            connected_rate = (connected / total_calls * 100) if total_calls > 0 else 0
            conducted_rate = (conducted / connected * 100) if connected > 0 else 0
            scheduled = sum(1 for c in calls if c.get("Marcada"))

            trends = [
                {"date": date, "calls": data["calls"], "connected": data["connected"], "conducted": data["conducted"]}
                for date, data in sorted(daily_data.items())
            ]

            return {
                "total_calls": total_calls,
                "unique_numbers": len(unique_numbers),
                "avg_calls_per_number": round(total_calls / len(unique_numbers), 2) if unique_numbers else 0,
                "connected": connected,
                "conducted": conducted,
                "scheduled": scheduled,
                "connected_rate": round(connected_rate, 2),
                "conducted_rate": round(conducted_rate, 2),
                "ai_cost_total": round(ai_cost_total, 2),
                "ai_cost_per_call": round(ai_cost_total / total_calls, 2) if total_calls > 0 else 0,
                "trends": trends
            }
        except Exception as e:
            logger.error(f"Erro ao buscar métricas de voz: {e}")
            return {
                "total_calls": 0, "unique_numbers": 0, "connected": 0,
                "conducted": 0, "scheduled": 0, "connected_rate": 0,
                "conducted_rate": 0, "ai_cost_total": 0, "trends": [],
                "error": str(e)
            }

    def get_whatsapp_metrics(self, days: int = 30) -> Dict[str, Any]:
        try:
            response = self.client.table(self.whatsapp_table) \
                .select("*") \
                .execute()

            messages = response.data if response.data else []
            total_messages = len(messages)
            sessions = {}
            inbound = 0
            outbound = 0

            for msg in messages:
                session_id = msg.get("session_id", "")
                message_data = msg.get("message", {})

                if session_id:
                    if session_id not in sessions:
                        sessions[session_id] = {"inbound": 0, "outbound": 0}

                    msg_type = message_data.get("type", "") if isinstance(message_data, dict) else ""

                    if msg_type == "human":
                        inbound += 1
                        sessions[session_id]["inbound"] += 1
                    elif msg_type in ["ai", "assistant", "bot"]:
                        outbound += 1
                        sessions[session_id]["outbound"] += 1

            total_conversations = len(sessions)
            avg_messages = total_messages / total_conversations if total_conversations > 0 else 0

            return {
                "total_messages": total_messages,
                "total_conversations": total_conversations,
                "messages_inbound": inbound,
                "messages_outbound": outbound,
                "avg_messages_per_conversation": round(avg_messages, 2),
                "unique_contacts": total_conversations
            }
        except Exception as e:
            logger.error(f"Erro ao buscar métricas WhatsApp: {e}")
            return {
                "total_messages": 0, "total_conversations": 0,
                "messages_inbound": 0, "messages_outbound": 0,
                "avg_messages_per_conversation": 0, "error": str(e)
            }

    def get_leads(self, days: int = 30, limit: int = 100) -> List[Dict[str, Any]]:
        start_date = datetime.now() - timedelta(days=days)
        start_str = start_date.strftime("%Y-%m-%dT%H:%M:%S")
        try:
            response = self.client.table(self.leads_table) \
                .select("*") \
                .gte("created_at", start_str) \
                .order("created_at", desc=True) \
                .limit(limit) \
                .execute()
            return response.data if response.data else []
        except Exception as e:
            logger.error(f"Erro ao buscar leads: {e}")
            return []

    def get_leads_count(self, days: int = 30) -> int:
        leads = self.get_leads(days, limit=10000)
        return len(leads)

    def get_scheduled_meetings(self, days: int = 30) -> Dict[str, Any]:
        start_date = datetime.now() - timedelta(days=days)
        start_str = start_date.strftime("%Y-%m-%dT%H:%M:%S")
        try:
            response = self.client.table(self.leads_table) \
                .select("*") \
                .gte("created_at", start_str) \
                .execute()

            all_leads = response.data if response.data else []
            valid_meetings = []
            for m in all_leads:
                reuniao = m.get("Reunião Marcada") or m.get("Reuniao Marcada")
                if reuniao and str(reuniao).strip():
                    valid_meetings.append({
                        "id": m.get("id"),
                        "name": m.get("Nome", ""),
                        "phone": m.get("Número") or m.get("Numero", ""),
                        "email": m.get("Email", ""),
                        "scheduled_date": reuniao,
                        "created_at": m.get("created_at"),
                        "status": m.get("Etapa CRM", "Pendente")
                    })

            return {"total": len(valid_meetings), "meetings": valid_meetings}
        except Exception as e:
            logger.error(f"Erro ao buscar agendamentos: {e}")
            return {"total": 0, "meetings": [], "error": str(e)}

    def get_recent_conversations(self, limit: int = 20) -> List[Dict[str, Any]]:
        try:
            response = self.client.table(self.whatsapp_table) \
                .select("*") \
                .order("id", desc=True) \
                .limit(limit * 5) \
                .execute()

            messages = response.data if response.data else []
            conversations = {}
            for msg in messages:
                session_id = msg.get("session_id", "")
                if session_id and session_id not in conversations:
                    message_data = msg.get("message", {})
                    content = message_data.get("content", "") if isinstance(message_data, dict) else str(message_data)
                    conversations[session_id] = {
                        "session_id": session_id,
                        "last_message": content[:100] + "..." if len(content) > 100 else content,
                        "message_type": message_data.get("type", "unknown") if isinstance(message_data, dict) else "unknown"
                    }
                if len(conversations) >= limit:
                    break
            return list(conversations.values())
        except Exception as e:
            logger.error(f"Erro ao buscar conversas: {e}")
            return []


def create_client_for_tenant(client_config) -> SupabaseMultiTenant:
    return SupabaseMultiTenant(
        url=client_config.supabase_url,
        key=client_config.supabase_key,
        leads_table=client_config.leads_table,
        calls_table=client_config.calls_table,
        whatsapp_table=client_config.whatsapp_table
    )
