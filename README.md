# Career Chatbot

A personality-driven career advisor chatbot built with Node.js and powered by the Groq API (free LLM). The bot is deeply intelligent about career topics but hilariously clueless about everything else.

---

## Features

- Personality-driven responses with dramatic pauses (|||)
- One emoji per reply reflecting emotional tone
- Expert career advice on resumes, interviews, salary, networking
- Goldfish-level confusion on non-career topics
- Rare alien language glitches
- Rare Elvish (Quenya/Sindarin) moments
- Casual mentions of an ongoing elf-alien conflict
- Base memory: remembers last 10 messages per session
- Bonus long-term memory: persists across server restarts via memory.json

---

## Prerequisites

- Node.js installed
- A free Groq API key from https://console.groq.com

---

## Installation

1. Clone the repository:
   git clone https://github.com/yourusername/career-chatbot.git
   cd career-chatbot

2. Install dependencies:
   npm install

3. Create your .env file:
   cp .env.example .env

4. Add your Groq API key to .env:
   GROQ_API_KEY=your_actual_api_key_here

5. Start the server:
   node server.js

You should see:
Career chatbot server running on http://localhost:3000

---

## Testing with Thunder Client / Postman

**Endpoint:** POST http://localhost:3000/chat

**Request Body (JSON):**
{
"message": "how do I write a good resume?",
"sessionId": "deepti"
}

**Fields:**

- message (required): what you want to say to the bot
- sessionId (optional): identifies the user/conversation. Defaults to "default" if not provided. Use different sessionIds for different users.

**Example Responses:**

Career topic:
{
"reply": "💼 A well-crafted resume is essential ||| tailor it to each job...",
"sessionId": "deepti"
}

Non-career topic:
{
"reply": "🤔 Um ||| I think it's ||| uh ||| _counts on fingers_ ||| is it 17?",
"sessionId": "deepti"
}

## System Prompt Design

The system prompt is structured as numbered rules with examples for each behavior. This approach works better than vague descriptions because LLMs follow explicit, concrete instructions more reliably.

Key design decisions:

- Used "goldfish-level confusion" as the description for non-career dumbness — this gives the model a specific mental image rather than just saying "act dumb"
- Alien and Elvish moments are marked as "very rarely" with estimated frequency (every 15-20 messages) to prevent them from being overused
- The conflict mentions are explicitly described as "background noise like the weather" so the model treats them casually, not dramatically
- Each rule includes a concrete example so the model understands the exact format expected

---

## Memory Implementation

### Base Memory (Short-term)

Each sessionId maps to an array of the last 10 messages stored in RAM. These are sent directly to Groq as conversation history on every request. The model literally sees the recent conversation and responds with context. This resets when the server restarts.

### Long-term Memory (Bonus)

Key snippets from each conversation are saved to memory.json on disk after every message. When the server restarts, this file is loaded back into memory. The relevant user summary is injected into the system prompt so the bot knows the user's history even across sessions.

**Why JSON file instead of a database?**
For a single-server chatbot this is lightweight and requires zero setup. A database would be overkill at this scale but would be the right choice for a production multi-server deployment.

**Tradeoff:** Currently stores raw message snippets rather than proper summaries. A future improvement would be to use the LLM itself to generate a concise summary after each conversation.

---

## Project Structure

career-chatbot/
├── server.js — main server, all logic
├── .env — your API key (never committed)
├── .env.example — template for environment variables
├── memory.json — auto-generated, stores long-term memory
├── package.json — project dependencies
└── README.md — this file

---

## Environment Variables

See .env.example:
GROQ_API_KEY=your_groq_api_key_here
