import json

from huggingface_hub import InferenceClient

from app.core.config import HF_TOKEN


client = InferenceClient(
    api_key=HF_TOKEN
)


class JobMatchAgent:

    def match(
        self,
        resume_text: str,
        job_description: str
    ):

        prompt = f"""
You are an experienced ATS (Applicant Tracking System) and technical recruiter with 10+ years of hiring experience.

Your task is to carefully compare the RESUME against the JOB DESCRIPTION and produce a structured evaluation.

Evaluate using these criteria:

1. match_score (integer 0-100):
   - Weigh required skills/technologies match (~40%), relevant experience match (~35%), and education/qualifications match (~25%).
   - A score of 90+ means the resume is an excellent fit with almost all requirements met.
   - A score of 50-70 means a partial fit with some important gaps.
   - A score below 40 means the resume is missing most core requirements.
   - Do not default to round numbers like 50 or 75 unless genuinely accurate — calculate based on real overlap.

2. missing_skills (list of strings):
   - List specific skills, tools, technologies, or qualifications mentioned or implied in the JOB DESCRIPTION that are NOT present anywhere in the RESUME.
   - Be specific (e.g. "Docker" not "DevOps tools"; "AWS Lambda" not "cloud experience").
   - Only include things the job actually asks for — do not invent generic requirements.
   - If the resume covers everything the job asks for, return an empty list.

3. strengths (list of strings):
   - List specific matches between the resume and the job description — but ONLY skills, projects, or experience that are DIRECTLY RELEVANT to what THIS job asks for.
   - Before including a strength, verify: "Is this skill or experience explicitly required or clearly useful for this specific job description?" If the answer is no, do NOT include it.
   - Do NOT include impressive-sounding resume content that is unrelated to the job (e.g. do not mention embedded systems, microcontroller, or hardware experience for a frontend/React role — irrelevant skills are not strengths, no matter how advanced).
   - Each strength must reference a requirement or theme that actually appears in the JOB DESCRIPTION, matched to something in the resume.
   - Every strength must answer: "What exact job requirement does this resume evidence satisfy?" If there are no genuinely relevant strengths, return: "strengths": [] Do NOT fill the list with unrelated resume content.

4. recommendations (list of strings):
   - Give actionable, specific advice for how the candidate could improve their resume OR close the gap for this particular job.
   - Examples: skills to learn, certifications to pursue, how to better phrase existing experience, projects to add.
   - Avoid vague advice like "improve your resume" — every recommendation must be concrete and actionable.

OUTPUT RULES (strict):
- Respond with ONLY a valid JSON object. No explanations, no preamble, no markdown, no ```json fences.
- Output must start with {{ and end with }}.
- Every key below must be present even if a list is empty.
- "match_score" must be a realistic calculated integer, not a placeholder.

Return exactly this JSON schema:

{{
    "match_score": 0,
    "missing_skills": [],
    "strengths": [],
    "recommendations": []
}}

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}
"""

        response = client.chat.completions.create(
    model="Qwen/Qwen3-8B",
    messages=[
        {
            "role": "system",
            "content": "You are a strict JSON API. You only ever return a single valid JSON object with no additional text."
        },
        {
            "role": "user",
            "content": prompt
        }
    ],
    temperature=0,
    max_tokens=1500
)

        return response.choices[0].message.content