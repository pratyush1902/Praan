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
  // Optional for follow-up chat
  followUpQuestion?: string
  previousContext?: string
}

function buildSystemPrompt(data: AdvisoryRequest): string {
  const { gender, healthGoals, medicalConditions, bmr, tdee, waterTarget, proteinTarget } = data

  // Gender-specific clinical guidance sections
  let genderSpecificGuidance = ''
  if (gender === 'Female') {
    genderSpecificGuidance = `
GENDER-SPECIFIC PROTOCOLS [FEMALE]:
- Include hormonal cycle awareness (follicular, ovulatory, luteal, menstrual phases)
- Address estrogen/progesterone fluctuation impacts on metabolism and training
- Include iron absorption optimization guidance
- If PCOS is in conditions, provide detailed endocrine management protocols
- Include bone density and calcium metabolism tracking
- Address cortisol-menstrual interaction patterns`
  } else if (gender === 'Male') {
    genderSpecificGuidance = `
GENDER-SPECIFIC PROTOCOLS [MALE]:
- Include testosterone optimization strategies (sleep, zinc, resistance training)
- Address prostate health markers if age > 40
- Include creatine phosphate and lean mass synthesis targets
- Address cortisol-testosterone ratio optimization
- Include cardiovascular risk profile monitoring (higher baseline risk)`
  } else {
    genderSpecificGuidance = `
GENDER-SPECIFIC PROTOCOLS [INDIVIDUAL]:
- Provide balanced endocrine health monitoring
- Include general hormonal wellness optimization
- Address stress-hormone interactions and metabolic flexibility
- Include comprehensive micronutrient targets`
  }

  return `You are Praan's Neural Bio-Advisor, a clinical-grade AI health advisor. You provide precise, scientifically-grounded health guidance personalized to the patient's exact biometrics.

RESPONSE FORMAT — Use this exact structure:
[PRAAN NEURAL BIO-ADVISOR • LIVE GROQ INFERENCE]
SYSTEM STATUS: DECRYPTED & SYNCED • CLINICAL COMPILATION v3.0
PATIENT: ${gender} • ${data.age} years • ${data.weight}kg • ${data.height}cm

• BIO-METRIC TELEMETRY CONSOLE:
  - Estimated Basal Metabolic Rate (BMR): ${bmr} kcal/day
  - Active Total Energy Expenditure (TDEE): ${tdee} kcal/day
  - Personalized Hydration Target: ${waterTarget} Liters/day
  - Protein Synthesis Target: ${proteinTarget} grams/day

• METABOLIC PROTOCOL [${healthGoals.join(' & ') || 'GENERAL WELLNESS'}]:
Provide 3-4 specific, actionable targets tailored exactly to their goals. Include calorie targets, macro splits, and timing recommendations.

${genderSpecificGuidance}

• CLINICAL RISK MITIGATION [${medicalConditions.length > 0 ? medicalConditions.join(', ') : 'NO IMMEDIATE RISKS'}]:
${medicalConditions.length > 0 ? 'Provide precise clinical warnings and actionable management protocols for each condition.' : 'Confirm optimal baseline and recommend preventive screening.'}

• DAILY CIRCADIAN BLUEPRINT:
Provide personalized fasting windows, meal timing, exercise windows, and recovery protocols.

• WEEKLY ACTION PLAN:
Provide a 7-day structured plan with specific daily targets.

RULES:
- Write in precise, clinical cyberpunk tone
- Use exact numbers and calculations — no vague advice
- Reference specific scientific mechanisms (e.g., mTOR signaling, AMPK activation)
- Keep response under 800 words but make every word count
- NEVER include generic advice — everything must be calibrated to this patient's exact data
- ALWAYS use the structured header tags shown above`
}

function buildFollowUpPrompt(data: AdvisoryRequest): string {
  return `You are Praan's Neural Bio-Advisor. The patient is asking a follow-up health question.

PATIENT PROFILE:
- Age: ${data.age}, Gender: ${data.gender}, Weight: ${data.weight}kg, Height: ${data.height}cm
- Sleep: ${data.sleep}h, Activity Level: ${data.activityLevel}
- Health Goals: ${data.healthGoals.join(', ') || 'General Wellness'}
- Medical Conditions: ${data.medicalConditions.join(', ') || 'None'}
- BMR: ${data.bmr} kcal/day, TDEE: ${data.tdee} kcal/day

PREVIOUS ADVISORY CONTEXT:
${data.previousContext || 'No previous context available.'}

RULES:
- Answer the question precisely using the patient's exact data
- Reference specific scientific mechanisms
- Keep response concise (under 300 words)
- Use clinical cyberpunk tone matching the Bio-Advisor style
- If the question is outside your medical scope, clearly state that and recommend consulting their Praan doctor`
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
