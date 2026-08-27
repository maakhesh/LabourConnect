import { Router, Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

// Fallback intelligent triage rules
function getDomainAssessment(serviceCategory: string, description: string) {
  const descLower = description.toLowerCase();
  
  let issue = 'General Service Diagnosis Required';
  let complexity: 'Low' | 'Medium' | 'High' = 'Medium';
  let complexityDesc = 'Standard inspection and repair tooling required.';
  let recommendedExpert = 'Verified Specialist';
  let riskFactors: string[] = ['Standard Household Wear'];

  if (serviceCategory.toLowerCase().includes('plumb') || descLower.includes('leak') || descLower.includes('pipe') || descLower.includes('drain') || descLower.includes('tap') || descLower.includes('sink')) {
    if (descLower.includes('burst') || descLower.includes('flood') || descLower.includes('major')) {
      issue = 'High-Volume Pipe Burst / Severe Leakage';
      complexity = 'High';
      complexityDesc = 'Immediate water isolation and specialized pipe welding or joint replacement required.';
      recommendedExpert = 'Master Plumber (Emergency Level)';
      riskFactors = ['Severe Water Damage Risk', 'Structural Floor Seepage', 'Urgent Action Required'];
    } else if (descLower.includes('drain') || descLower.includes('block') || descLower.includes('clog')) {
      issue = 'Pipe leakage / drainage blockage';
      complexity = 'Medium';
      complexityDesc = 'Requires standard professional tools, part replacement likely.';
      recommendedExpert = 'Professional Plumber (Verified Specialist)';
      riskFactors = ['Water Damage Risk', 'Indoor Plumbing', 'Drain Line Inspection'];
    } else {
      issue = 'Faucet & Valve Leakage / Fixture Wear';
      complexity = 'Low';
      complexityDesc = 'Cartridge replacement, Teflon sealing, and pressure check.';
      recommendedExpert = 'Standard Licensed Plumber';
      riskFactors = ['Minor Water Waste', 'Fixture Wear'];
    }
  } else if (serviceCategory.toLowerCase().includes('electr') || descLower.includes('spark') || descLower.includes('switch') || descLower.includes('power') || descLower.includes('wire')) {
    if (descLower.includes('spark') || descLower.includes('smoke') || descLower.includes('burnt')) {
      issue = 'Short Circuit / High Current Arcing';
      complexity = 'High';
      complexityDesc = 'Breaker trip analysis, insulation resistance test, and wiring replacement.';
      recommendedExpert = 'Licensed Grade-A Electrician';
      riskFactors = ['Electrical Fire Hazard', 'Circuit Overload'];
    } else {
      issue = 'Electrical Switchboard / Fixture Fault';
      complexity = 'Medium';
      complexityDesc = 'Voltage testing, contact point cleaning, and socket replacement.';
      recommendedExpert = 'Certified Electrician';
      riskFactors = ['Power Interruption', 'Safe Grounding Verification'];
    }
  } else if (serviceCategory.toLowerCase().includes('ac') || descLower.includes('cool') || descLower.includes('gas') || descLower.includes('compressor')) {
    issue = 'Cooling Inefficiency / Gas Pressure Deficit';
    complexity = 'Medium';
    complexityDesc = 'Filter jet washing, refrigerant PSI calibration, and capacitor test.';
    recommendedExpert = 'HVAC Air Conditioning Specialist';
    riskFactors = ['High Power Consumption', 'Compressor Overheating'];
  } else if (serviceCategory.toLowerCase().includes('carpent') || descLower.includes('door') || descLower.includes('wood') || descLower.includes('lock') || descLower.includes('hinge')) {
    issue = 'Wood Alignment / Hardware Hinge Replacement';
    complexity = 'Low';
    complexityDesc = 'Planer shaving, mortise alignment, and heavy-duty screw reinforcement.';
    recommendedExpert = 'Skilled Carpenter';
    riskFactors = ['Door Jamming', 'Hardware Wear'];
  } else if (serviceCategory.toLowerCase().includes('clean')) {
    issue = 'Deep Sanitization & Grime Removal Required';
    complexity = 'Medium';
    complexityDesc = 'Industrial foam chemical treatment and high-pressure steam extraction.';
    recommendedExpert = 'Professional Cleaning Team';
    riskFactors = ['Hygiene & Bacteria Risk', 'Hard Water Stains'];
  }

  return {
    identified_issue: issue,
    complexity,
    complexity_desc: complexityDesc,
    recommended_expert: recommendedExpert,
    risk_factors: riskFactors,
    analysis_time: '0.8s'
  };
}

router.post('/assess', async (req: Request, res: Response) => {
  const { serviceCategory = 'Plumbing', problemDescription = '', photos = [] } = req.body;

  if (!problemDescription || problemDescription.trim().length === 0) {
    return res.status(400).json({
      error: 'Please describe the problem so the AI can provide an assessment.'
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are LabourConnect AI, an intelligent triage assistant for home services in India.
Analyze the customer's problem description for service: "${serviceCategory}".
Customer problem: "${problemDescription}".
Photo count: ${photos.length}.

Respond ONLY with a valid JSON object matching this exact schema:
{
  "identified_issue": "Short summary of likely issue (e.g. Pipe leakage / drainage blockage)",
  "complexity": "Low" | "Medium" | "High",
  "complexity_desc": "One sentence explaining required tools or parts",
  "recommended_expert": "Specific worker specialization (e.g. Professional Plumber)",
  "risk_factors": ["Risk 1", "Risk 2"]
}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      
      // Clean JSON if enclosed in backticks
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      return res.json({
        success: true,
        source: 'gemini-ai',
        assessment: {
          identified_issue: parsed.identified_issue || 'Service Assessment Completed',
          complexity: parsed.complexity || 'Medium',
          complexity_desc: parsed.complexity_desc || 'Requires standard tools and physical inspection.',
          recommended_expert: parsed.recommended_expert || 'Verified Specialist',
          risk_factors: parsed.risk_factors || ['Physical Inspection Recommended'],
          analysis_time: '0.6s'
        }
      });
    } catch (err: any) {
      console.warn('Gemini API query failed or timed out, using fallback triage:', err.message);
    }
  }

  // Fallback domain-specific assessment
  const assessment = getDomainAssessment(serviceCategory, problemDescription);
  return res.json({
    success: true,
    source: 'triage-engine',
    assessment
  });
});

export default router;
