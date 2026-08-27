# AI Resume Analyzer

> An intelligent AI-powered platform that analyzes resumes, evaluates job compatibility, identifies skill gaps, and provides personalized career development recommendations.

![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![JavaScript](https://img.shields.io/badge/Frontend-Vanilla%20JS-F7DF1E?logo=javascript)
![AI](https://img.shields.io/badge/AI-LLM%20%7C%20RAG-purple)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Overview

**AI Resume Analyzer** is a web-based career assistance platform that combines **Artificial Intelligence, Large Language Models (LLMs), and Retrieval-Augmented Generation (RAG)** to help job seekers better understand and improve their resumes.

The system automatically extracts information from **PDF and DOCX resumes**, analyzes technical and soft skills, compares candidate profiles with job descriptions, calculates an **ATS-style match score**, identifies missing skills, and generates personalized career recommendations.

The project follows a lightweight architecture using:

* **FastAPI** for the backend
* **SQLite + SQLAlchemy** for data persistence
* **HTML, CSS, and Vanilla JavaScript** for the frontend
* **LLMs + RAG** for intelligent analysis and recommendations

---

## Problem Statement

Modern recruitment processes often rely on **Applicant Tracking Systems (ATS)** to filter resumes before they reach human recruiters.

Job seekers commonly face difficulties such as:

* Understanding why their resume may be rejected
* Identifying missing skills for a target role
* Knowing how well their resume matches a specific job
* Finding relevant learning resources
* Creating a personalized career development plan
* Manually analyzing and comparing resumes with multiple job descriptions

**AI Resume Analyzer** addresses these challenges by automating resume analysis, job matching, skill-gap identification, and career recommendations.

---

## Key Features

### 1. User Authentication

Secure authentication system supporting:

* User registration
* User login
* Password hashing using Bcrypt
* JWT-based authentication
* Protected API endpoints
* Logout functionality

### 2. Resume Upload

Users can upload resumes in:

* PDF
* DOCX

Uploaded files are validated before processing, including:

* File extension
* File size
* MIME type
* File header validation

### 3. AI Resume Analysis

The **Resume Analyzer Agent** extracts structured information from uploaded resumes.

It identifies:

* Professional Summary
* Technical Skills
* Soft Skills
* Education
* Work Experience

The extracted information is returned as structured **JSON** and stored in the database.

### 4. ATS Job Matching

The **Job Matching Agent** evaluates how closely a resume matches a selected job description.

The system provides:

* Match Score from 0 to 100%
* Candidate Strengths
* Missing Skills
* Resume Optimization Feedback

This helps candidates understand how well their resume aligns with a target position.

### 5. Skill Gap Analysis

The system identifies competencies that are missing from the candidate's profile.

Based on the detected gaps, the platform can recommend:

* Recommended skills
* Certifications
* Learning resources
* Career roadmaps
* Structured improvement plans

### 6. RAG-Based Career Recommendations

The **Career Advisor Agent** uses **Retrieval-Augmented Generation (RAG)** to generate personalized career recommendations.

The knowledge base contains:

* Career roadmaps
* Job descriptions
* Learning resources
* Skill guides

Relevant information is retrieved based on the candidate's missing skills before being provided to the LLM.

### 7. Job Management and Search

The system includes a job management module with CRUD operations.

Users can search and filter jobs based on:

* Job title
* Required skills
* Keywords
* Location
* Experience level

---

## System Architecture

The project follows a layered **N-Tier Architecture** to maintain separation of concerns and improve maintainability.

```text
                    +---------------------+
                    |      Frontend       |
                    |   HTML / CSS / JS   |
                    +----------+----------+
                               |
                               v
                    +---------------------+
                    |    FastAPI Routers  |
                    | Auth / Validation   |
                    +----------+----------+
                               |
                               v
                    +---------------------+
                    |   Business Logic    |
                    |      Services       |
                    +--------+-----+-------+
                             |     |
                   +---------+     +-------------+
                   |                             |
                   v                             v
            +-------------+               +-------------+
            |  AI & RAG   |               | Repositories|
            |   Agents    |               |             |
            +------+------+               +------+------+
                   |                             |
                   v                             v
            +------------+                +-------------+
            | LLM /      |                |   SQLite    |
            | Vector     |                |  Database   |
            | Retrieval  |                |             |
            +------------+                +-------------+
```

### Architecture Layers

| Layer          | Technologies / Responsibilities                   |
| -------------- | ------------------------------------------------- |
| Presentation   | HTML, CSS, Vanilla JavaScript                     |
| API Gateway    | FastAPI, Routers, JWT, Pydantic                   |
| Business Logic | Resume, Job, Matching and Authentication Services |
| AI and RAG     | AI Agents, Embeddings, Vector Retrieval           |
| Data Access    | Repository Pattern, SQLAlchemy, SQLite            |

---

## Resume Processing Pipeline

```text
Resume Upload
      |
      v
File Validation
      |
      v
PDF / DOCX Parsing
      |
      v
Text Cleaning and Normalization
      |
      v
LLM Prompt Construction
      |
      v
AI Resume Analysis
      |
      v
Structured JSON
      |
      v
SQLite Database
```

### Document Processing

For PDF files, **pdfplumber** is used to extract text.

For DOCX files, **python-docx** is used to process document paragraphs.

The extracted text is cleaned and normalized before being passed to the LLM through a structured prompt.

---

## AI Agents

The AI functionality is divided into specialized agents.

### Resume Analyzer Agent

Responsible for extracting structured information from resumes.

Extracts:

* Technical skills
* Soft skills
* Education
* Employment history
* Candidate summary

### Job Matching Agent

Acts as an automated ATS evaluator.

Generates:

* Match score
* Missing skills
* Candidate strengths
* Resume optimization feedback

### Career Advisor Agent

Uses detected skill gaps to retrieve relevant information from the RAG knowledge base.

Generates:

* Recommended courses
* Book references
* Skill roadmaps
* Step-by-step learning plans

---

## RAG Pipeline

The Retrieval-Augmented Generation pipeline follows:

```text
Knowledge Base
      |
      v
Text Chunking
      |
      v
Embedding Generation
      |
      v
Vector Retrieval
      |
      v
Relevant Context
      |
      v
LLM
      |
      v
Personalized Recommendation
```

### Knowledge Base

```text
knowledge_base/
├── career/
├── jobs/
├── resources/
└── skills/
```

The knowledge base includes career roadmaps for roles such as:

* AI Engineer
* Backend Developer
* Data Scientist
* DevOps Engineer
* Cyber Security
* QA Automation
* Network Engineering

It also includes learning resources and skill guides covering technologies such as:

* Python
* Docker
* Kubernetes
* Machine Learning
* RAG
* CI/CD

---

## Technology Stack

### Backend

* Python 3.10+
* FastAPI
* SQLAlchemy
* SQLite
* Pydantic

### Authentication and Security

* PyJWT
* Passlib
* Bcrypt
* CORS Middleware

### Document Processing

* pdfplumber
* python-docx

### Artificial Intelligence

* Hugging Face Inference API
* Google Gemini API
* Llama-3.1-8B-Instruct
* Retrieval-Augmented Generation
* Vector Embeddings
* Cosine Similarity

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript ES6
* Fetch API
* Async/Await

> No frontend frameworks such as React, Angular, or Vue are required.

---

## Project Structure

```text
AI-Resume-Analyzer/
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── resume_agent.py
│   │   │   ├── job_match_agent.py
│   │   │   └── career_agent.py
│   │   │
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── resume.py
│   │   │   ├── jobs.py
│   │   │   └── job_match_router.py
│   │   │
│   │   ├── core/
│   │   ├── database/
│   │   ├── knowledge_base/
│   │   ├── models/
│   │   ├── rag/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── main.py
│   └── requirements.txt
│
├── docs/
│   └── API_Documentation.md
│
└── frontend/
    ├── css/
    │   └── style.css
    │
    ├── js/
    │   ├── api.js
    │   ├── auth.js
    │   ├── dashboard.js
    │   ├── upload.js
    │   ├── analysis.js
    │   └── jobs.js
    │
    └── pages/
        ├── index.html
        ├── login.html
        ├── register.html
        ├── dashboard.html
        ├── upload.html
        ├── analysis.html
        ├── jobs.html
        ├── recommendations.html
        └── improvement.html
```

---

## Database Design

The application uses **SQLite with SQLAlchemy ORM**.

### Users

Stores:

* Full name
* Email
* Hashed password
* Account creation timestamp

### Resumes

Stores:

* Original filename
* File path
* Extracted text
* User ownership
* Upload date

### Resume Analyses

Stores:

* Extracted skills
* Education
* Experience
* Summary
* Associated resume

### Jobs

Stores:

* Job title
* Company
* Location
* Job description
* Required skills
* Experience level

### Job Matches

Stores:

* Resume
* Job
* Match score
* Missing skills
* Strengths
* AI feedback

---

## API Endpoints

| Method       | Endpoint              | Authentication | Description                   |
| ------------ | --------------------- | -------------- | ----------------------------- |
| `POST`       | `/api/auth/register`  | No             | Register a new user           |
| `POST`       | `/api/auth/login`     | No             | Authenticate and receive JWT  |
| `POST`       | `/api/resume/upload`  | Yes            | Upload PDF/DOCX resume        |
| `GET / POST` | `/api/resume/analyze` | Yes            | Analyze uploaded resume       |
| `GET / POST` | `/api/jobs/`          | Yes            | List, search, or create jobs  |
| `POST`       | `/api/match/evaluate` | Yes            | Evaluate resume against a job |

Interactive API documentation is available through FastAPI's Swagger UI:

```text
http://127.0.0.1:8000/docs
```

---

## User Flow

```text
Register
   |
   v
Login
   |
   v
Upload Resume
   |
   v
Resume Analysis
   |
   v
View Extracted Information
   |
   v
Search / Select Job
   |
   v
ATS Match Evaluation
   |
   v
Identify Skill Gaps
   |
   v
Receive Career Recommendations
```

---

## Security

Security measures implemented include:

* Bcrypt password hashing
* JWT-based authentication
* Protected API endpoints
* CORS configuration
* File format validation
* MIME type validation
* File header validation
* Standard HTTP error handling

User passwords are never stored as plain text.

---

## Prompt Engineering

The system uses structured prompting techniques to improve LLM output reliability.

The Resume Analyzer Agent is instructed to:

* Return only valid JSON
* Follow a predefined schema
* Avoid Markdown formatting
* Return empty values when information is unavailable

LLM inference is configured with:

```text
temperature = 0
```

This helps produce more deterministic and reproducible outputs.

---

## Testing and Performance

The system was tested across multiple components:

* Backend API endpoints
* PDF resume parsing
* DOCX resume parsing
* LLM JSON schema compliance
* RAG retrieval relevance
* API failure handling

### Observed Performance

| Operation            | Approx. Time |
| -------------------- | -----------: |
| Resume Parsing       |     ~1.2 sec |
| Embedding Generation |    < 1.5 sec |
| LLM Job Matching     |     ~3.8 sec |
| Total Response Time  |      < 7 sec |

Additional testing showed:

* 100% valid JSON parsing for sample LLM outputs using fallback mechanisms.
* 94%+ semantic relevance for top-2 RAG retrieved chunks on missing-skill queries.

> Performance results depend on hardware, model, API provider, and network conditions.

---

## Limitations

### 1. External LLM Dependency

The system relies on external services such as Hugging Face or Gemini and therefore requires an internet connection.

### 2. Scanned PDF Resumes

Image-based or scanned resumes cannot be fully processed when they do not contain a text layer because OCR is not currently integrated.

### 3. Live Job Scraping

Live job scraping from platforms such as LinkedIn and Indeed is outside the current project scope.

---

## Future Enhancements

Potential future improvements include:

* Automated job scraping from external job boards
* Interactive AI career chatbot
* OCR support using Tesseract
* More advanced career recommendation capabilities
* Expanded knowledge base coverage
* More sophisticated job matching algorithms

---

## Getting Started

### Prerequisites

Make sure you have:

* Python 3.10+
* Git
* API key for the configured LLM provider
* Modern web browser

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AI-Resume-Analyzer
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

#### Windows

```bash
venv\Scripts\activate
```

#### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Configure your API credentials.

Example:

```env
HF_TOKEN=your_huggingface_token
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit API keys or other sensitive credentials to GitHub.

Consider using a `.env` file and adding it to `.gitignore`.

### 4. Run the Backend

From the `backend` directory:

```bash
uvicorn main:app --reload
```

The FastAPI server will start locally.

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Run the Frontend

Open the frontend pages through your preferred local development server.

The frontend communicates with the FastAPI backend through REST APIs using the Fetch API.

---

## Project Objectives

The project combines several AI-powered capabilities into one career assistance workflow:

```text
Resume Parsing
      +
ATS Matching
      +
Skill Gap Analysis
      +
RAG Retrieval
      +
Career Recommendations
```

The goal is to help candidates move from simply uploading a resume to receiving actionable recommendations for improving their employability.

---

## Team

### Team Members
* Alaa Mohammed
* Arwa Hamdy
* Doha Hesham
* Jomana Sameh
* Shahd Hussein

 

### Engineering Mentor

* Eng. Mostafa Mohammed

---

## Conclusion

**AI Resume Analyzer** demonstrates how modern web technologies, Large Language Models, AI Agents, and Retrieval-Augmented Generation can be combined to build an intelligent career assistance platform.

By automating:

**Resume Parsing → ATS Matching → Skill Gap Analysis → RAG Retrieval → Career Recommendations**

the platform provides candidates with a structured and personalized approach to understanding their professional profile and improving their resumes for targeted job opportunities.

---

 