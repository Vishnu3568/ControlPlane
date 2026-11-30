import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_ai_conversation_and_chat_flow():
    # 1. Start a chat with the AI Mentor
    chat_res = client.post("/api/v1/ai/chat", json={
        "message": "Review my current study priorities and point out weaknesses.",
        "context_type": "General Mentor"
    })
    assert chat_res.status_code == 200
    data = chat_res.json()
    assert "conversation_id" in data
    assert data["user_message"]["content"] == "Review my current study priorities and point out weaknesses."
    assert "Mentor" in data["assistant_message"]["content"] or "Assessment" in data["assistant_message"]["content"]

    conv_id = data["conversation_id"]

    # 2. Retrieve conversation history
    get_res = client.get(f"/api/v1/ai/conversations/{conv_id}")
    assert get_res.status_code == 200
    messages = get_res.json()["messages"]
    assert len(messages) >= 2

