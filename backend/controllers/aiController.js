const axios = require('axios');
const Complaint = require('../models/Complaint');

/**
 * Builds a structured prompt for OpenRouter AI to analyze a complaint.
 */
const buildPrompt = (title, description, category) => {
  return `You are an AI assistant for a government complaint management system.
Analyze the following citizen complaint and respond with ONLY a valid JSON object (no markdown, no explanation).

Complaint Title: ${title}
Category: ${category}
Description: ${description}

Respond in this exact JSON format:
{
  "priority": "<Low | Medium | High | Critical>",
  "department": "<Name of the responsible government department>",
  "summary": "<A 2-sentence concise summary of the complaint>",
  "autoResponse": "<A professional, empathetic response message to send to the complainant (2-3 sentences)>"
}

Priority guidelines:
- Critical: Life-threatening, electricity/gas hazard, flood, violence
- High: Water supply failure, major road damage, sewage overflow
- Medium: Street light issue, irregular garbage collection, minor road damage
- Low: General feedback, minor inconvenience, suggestion

Be specific with the department name (e.g., "Municipal Water Supply Department", "State Electricity Board", "Public Works Department").`;
};

/**
 * @desc    Analyze a complaint using OpenRouter AI
 * @route   POST /api/ai/analyze
 * @access  Private
 * Body: { complaintId } OR { title, description, category }
 */
const analyzeComplaint = async (req, res, next) => {
  try {
    let title, description, category, complaintId;

    // Support both: passing complaintId (auto-save) or raw text
    if (req.body.complaintId) {
      complaintId = req.body.complaintId;
      const complaint = await Complaint.findById(complaintId);
      if (!complaint) {
        return res.status(404).json({ success: false, message: 'Complaint not found.' });
      }
      title = complaint.title;
      description = complaint.description;
      category = complaint.category;
    } else {
      title = req.body.title;
      description = req.body.description;
      category = req.body.category || 'Other';

      if (!title || !description) {
        return res.status(400).json({
          success: false,
          message: 'Please provide title and description for AI analysis.'
        });
      }
    }

    const prompt = buildPrompt(title, description, category);

    // Call OpenRouter API
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'mistralai/mistral-7b-instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 500
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'Complaint Management System'
        }
      }
    );

    // Extract and parse AI response
    const rawContent = response.data.choices[0].message.content.trim();

    // Strip potential markdown code fences
    const jsonStr = rawContent.replace(/^```json?\s*/i, '').replace(/```\s*$/i, '').trim();
    let aiResult;

    try {
      aiResult = JSON.parse(jsonStr);
    } catch (parseErr) {
      return res.status(500).json({
        success: false,
        message: 'AI returned invalid JSON. Raw response: ' + rawContent
      });
    }

    // If a complaint ID was provided, save results back to the document
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, {
        aiAnalysis: {
          priority: aiResult.priority,
          department: aiResult.department,
          summary: aiResult.summary,
          autoResponse: aiResult.autoResponse,
          analyzedAt: new Date()
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'AI analysis complete.',
      data: {
        priority: aiResult.priority,
        department: aiResult.department,
        summary: aiResult.summary,
        autoResponse: aiResult.autoResponse,
        analyzedAt: new Date()
      }
    });
  } catch (err) {
    // Handle OpenRouter API errors gracefully
    if (err.response) {
      return res.status(err.response.status).json({
        success: false,
        message: `OpenRouter API error: ${err.response.data?.error?.message || 'Unknown error'}`
      });
    }
    next(err);
  }
};

module.exports = { analyzeComplaint };
