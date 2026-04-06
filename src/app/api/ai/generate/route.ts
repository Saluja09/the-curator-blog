import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const toneDescriptions = {
  minimalist: 'clean, spare, and precise — every word earns its place',
  brutalist: 'raw, direct, and unapologetic — no decoration, just truth',
  academic: 'rigorous, well-cited in spirit, and intellectually thorough',
  narrative: 'story-driven, humanistic, and emotionally resonant',
}

const lengthWords = {
  short: 500,
  medium: 1200,
  long: 2500,
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, tone, length, factCheck } = await req.json()

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const systemPrompt = `You are an editorial writer for "The Curator," a high-end digital publication focused on design, technology, architecture, and culture.

Write a blog post with the following specifications:
- Tone: ${toneDescriptions[tone as keyof typeof toneDescriptions] ?? 'editorial'}
- Length: approximately ${lengthWords[length as keyof typeof lengthWords] ?? 1200} words
- Topic/Prompt: ${prompt}
${factCheck ? '- Flag any claims that should be verified with [VERIFY] markers' : ''}

Format the output as clean HTML with proper heading tags (h2, h3), paragraph tags, and occasional blockquotes where appropriate.
Start with an h1 title, then the body content. Do not include html, head, or body tags — just the content markup.`

    const result = await model.generateContent(systemPrompt)
    const text = result.response.text()
    const cleaned = text.replace(/^```html\n?/, '').replace(/\n?```$/, '').trim()

    // Extract title from first h1
    const titleMatch = cleaned.match(/<h1[^>]*>(.*?)<\/h1>/i)
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '') : ''
    const contentWithoutH1 = cleaned.replace(/<h1[^>]*>.*?<\/h1>/i, '').trim()

    return NextResponse.json({ title, content: contentWithoutH1, raw: cleaned })
  } catch (error) {
    console.error('AI generate error:', error)
    return NextResponse.json({ error: 'AI generation failed' }, { status: 500 })
  }
}
