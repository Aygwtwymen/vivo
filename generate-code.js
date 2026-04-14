// netlify/functions/generate-code.js
// دالة Netlify Serverless لتوليد الكود باستخدام Google Gemini API

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

exports.handler = async (event, context) => {
  // التحقق من الطريقة
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      },
      body: 'OK'
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { prompt, projectType = 'landing-page' } = JSON.parse(event.body);

    if (!prompt || prompt.trim().length === 0) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          success: false,
          error: 'الرجاء إدخال وصف المشروع'
        })
      };
    }

    // الحصول على مفتاح API من متغيرات البيئة
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          success: false,
          error: 'مفتاح API غير مضبوط'
        })
      };
    }

    // إنشاء الـ prompt
    const systemPrompt = `أنت مطور ويب محترف متخصص في توليد كود عالي الجودة.

مهامك:
1. فهم متطلبات المستخدم
2. توليد كود HTML/CSS/JavaScript نظيف وحديث
3. اتباع أفضل الممارسات البرمجية
4. استخدام أسماء متغيرات واضحة بالإنجليزية
5. إضافة تعليقات بالعربية توضح الكود

متطلبات الكود:
- استجابة (Responsive Design)
- متوافق مع المتصفحات الحديثة
- أداء عالي
- كود نظيف وسهل الصيانة
- استخدام CSS الحديث (Flexbox, Grid)
- بدون مكتبات خارجية إلا عند الضرورة

عند الطلب أرجع الكود بصيغة JSON:
{
  "success": true,
  "projectType": "${projectType}",
  "html": "<!-- الكود HTML هنا -->",
  "css": "/* الكود CSS هنا */",
  "javascript": "// الكود JavaScript هنا",
  "description": "شرح المشروع",
  "features": ["ميزة 1", "ميزة 2"]
}`;

    const userMessage = `${systemPrompt}

متطلب المستخدم:
${prompt}

الآن، أنشئ مشروع ويب متكامل يفي بهذه المتطلبات. أرجع الكود بصيغة JSON فقط.`;

    // استدعاء Google Gemini API
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: userMessage
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API Error:', errorData);
      
      return {
        statusCode: response.status,
        headers: {
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          success: false,
          error: 'خطأ من API: ' + (errorData.error?.message || 'خطأ غير معروف'),
          details: errorData
        })
      };
    }

    const data = await response.json();

    // استخراج النص من الرد
    let resultText = '';
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      resultText = data.candidates[0].content.parts[0].text;
    }

    // محاولة استخراج JSON
    const jsonMatch = resultText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      try {
        const codeData = JSON.parse(jsonMatch[0]);
        return {
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            success: true,
            data: codeData,
            rawResponse: resultText
          })
        };
      } catch (e) {
        return {
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            success: true,
            data: {
              html: resultText,
              css: '',
              javascript: '',
              description: 'تم توليد الكود بنجاح'
            }
          })
        };
      }
    }

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: true,
        data: {
          html: resultText,
          css: '',
          javascript: '',
          description: 'تم توليد الكود بنجاح'
        }
      })
    };

  } catch (error) {
    console.error('Error:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: false,
        error: 'خطأ في الخادم: ' + error.message
      })
    };
  }
};
