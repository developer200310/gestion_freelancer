# 🚀 Groq AI Integration Setup Guide

## ✅ What You Need

A **Groq API Key** (completely FREE!)

---

## 📋 Step-by-Step Setup

### **Step 1: Get Your Free Groq API Key**

1. Go to **https://console.groq.com/**
2. Click **"Sign Up"** (create free account)
3. Complete email verification
4. Go to **API Keys** section (left sidebar)
5. Click **"Create API Key"**
6. **Copy the key** (you'll need it!)

```
Your key will look like:
gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**⚠️ Keep this key SECRET - don't share it!**

---

### **Step 2: Update Your n8n Workflow**

You have two options:

#### **Option A: Replace Old Workflow (Recommended)**
1. Delete the old workflow in n8n
2. Import the new Groq workflow file

#### **Option B: Update Existing Workflow**
1. In n8n, open your chatbot workflow
2. Delete the "Generate Response" node
3. Follow steps below to add Groq node

---

### **Step 3: Add Groq Credentials in n8n**

1. In n8n, go to **Settings** → **Credentials**
2. Click **"New"** → Search for **"Groq"**
3. Create **"Groq API"** credential
4. Paste your API key from Step 1
5. Click **Save**

---

### **Step 4: Import New Workflow File**

The new workflow file is: **`n8n-chatbot-groq-workflow.json`**

**In n8n:**
1. Go to **Workflows** → **Import**
2. Upload the file: **`n8n-chatbot-groq-workflow.json`**
3. Click **Open**
4. Save the workflow
5. **Activate it** (toggle ON)

---

### **Step 5: Get Your Webhook URL**

1. In the workflow, click the **"Chatbot Webhook"** node
2. Copy the **Webhook URL**
3. It looks like: `http://your-n8n-domain.com/webhook/chatbot`

---

### **Step 6: Update Backend Configuration**

Add to your `backend/.env`:

```env
N8N_CHATBOT_WEBHOOK=http://your-webhook-url-here
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### **Step 7: Test It!**

1. Activate your n8n workflow (toggle ON)
2. Start your backend: `npm start`
3. Visit your website
4. Click chat button
5. Send a message like: **"I need a JavaScript freelancer"**
6. ✅ Groq AI should respond!

---

## 🎯 What Models Are Available?

Groq offers these free models:

| Model | Speed | Quality | Best For |
|-------|-------|---------|----------|
| **mixtral-8x7b-32768** ⭐ | ⚡⚡⚡ Very Fast | Excellent | General chat |
| **llama2-70b-4096** | ⚡⚡ Fast | Very Good | Complex tasks |
| **gemma-7b-it** | ⚡⚡⚡ Very Fast | Good | Quick responses |

**Current setup uses:** `mixtral-8x7b-32768` (fastest & best!)

---

## 📊 Groq Pricing

- **Free Tier**: ✅ Unlimited requests!
- **Cost**: $0 forever (or upgrade later if needed)
- **No credit card required**

That's right - **completely FREE forever!** 🎉

---

## 🔧 Customize Groq Behavior

To change how Groq responds, edit the workflow:

1. Open your workflow in n8n
2. Click the **"Call Groq API"** node
3. Edit the **System Prompt** in the JSON:

```json
"content": "You are FreelancerBot, a friendly and professional assistant..."
```

**Change this text to customize bot personality!**

Examples:
- "You are a technical expert..." → More technical
- "You are very casual and fun..." → More casual
- "Keep responses under 1 sentence" → Shorter responses

---

## 📈 Monitor Your Usage

1. Go to https://console.groq.com/
2. Click **"Dashboard"**
3. See your API requests and usage

---

## ⚠️ Troubleshooting

### **"API Key Invalid" Error**
- ❌ Check you copied key correctly
- ❌ Key might be expired
- ✅ Create new key in Groq console

### **"No Response" from Bot**
- ❌ Check n8n workflow is activated
- ❌ Check webhook URL is correct
- ✅ Check API key in credentials
- ✅ Check Groq status at https://status.groq.com/

### **Slow Responses**
- ✅ Groq is very fast, but network might be slow
- ✅ Check your internet connection
- ✅ Try smaller `max_tokens` value (currently 200)

---

## 🚀 You're Ready!

Your chatbot now uses **Groq AI** for intelligent, free responses! 🎉

**Summary:**
1. ✅ Get Groq API key (free)
2. ✅ Add to n8n credentials
3. ✅ Import new workflow file
4. ✅ Update `.env` with webhook URL
5. ✅ Restart backend
6. ✅ Test in your website

**That's it! Your chatbot is now AI-powered!** 🤖

---

## 📚 Useful Links

- **Groq API Docs**: https://groq.com/openrouter.com/docs/
- **Groq Console**: https://console.groq.com/
- **Models Available**: https://console.groq.com/docs/models
- **Status Page**: https://status.groq.com/

---

## 💡 Tips

✨ **Groq is FAST** - Much faster than OpenAI!  
💰 **Groq is FREE** - No costs, ever!  
🤖 **Groq is Smart** - Mixtral model is excellent  
🔒 **Groq is Secure** - No data logging  

---

Need help? Check the error logs:
- **n8n**: Logs in workflow editor
- **Backend**: `npm start` output
- **Browser**: F12 → Console

Good luck! 🚀
