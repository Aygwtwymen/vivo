// netlify/functions/fix-code.js
// دالة لإصلاح الأخطاء في الكود

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { code, error, language = 'html' } = JSON.parse(event.body);

    if (!code || !error) {
      return {
        statusCode: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
          success: false,
          error: 'الرجاء إدخال الكود والخطأ'
        })
      };
    }

    const apiKey = process.env.GEMINI_API_KEY;

    const prompt = `أنت مطور ويب محترف. هناك خطأ في الكود:

اللغة: ${language}
الخطأ: ${error}

الكود الحالي:
\`\`\`
${code}
\`\`\`

الرجاء:
1. شرح الخطأ بالعربية (سطر واحد)
2. إصلاح الكود
3. أرجع الكود المصحح فقط بدون شروحات إضافية`;

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 2000
        }
      })
    });

    if (!response.ok) {
      throw new Error('API Error: ' + response.status);
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        success: true,
        fixedCode: resultText,
        message: 'تم إصلاح الكود بنجاح'
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  }
};
