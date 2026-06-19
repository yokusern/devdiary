import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { DailyLog } from '@/types'

let client: Anthropic | null = null
function getClient() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return client
}

function buildPrompt(logs: DailyLog[]) {
  const totalMin = logs.reduce((s, l) => s + l.duration, 0)
  const totalH = (totalMin / 60).toFixed(1)
  const projects = [...new Set(logs.map(l => l.projectName))].join('・')
  const descriptions = logs.map(l => `[${l.date}] ${l.projectName}: ${l.description}${l.learnings ? ` (学び: ${l.learnings})` : ''}`).join('\n')

  return `あなたは個人開発者のSNS発信を支援するアシスタントです。

以下は個人開発者の今週の開発ログです：
---
プロジェクト: ${projects}
合計作業時間: ${totalH}時間
---
${descriptions}
---

以下の形式でJSONを返してください（それ以外のテキストは不要）：

{
  "xPost": "Xに投稿できる280文字以内の日本語テキスト。Build in Publicらしく、具体的な作業内容と数字を含める。ハッシュタグは最後に2〜3個。改行を含めてOK。",
  "insights": ["振り返りの気づき1（25文字以内）", "振り返りの気づき2（25文字以内）", "振り返りの気づき3（25文字以内）"]
}

重要：
- xPostは実際にXに投稿できるリアルな文体で
- insightsは来週の開発に役立つ具体的なアドバイス
- 必ずJSONのみを返すこと`
}

export async function POST(req: NextRequest) {
  try {
    const { logs } = await req.json() as { logs: DailyLog[] }
    if (!logs?.length) return NextResponse.json({ error: 'No logs provided' }, { status: 400 })

    const msg = await getClient().messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 600,
      messages: [{ role: 'user', content: buildPrompt(logs) }],
    })

    const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    const parsed = JSON.parse(start >= 0 && end >= 0 ? text.slice(start, end + 1) : '{}')

    return NextResponse.json({
      xPost: parsed.xPost ?? '',
      insights: parsed.insights ?? [],
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
