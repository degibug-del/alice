import { generateClarityReframing } from '@/lib/clarity-generation'

export async function POST(request: Request) {
  try {
    const { ask, state } = await request.json()

    if (!ask || !state) {
      return Response.json({ error: 'ask and state required' }, { status: 400 })
    }

    const reframing = await generateClarityReframing(ask, state)

    if (!reframing) {
      return Response.json({ error: 'Reframing generation failed' }, { status: 500 })
    }

    return Response.json({ reframing })
  } catch (error) {
    console.error('Reframe endpoint error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
