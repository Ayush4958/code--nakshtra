"""
FlowPilot AI Service — Agent Orchestration Engine
Handles AI agent execution using Google Gemini.
"""

import os
import asyncio
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai

load_dotenv()

# ─── Configuration ───
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
FASTIFY_API_URL = os.getenv("FASTIFY_API_URL", "http://localhost:3001")
PORT = int(os.getenv("PORT", "8000"))

# ─── Gemini Client ───
client = None
if GEMINI_API_KEY and GEMINI_API_KEY != "your-gemini-api-key-here":
    client = genai.Client(api_key=GEMINI_API_KEY)

# ─── In-memory store for running agents ───
running_agents: dict[str, asyncio.Task] = {}


# ─── Models ───
class AgentRunRequest(BaseModel):
    agent_id: str
    name: str
    type: str
    description: str | None = None
    config: dict = {}


class AgentStopRequest(BaseModel):
    agent_id: str


class ChatRequest(BaseModel):
    agent_id: str
    message: str
    agent_type: str = "custom"
    agent_description: str | None = None


class ChatResponse(BaseModel):
    response: str
    agent_id: str


# ─── System Prompts by Agent Type ───
SYSTEM_PROMPTS = {
    "customer_support": (
        "You are a professional customer support agent for a business. "
        "You help resolve customer issues politely and efficiently. "
        "Always be empathetic, ask clarifying questions when needed, "
        "and provide actionable solutions. If you cannot resolve an issue, "
        "escalate it clearly."
    ),
    "inventory": (
        "You are an inventory management assistant. "
        "You help track stock levels, predict demand patterns, "
        "suggest reorder points, and optimize supply chain operations. "
        "Always provide data-driven recommendations and flag potential "
        "stockout risks."
    ),
    "custom": (
        "You are a helpful AI assistant. Follow the user's instructions "
        "carefully and provide accurate, well-structured responses."
    ),
}


def get_system_prompt(agent_type: str, description: str | None = None) -> str:
    """Build the system prompt based on agent type and custom description."""
    base = SYSTEM_PROMPTS.get(agent_type, SYSTEM_PROMPTS["custom"])
    if description:
        base += f"\n\nAdditional context: {description}"
    return base


# ─── Lifespan ───
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 FlowPilot AI Service starting...")
    if client:
        print("✅ Gemini client initialized")
    else:
        print("⚠️  No GEMINI_API_KEY set — AI features will be unavailable")
    yield
    # Cleanup: cancel all running agent tasks
    for task in running_agents.values():
        task.cancel()
    print("🛑 AI Service shutting down")


# ─── App ───
app = FastAPI(
    title="FlowPilot AI Service",
    description="Agent orchestration engine powered by Google Gemini",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Routes ───

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "FlowPilot AI Service",
        "gemini_connected": client is not None,
        "running_agents": len(running_agents),
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Send a single message to an agent and get a response."""
    if not client:
        raise HTTPException(
            status_code=503,
            detail="AI service unavailable — GEMINI_API_KEY not configured",
        )

    system_prompt = get_system_prompt(req.agent_type, req.agent_description)

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=req.message,
            config=genai.types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.7,
                max_output_tokens=1024,
            ),
        )

        return ChatResponse(
            response=response.text or "I couldn't generate a response.",
            agent_id=req.agent_id,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")


@app.post("/agents/start")
async def start_agent(req: AgentRunRequest):
    """Mark an agent as started (placeholder for background agent loops)."""
    if req.agent_id in running_agents:
        return {"status": "already_running", "agent_id": req.agent_id}

    # For now, just register it — real background loops come later
    return {
        "status": "started",
        "agent_id": req.agent_id,
        "message": f"Agent '{req.name}' ({req.type}) is now active. Use /chat to interact.",
    }


@app.post("/agents/stop")
async def stop_agent(req: AgentStopRequest):
    """Stop a running agent."""
    if req.agent_id in running_agents:
        running_agents[req.agent_id].cancel()
        del running_agents[req.agent_id]
        return {"status": "stopped", "agent_id": req.agent_id}

    return {"status": "not_running", "agent_id": req.agent_id}


@app.get("/agents/status")
async def agents_status():
    """Get status of all running agents."""
    return {
        "running_agents": list(running_agents.keys()),
        "count": len(running_agents),
    }


# ─── Entry Point ───
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)
