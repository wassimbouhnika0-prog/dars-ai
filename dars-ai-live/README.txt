DARS AI - LIVE CHAT STARTER

This version includes an in-page chat UI and a Netlify serverless function.
It does not expose provider API keys in browser code.

DEPLOY
1. Upload this project to a GitHub repository.
2. Import the repository in Netlify and deploy.
3. In Netlify: Site configuration > Environment variables, add:
   GEMINI_API_KEY = your Gemini API key
4. Redeploy the site.
5. Gemini chat will work in the DARS AI page.

OPTIONAL CHATGPT API
Add:
   OPENAI_API_KEY = your OpenAI API key
Then redeploy. ChatGPT selection will work too.

IMPORTANT
- A ChatGPT website subscription is not an API key; API billing is separate.
- Gemini API may offer a free tier with limits and eligibility conditions.
- Never paste API keys into index.html or share them publicly.
- Default Gemini model is gemini-2.5-flash; you can override with GEMINI_MODEL.
- Default OpenAI model is gpt-4.1-mini; you can override with OPENAI_MODEL.
- API calls are billed/limited by the provider account whose key is configured.
