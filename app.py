import os

from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi import Request

from fastapi.responses import HTMLResponse

from fastapi.staticfiles import StaticFiles

from fastapi.templating import Jinja2Templates

from langchain_google_genai import ChatGoogleGenerativeAI

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables.history import RunnableWithMessageHistory

from models import ChatRequest

from memory import (
    get_session_history,
    summary_store
)


# Load environment variables
load_dotenv()


app = FastAPI(title="Gemini Memory Chatbot")


# Static Files
app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static"
)


# Templates
templates = Jinja2Templates(
    directory="templates"
)


# Gemini API Key
api_key = os.getenv("GOOGLE_API_KEY")


# Gemini Model
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.7,
    google_api_key=api_key
)


# Main Prompt
prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
            You are a helpful AI Assistant.

            Previous Summary:
            {summary}
            """
        ),

        ("placeholder", "{history}"),

        ("human", "{input}")
    ]
)


# Create Chain
chain = prompt | llm


# Chatbot with Message History
chatbot = RunnableWithMessageHistory(
    chain,
    get_session_history,
    input_messages_key="input",
    history_messages_key="history"
)


# Home Page
@app.get("/", response_class=HTMLResponse)
async def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


# Chat Endpoint
@app.post("/chat")
async def chat(request: ChatRequest):

    session_id = request.session_id

    response = chatbot.invoke(
        {
            "input": request.message,

            "summary": summary_store.get(
                session_id,
                ""
            )
        },

        config={
            "configurable": {
                "session_id": session_id
            }
        }
    )


    # Get conversation history
    history = get_session_history(
        session_id
    )


    # Summary Memory
    if len(history.messages) > 10:

        history_text = "\n".join(
            [
                msg.content
                for msg in history.messages
            ]
        )


        summary_prompt = f"""
        Summarize this conversation:

        {history_text}
        """


        summary = llm.invoke(
            summary_prompt
        )


        summary_store[
            session_id
        ] = summary.content


        # Clear old messages
        history.clear()


    return {
        "response": response.content
    }