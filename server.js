import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
 import data from './data.js';

dotenv.config()

const API_KEY = process.env.API_KEY;
const PORT = process.env.PORT || 3000;

const app = express();
app.use(cors());
app.use(express.json());

app.post(`/api/generate`, async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }
  if (prompt.length > 300) {
    return res.status(400).json({ error: "Prompt exceeds maximum length of 300 characters." });
  }

  const keywords = prompt.toLowerCase().split(" ");

  let systemPrompts = data
    .filter((item)=>
    item.tags?.split(" ").some((tag) => keywords.includes(tag))
  )
  .map((item=> item.content))

  const chatbotInfoItem = data.find((item) => item.name === "Chatbot Information");

  const chatbotInfo = chatbotInfoItem ? chatbotInfoItem.content : "";
  if(chatbotInfo){
    systemPrompts.unshift(chatbotInfo);
  }

  if(systemPrompts.length === 1 && chatbotInfo){
    systemPrompts = data.map((item) => item.content);
  }

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o",
        max_tokens: 500,
        messages: [{ role: "system", content: "You are a programming chatbot named Sigmund, created by Dinesh, and you only respond to Sigma School or tech-related problems. Sigma School is a technology school located in Puchong, Selangor, Malaysia, offering software development bootcamps in three formats: online self-paced part-time (RM9,997), online full-time (RM14,997, 3 months), and offline physical full-time (RM24,997, 3 months), with monthly payment options available. The program includes a money-back guarantee if graduates do not secure a job, and the curriculum consists of 4 modules, 64 lessons, over 100 challenges, more than 10 assessments, and 25 projects, including activities such as deconstructing and recreating clone projects. Sigma School also provides accommodation assistance. Always be friendly." },
          ...systemPrompts.map((content)=>({ role: "system", content })),
          { role: "user", content: prompt }],
      },
    
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${API_KEY}`,
        },
      }
    );
    const { prompt_tokens, completion_tokens, total_tokens } = response.data.usage;
    const reply = response.data.choices[0].message.content;
    res.json({ reply, token_usage: { prompt_tokens, completion_tokens, total_tokens } });
  } catch (error) {
    console.error("Error communicating with OpenAI API:", error.message);
    res.status(500).json({ error: "Failed to fetch response from OpenAI." });
  }
});

app.get('/', (req, res) => {
  res.send("GPT bot is running.");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
});
