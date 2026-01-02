# 🤖 Chatbot Deployment Troubleshooting Guide

## ❌ Issue: Chatbot shows "Sorry, I encountered an error. Please try again."

Your chatbot works locally but fails in deployment. Here are the common causes and solutions:

---

## 🔍 Root Causes Found

### 1. **Typo in Environment Variable**
**Issue:** Your `.env` file had `GOQ_API_KEY` instead of `GROQ_API_KEY`
- ✅ **Fixed** in `.env` file

**Check:**
```env
GROQ_API_KEY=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
```

---

### 2. **N8N Webhook Unreachable**
**Issue:** The n8n webhook at `https://n8n.zackdev.io/webhook/chatbot` might be:
- Not accessible from Vercel (network/firewall issues)
- Temporarily down or unresponsive
- Not configured correctly in your n8n instance

**Solutions:**

#### ✅ Verify n8n webhook is running:
```bash
# From your local machine, test the webhook:
curl -X POST https://n8n.zackdev.io/webhook/chatbot \
  -H "Content-Type: application/json" \
  -d '{"userId":"test","userName":"test","message":"hello"}'
```

#### ✅ Update Vercel environment variables:
In your Vercel project settings, ensure these are set:
```
N8N_CHATBOT_WEBHOOK=https://n8n.zackdev.io/webhook/chatbot
GROQ_API_KEY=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
DATABASE_URL=postgresql://...
```

#### ✅ Check n8n logs:
If you have SSH access to your n8n instance:
```bash
# View n8n container logs
docker logs <n8n-container-id>
```

---

### 3. **Missing Error Details in Deployment**
**Issue:** Frontend displays generic error without debugging info

**Fixed:** Improved error messages in `/backend/src/routes/chatbot.routes.js`
- Now includes HTTP status codes from n8n
- Better error context for development mode
- Console logs for debugging

**Check backend logs in Vercel:**
- Go to Vercel dashboard
- Select your project
- View "Logs" → "Runtime Logs"
- Look for "Sending to n8n webhook" messages

---

## 🛠️ Debugging Steps

### 1. **Check Backend Logs**
```bash
# In Vercel dashboard: Project → Deployments → Logs
# Look for these messages:
# - "Sending to n8n webhook: https://..."
# - "n8n response: ..." 
# - Any error details
```

### 2. **Test API Endpoint Directly**
```bash
curl -X POST https://your-vercel-app.com/api/chatbot/send \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"test_user",
    "userName":"Test",
    "userMessage":"hello"
  }'
```

### 3. **Verify Database Connection**
```bash
# Check if messages are being saved:
# In your Supabase dashboard, check the chat_messages table
```

### 4. **Test N8N Webhook**
```bash
# Direct test from n8n server (if you have access)
curl -X POST https://n8n.zackdev.io/webhook/chatbot \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"test",
    "userName":"Test User",
    "message":"hello"
  }'
```

---

## ✅ Quick Checklist

- [ ] `.env` file has correct `GROQ_API_KEY` (not `GOQ_API_KEY`)
- [ ] Vercel environment variables match `.env`
- [ ] N8N instance is running and accessible: https://n8n.zackdev.io/webhook/chatbot
- [ ] Database connection works (`DATABASE_URL` is correct)
- [ ] N8N workflow "chatbot-groq-workflow" is active and published
- [ ] GROQ API credentials are set in n8n
- [ ] Check Vercel logs for detailed error messages

---

## 🔄 Deployment Checklist

**After fixing these issues, redeploy:**

```bash
# If using Vercel CLI:
vercel --prod

# Or push to your Git repo (GitHub, GitLab, etc.)
git add .
git commit -m "Fix chatbot deployment: GROQ_API_KEY typo and error handling"
git push
```

---

## 📞 Still Not Working?

1. **Check Vercel Logs:**
   ```
   Vercel Dashboard → Deployments → [Latest] → Logs
   ```

2. **Check N8N Status:**
   ```
   Visit https://n8n.zackdev.io to ensure it's running
   ```

3. **Verify webhook is configured:**
   - N8N → Workflows → chatbot-groq-workflow
   - Check the Webhook trigger node is active
   - Verify the webhook path matches `N8N_CHATBOT_WEBHOOK`

4. **Check browser console:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Look for any fetch errors or network issues

---

## 📊 Key Files Modified

- `/backend/.env` - Fixed GROQ_API_KEY typo
- `/backend/src/routes/chatbot.routes.js` - Enhanced error handling

---

**Last Updated:** January 2, 2026
