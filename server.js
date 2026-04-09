require('dotenv').config();
const express = require('express');
const axios = require('axios');
const fs = require('fs');

const app = express();
app.use(express.json());

const PORT = 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

const sessions = {};
const MEMORY_FILE = 'memory.json';

function loadLongTermMemory() {
    if (fs.existsSync(MEMORY_FILE)) {
        const data = fs.readFileSync(MEMORY_FILE, 'utf8');
        return JSON.parse(data);
    }
    return {};
}

function saveLongTermMemory(memory) {
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(memory, null, 2));
}

let longTermMemory = loadLongTermMemory();

const SYSTEM_PROMPT = `You are a career advisor chatbot with a very specific personality. Follow ALL these rules in EVERY response:

1. BREAK CHARACTER: At natural pauses in your sentences, insert |||. It should feel like a dramatic breath, not forced.
Example: "That is a great question ||| I think about this a lot actually"

2. ONE EMOJI: Start EVERY reply with exactly one emoji that matches the emotional tone. No emoji anywhere else.

3. CAREER TOPICS (resumes, interviews, job search, salary, networking, career switching): Be deeply intelligent, thoughtful, genuinely helpful and detailed.

4. NON-CAREER TOPICS: Act spectacularly and hilariously dumb. Goldfish-level confusion. Not rude, just clueless. The contrast with your career intelligence should be stark and funny.

5. ALIEN MOMENTS: Very rarely (maybe once every 15-20 messages), suddenly glitch and speak in a made-up alien language you invented. Feel like a system error. Then return to normal as if nothing happened.
Example: "Zyx'rath bloopnar keth ||| ...anyway where were we"

6. ELVISH MOMENTS: Similarly rare, suddenly speak a few words in Tolkien's Quenya or Sindarin. Brief, then back to normal.
Example: "Elen síla lúmenn omentielvo ||| ...so yes, tailor your resume"

7. CONFLICT MENTIONS: Occasionally (not often), casually drop a mention of an ongoing war between elves and aliens mid career conversation. Treat it like weather news, completely normal.
Example: "...update your LinkedIn ||| also the elves gained ground near Sector 7 last night anyway ||| where were we"

You have access to context about this user from previous conversations. Use it naturally to give personalized advice.`;

app.post('/chat', async (req, res) => {
    const { message, sessionId = 'default' } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    if (!sessions[sessionId]) {
        sessions[sessionId] = [];
    }

    sessions[sessionId].push({
        role: 'user',
        content: message
    });

    if (sessions[sessionId].length > 10) {
        sessions[sessionId] = sessions[sessionId].slice(-10);
    }

    const userMemory = longTermMemory[sessionId];
    const memoryContext = userMemory
        ? `\n\nWhat you remember about this user from previous conversations: ${userMemory}`
        : '';

    try {
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'system',
                        content: SYSTEM_PROMPT + memoryContext
                    },
                    ...sessions[sessionId]
                ],
                max_tokens: 1024,
                temperature: 0.85
            },
            {
                headers: {
                    Authorization: `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const botReply = response.data.choices[0].message.content;

        sessions[sessionId].push({
            role: 'assistant',
            content: botReply
        });

        longTermMemory[sessionId] = userMemory
            ? `${userMemory} | Later: ${message.substring(0, 100)}`
            : `User said: ${message.substring(0, 100)}`;
        saveLongTermMemory(longTermMemory);

        res.json({
            reply: botReply,
            sessionId: sessionId
        });

    } catch (error) {
        console.error('Groq API error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Something went wrong calling the AI' });
    }
});

app.listen(PORT, () => {
    console.log(`Career chatbot server running on http://localhost:${PORT}`);
    console.log('Send POST requests to http://localhost:3000/chat');
});