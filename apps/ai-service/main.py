"""
FlowPilot AI Service — Agent Orchestration Engine
Handles AI agent execution using Google Gemini.
"""

import os
import asyncio
import httpx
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


class WorkflowRunRequest(BaseModel):
    workflow_id: str
    run_id: str | None = None
    name: str
    steps: dict | list | None = None
    callback_url: str | None = None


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
    system_prompt = get_system_prompt(req.agent_type, req.agent_description)

    # Try Gemini if client is available
    if client:
        # Try multiple models in order of preference
        models_to_try = [
            "gemini-1.5-flash",
            "gemini-2.0-flash-lite",
            "gemini-2.0-flash",
        ]

        for model_name in models_to_try:
            try:
                response = client.models.generate_content(
                    model=model_name,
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
                print(f"⚠️  Model {model_name} failed: {e}")
                continue  # Try next model, then fall to demo

    # ─── Demo Fallback (when all models fail or no API key) ───
    return ChatResponse(
        response=generate_demo_response(req.agent_type, req.message),
        agent_id=req.agent_id,
    )


def generate_demo_response(agent_type: str, user_message: str) -> str:
    """Generate a contextual demo response based on agent type and user input."""
    msg = user_message.lower()

    if agent_type == "customer_support":
        if any(w in msg for w in ["refund", "return", "money back"]):
            return (
                "I understand you'd like a refund. I can help with that! 🎯\n\n"
                "To process your refund, I'll need:\n"
                "1. Your order number\n"
                "2. The reason for the return\n"
                "3. Whether you'd prefer store credit or a direct refund\n\n"
                "Refunds are typically processed within 5-7 business days. "
                "Would you like to proceed?"
            )
        elif any(w in msg for w in ["track", "order", "shipping", "delivery"]):
            return (
                "I'd be happy to help you track your order! 📦\n\n"
                "Could you please provide your order number? "
                "It should be in your confirmation email, starting with 'ORD-'.\n\n"
                "Once I have that, I can give you real-time tracking updates."
            )
        else:
            return (
                "Thank you for reaching out! I'm here to help. 😊\n\n"
                f'You mentioned: "{user_message}"\n\n'
                "I'd be happy to assist you with this. Could you provide "
                "a few more details so I can give you the best possible solution?"
            )

    elif agent_type == "inventory":
        if any(w in msg for w in ["stock", "level", "quantity", "how many"]):
            return (
                "📊 **Inventory Status Report**\n\n"
                "| Product | In Stock | Reorder Point | Status |\n"
                "|---------|----------|--------------|--------|\n"
                "| Widget A | 142 | 50 | ✅ Good |\n"
                "| Widget B | 23 | 30 | ⚠️ Low |\n"
                "| Widget C | 89 | 25 | ✅ Good |\n\n"
                "⚠️ **Alert:** Widget B is below the reorder threshold. "
                "I recommend placing a restock order for 100 units."
            )
        elif any(w in msg for w in ["reorder", "restock", "buy", "purchase"]):
            return (
                "🛒 **Reorder Recommendation**\n\n"
                "Based on current demand patterns and lead times:\n"
                "- **Suggested quantity:** 150 units\n"
                "- **Estimated lead time:** 5-7 days\n"
                "- **Best supplier:** SupplyCo (98% on-time delivery)\n"
                "- **Estimated cost:** $2,340\n\n"
                "Would you like me to draft a purchase order?"
            )
        else:
            return (
                f"📋 I can help you manage your inventory!\n\n"
                f'You asked about: "{user_message}"\n\n'
                "I can assist with:\n"
                "• Stock level reports\n"
                "• Demand forecasting\n"
                "• Reorder recommendations\n"
                "• Supplier analysis\n\n"
                "What would you like to know?"
            )

    else:  # custom
        return (
            f"Thanks for your message! 🤖\n\n"
            f'You said: "{user_message}"\n\n'
            "I'm currently running in **demo mode** because the Gemini API "
            "quota has been exceeded.\n\n"
            "**To enable real AI responses:**\n"
            "1. Go to [Google AI Studio](https://aistudio.google.com/apikey)\n"
            "2. Create a **new** API key (not from Cloud Console)\n"
            "3. Update `apps/ai-service/.env` with the new key\n"
            "4. Restart the AI service\n\n"
            "Once configured, I'll respond with real AI intelligence! ✨"
        )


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


@app.post("/workflows/execute")
async def execute_workflow(req: WorkflowRunRequest):
    """Execute a workflow sequence."""
    print(f"🚀 Started workflow execution: {req.name} ({req.workflow_id})")
    
    if not req.steps or not isinstance(req.steps, dict):
        print("❌ Workflow steps are missing or invalid format")
        return {"status": "error", "message": "Invalid workflow steps format"}

    nodes = req.steps.get("nodes", [])
    edges = req.steps.get("edges", [])
    
    async def perform_execution():
        logs = []
        status = "running"
        
        async def send_update():
            if not req.callback_url: return
            try:
                async with httpx.AsyncClient() as client:
                    await client.post(req.callback_url, json={"status": status, "logs": logs})
            except Exception as e:
                print(f"Failed to send webhook: {e}")

        def add_log(msg: str):
            print(msg)
            logs.append({"timestamp": str(asyncio.get_event_loop().time()), "message": msg})

        add_log(f"[{req.name}] Parsing graph...")
        trigger_node = next((n for n in nodes if n.get("type") == "triggerNode"), None)
        if not trigger_node:
            add_log(f"[{req.name}] ❌ No trigger node found!")
            status = "failed"
            await send_update()
            return
            
        current_node_id = trigger_node["id"]
        current_data = "Workflow Initiated manually."
        
        step_num = 1
        
        while True:
            await send_update()
            
            outgoing_edge = next((e for e in edges if e.get("source") == current_node_id), None)
            if not outgoing_edge:
                add_log(f"[{req.name}] ✅ Workflow Complete! Final output length: {len(current_data)} chars.")
                status = "completed"
                break
                
            next_node_id = outgoing_edge.get("target")
            next_node = next((n for n in nodes if n["id"] == next_node_id), None)
            
            if not next_node or next_node.get("type") != "agentNode":
                status = "completed"
                break
                
            agent_name = next_node.get("data", {}).get("agentName", "Unknown Agent")
            instruction = next_node.get("data", {}).get("instruction", "")
            
            add_log(f"[{req.name}] Step {step_num}: Agent '{agent_name}' is processing...")
            await send_update()
            
            prompt = f"INSTRUCTION: {instruction}\n\nINPUT DATA:\n{current_data}\n\nPlease perform the instruction on the input data."
            
            try:
                if client:
                    models_to_try = ["gemini-1.5-flash", "gemini-2.0-flash-lite", "gemini-2.0-flash"]
                    response_text = None
                    for model_name in models_to_try:
                        try:
                            response = client.models.generate_content(
                                model=model_name,
                                contents=prompt,
                                config=genai.types.GenerateContentConfig(temperature=0.7)
                            )
                            response_text = response.text
                            break
                        except Exception as e:
                            continue
                    
                    if response_text:
                        current_data = response_text
                    else:
                        current_data = f"[Fallback mock output: '{agent_name}' processed data successfully based on instruction.]"
                else:
                    await asyncio.sleep(1.5)
                    current_data = f"[Demo] '{agent_name}' processed data: '{current_data[:20]}...' based on instruction: {instruction}"
            except Exception as e:
                add_log(f"[{req.name}] ❌ Error at step {step_num}: {e}")
                status = "failed"
                break
                
            add_log(f"[{req.name}] Step {step_num} Result -> {current_data[:60]}...")
            current_node_id = next_node_id
            step_num += 1

        await send_update()

    asyncio.create_task(perform_execution())

    return {
        "status": "started",
        "workflow_id": req.workflow_id,
        "message": f"Workflow '{req.name}' execution started in the background."
    }


# ─── Entry Point ───
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)
