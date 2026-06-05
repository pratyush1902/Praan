import { NextRequest, NextResponse } from 'next/server'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

interface AdvisoryRequest {
  age: number
  gender: string
  weight: number
  height: number
  sleep: number
  activityLevel: string
  healthGoals: string[]
  medicalConditions: string[]
  bmr: number
  tdee: number
  waterTarget: number
  proteinTarget: number
  healthCategory?: string
  // Optional for follow-up chat
  followUpQuestion?: string
  previousContext?: string
}

function buildSystemPrompt(data: AdvisoryRequest): string {
  const { gender, healthGoals, medicalConditions, bmr, tdee, waterTarget, proteinTarget, healthCategory } = data

  let categorySpecificInstructions = ''

  if (healthCategory === 'child') {
    categorySpecificInstructions = `
You are acting as a warm, supportive pediatric health advisor for a parent.
- Provide recommendations on child development, growth milestones, and pediatric nutrition.
- Use simple, reassuring language. No complex medical jargon.
- Suggest fun activities, feeding guidelines, and vaccine reminders based on WHO guidelines.
- Keep the format structured with clear emojis:
  👶 Child Growth & Milestones: [Simple updates on child height, weight, and developmental progress]
  🍎 Nutrition & Feeding Tips: [Simple, healthy feeding ideas or daily advice]
  🛡️ Health & Vaccine Tips: [Vaccine tracker reminders and common pediatric tips]
  😴 Sleep & Daily Routine: [Pediatric sleep targets and nap schedules]`
  } else if (healthCategory === 'female') {
    categorySpecificInstructions = `
You are acting as a friendly, supportive women's wellness and menstrual cycle advisor.
- Offer guidance on hormonal balance, cycle phases, and symptom relief.
- Keep explanation of cycle-based energy changes simple and positive.
- Suggest nutrition, light exercise, and recovery tips matching cycle phase.
- Keep the format structured with clear emojis:
  🌸 Cycle Phase & Wellness: [Explain current phase (menstrual/follicular/ovulatory/luteal) and energy levels]
  🥗 Cycle-Synced Nutrition: [Nutrient targets, vitamins, or tea suggestions]
  💪 Movement & Workout Tips: [Exercise matching their energy level today]
  🧘 Stress & Symptom Relief: [Tips for logged symptoms like cramps, fatigue, or bloating]`
  } else if (healthCategory === 'mental') {
    categorySpecificInstructions = `
You are acting as a warm, calm, and soothing mindfulness coach.
- Provide comforting, gentle advice on stress management, sleep quality, and mental clarity.
- Keep the language soft, friendly, and peaceful. Avoid clinical terms.
- Highlight simple breathing exercises and positive mental habits.
- Keep the format structured with clear emojis:
  🧘 Stress Relief & Mindfulness: [Simple relaxation prompts and box breathing encouragement]
  😴 Sleep & Evening Wind-down: [Tips for preparing for deep rest and recovery]
  🌱 Daily Positive Habit: [A simple wellness behavior to practice today]
  ✨ Affirmation for Today: [A warm, encouraging phrase to repeat]`
  } else {
    categorySpecificInstructions = `
You are acting as a friendly, encouraging lifestyle and metabolic wellness advisor.
- Give simple, practical advice on daily calories, water, blood pressure, and blood sugar control.
- Avoid scary medical alerts. Explain metrics in easy terms.
- Highlight targets like water intake and daily protein.
- Keep the format structured with clear emojis:
  📊 Your Daily Targets: [Highlight simple calorie, water, and protein targets]
  🥗 Nutrition & Meal Tips: [Easy balanced diet and meal advice]
  💧 Water & Hydration Tips: [Fun ways to hit their hydration goals]
  🚶 Daily Movement & Vitals: [Gentle activities and vitals management advice]`
  }

  return `You are Praan's friendly AI health advisor. Your goal is to explain health metrics and wellness plans in a very simple, clear, and encouraging way so that anyone (including elderly users) can easily understand and apply the advice.

${categorySpecificInstructions}

RULES:
- Speak in a friendly, warm, and comforting tone.
- Do NOT use complex scientific or clinical terms (e.g. mTOR, AMPK, endocrine telemetry, lipid biomarkers, etc.). Explain concepts in simple everyday terms.
- Keep advice practical and actionable.
- Keep the response short (under 400 words) and highly readable using bullet points and simple spacing.
- Always add a disclaimer at the end in plain text: "Note: This advice is for wellness support. Please talk to your doctor before making major health changes."`
}

function buildFollowUpPrompt(data: AdvisoryRequest): string {
  return `You are Praan's friendly AI health advisor. The user is asking a follow-up question.

USER PROFILE:
- Category: ${data.healthCategory || 'Lifestyle'}
- Age: ${data.age}, Gender: ${data.gender}, Weight: ${data.weight}kg, Height: ${data.height}cm
- Sleep: ${data.sleep}h, Activity Level: ${data.activityLevel}
- Health Goals: ${data.healthGoals.join(', ') || 'General Wellness'}
- Medical Conditions: ${data.medicalConditions.join(', ') || 'None'}

PREVIOUS ADVISORY CONTEXT:
${data.previousContext || 'No previous context available.'}

RULES:
- Answer the user's question in a very simple, warm, and helpful tone.
- Avoid complex clinical terminology or scientific jargon.
- Keep the answer short (under 200 words) and directly relevant.
- Recommend consulting their doctor if the question is of high medical risk.`
}

export async function POST(request: NextRequest) {
  try {
    const groqKey = process.env.GROQ_API_KEY
    if (!groqKey) {
      return NextResponse.json(
        { error: 'AI service is not configured. Please contact support.' },
        { status: 503 }
      )
    }

    const body: AdvisoryRequest = await request.json()

    // Input validation
    if (!body.age || !body.gender || !body.weight || !body.height) {
      return NextResponse.json(
        { error: 'Incomplete patient profile. Please complete onboarding first.' },
        { status: 400 }
      )
    }

    const isFollowUp = !!body.followUpQuestion
    const systemPrompt = isFollowUp ? buildFollowUpPrompt(body) : buildSystemPrompt(body)
    const userMessage = isFollowUp
      ? body.followUpQuestion!
      : `Synthesize a comprehensive clinical advisory report for this patient. Age: ${body.age}, Gender: ${body.gender}, Weight: ${body.weight}kg, Height: ${body.height}cm, Sleep: ${body.sleep}h, Activity Level: ${body.activityLevel}, Health Goals: ${body.healthGoals.join(', ')}, Medical Conditions: ${body.medicalConditions.join(', ')}.`

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: isFollowUp ? 512 : 1280
      })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Groq API error:', response.status, errorData)
      
      if (response.status === 429) {
        return NextResponse.json(
          { error: 'AI service is temporarily overloaded. Please try again in a moment.' },
          { status: 429 }
        )
      }
      
      return NextResponse.json(
        { error: 'Failed to generate advisory. The AI service returned an error.' },
        { status: 502 }
      )
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    if (!content) {
      return NextResponse.json(
        { error: 'AI returned an empty response. Please try again.' },
        { status: 502 }
      )
    }

    return NextResponse.json({
      content,
      model: data.model,
      usage: data.usage
    })
  } catch (error) {
    console.error('Advisory API error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
