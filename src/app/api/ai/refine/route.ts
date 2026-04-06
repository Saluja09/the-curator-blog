import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const actionPrompts: Record<string, string> = {
  refine_tone: 'Refine the tone of the following blog content to be more polished and editorial. Keep the same structure and meaning but elevate the language. Return only the refined HTML content.',
  simplify: 'Simplify the following blog content to be clearer and more concise. Remove unnecessary complexity. Return only the simplified HTML content.',
  expand: 'Expand the following blog content with more depth, examples, and insights. Maintain the editorial voice. Return only the expanded HTML content.',
  formalize: 'Make the following blog content more formal and authoritative in tone, suitable for a high-end editorial publication. Return only the formalized HTML content.',
  fact_check: 'Review the following blog content and add [VERIFY] markers next to any claims that should be fact-checked. Return the HTML content with markers added.',
}

export async function POST(req: NextRequest) {
  try {
    const { content, action } = await req.json()

    if (!content || !action || !actionPrompts[action]) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
    const prompt = `${actionPrompts[action]}\n\nContent:\n${content}`
    const result = await model.generateContent(prompt)
    const text = result.response.text()

    // Strip markdown code fences if present
    const cleaned = text.replace(/^```html\n?/, '').replace(/\n?```$/, '').trim()

    return NextResponse.json({ content: cleaned })
  } catch (error) {
    console.error('AI refine error:', error)
    return NextResponse.json({ error: 'AI processing failed' }, { status: 500 })
  }
}
