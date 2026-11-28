# Evidence: 03-career-research

Live run against the real Gemini API and Tavily on port 7103. Server output is in `server.log`. Screenshots are in `screenshots/`.

## 01. frontend, React skills

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
```

HTTP status: **200**

```json
{
  "response": "### 1. Current Market Requirements\nBased on recent job market data and hiring trends for Frontend Developer freshers in India, employers expect candidates to demonstrate strong technical fundamentals and production-ready capabilities beyond basic tutorials. \n\n* **Core Stack:** HTML5, modern CSS (Flexbox/Grid, Tailwind CSS), JavaScript (ES6+), and React.js are baseline prerequisites.\n* **Emerging Expectations & Differentiators:** Modern Indian startups and product companies increasingly look for TypeScript familiarity, responsive design mastery, state management patterns (Context API, Redux Toolkit, or Zustand), Git/GitHub version control workflows, and the ability to consume REST/GraphQL APIs.\n* **Portfolio & Execution:** Employers heavily evaluate candidates based on deployed, responsive, and accessible UI projects rather than degrees alone. \n\n---\n\n### 2. Existing Strengths\n* **HTML & CSS:** Solid groundwork for creating semantic markup and layouts.\n* **JavaScript:** Core programming logic, ES6 features, and asynchronous programming capabilities.\n* **React:** Familiarity with component-based architecture, JSX, props, and state management, which places you right at the heart of the dominant Indian frontend hiring stack.\n\n---\n\n### 3. Skill Gaps and Priorities (High to Low Impact)\n1. **High Impact — API Integration & Asynchronous Handling:** Connecting React applications to live backend APIs, handling loading/error states, and managing data fetching (using Fetch API or Axios).\n2. **High Impact — State Management & Routing:** Managing global application state (Zustand or Redux Toolkit) and implementing client-side routing (React Router).\n3. **Medium Impact — Styling Frameworks & Responsive Design:** Moving beyond vanilla CSS to modern utility-first CSS frameworks like Tailwind CSS for rapid, scalable UI development.\n4. **Medium Impact — Version Control (Git/GitHub):** Collaborative workflows, branching, pull requests, and deployment platforms (Vercel/Netlify).\n5. **Lower Impact (Bonus) — TypeScript & Next.js basics:** Highly sought after for higher-tier fresher packages (+15–25% salary premium), though secondary if 4 weeks are tight.\n\n---\n\n### 4. Learning Roadmap (4-Week Plan)\nSince you have 4 weeks available and already know the basics of React and JavaScript, this intensive schedule is structured to bridge your core gaps and build interview-ready projects.\n\n* **Week 1: Advanced React Hooks & Client-Side Routing**\n  * *Goals:* Master `useEffect`, `useMemo`, `useCallback`, and custom hooks. Learn `react-router-dom` for multi-page single-page applications (SPAs).\n  * *Daily Focus:* Build small isolated widgets practicing side-effects and navigation.\n* **Week 2: API Integration, Async Handling & Tailwind CSS**\n  * *Goals:* Master Tailwind CSS for rapid styling. Connect React to public APIs (e.g., OpenWeather, GitHub API, or JSONPlaceholder) using `async/await` and Axios. Properly handle loading spinners, empty states, and error handling.\n* **Week 3: State Management & Form Handling**\n  * *Goals:* Implement global state using Zustand or Context API. Learn form management and validation using libraries like Formik or React Hook Form combined with Zod.\n* **Week 4: Polishing, Version Control & Deployment**\n  * *Goals:* Clean up code architecture, write clean README files, commit code properly using Git/GitHub, and deploy finished applications to Vercel or Netlify. Prepare portfolio links for applications.\n\n---\n\n### 5. Project Recommendations\nTo stand out in the Indian fresher job market, build and deploy these two portfolio projects:\n\n1. **Project 1: Real-Time Dashboard / Data Analytics App (React + Tailwind + Public API)**\n   * *Features:* Fetches data from a live third-party API, displays dynamic charts/metrics, includes search/filtering, pagination, and a dark/light mode toggle. Fully responsive on mobile and desktop.\n2. **Project 2: E-Commerce Storefront or Task Management SaaS (React + Zustand + React Router + Form Validation)**\n   * *Features:* Multi-page navigation (Home, Product/Task Details, Cart/Dashboard), global state management for cart/user preferences, protected routes simulation, and robust form validation.\n\n---\n\n### 6. Relevant Source URLs\n* [Skills Required for Frontend Developer Fresher in 2026 (Devhives)](https://devhives.in/blog/study-tips/skills-required-front-end-developer-fresher-india-10-week)\n* [Frontend Developer Salary in India 2026 (EventBeep)](https://www.eventbeep.com/en/career-guides/frontend-developer-salary-in-india)\n* [Frontend Developer Fresher Career Guide India 2026 (Jobion)](https://jobion.in/career-guide/frontend-developer-fresher)\n* [Frontend Developer Fresher Jobs in India 2026 (MyInternships)](https://myinternships.in/fresher-jobs/frontend-developer-fresher-jobs)\n* [Frontend Developer Salary in India 2026 by Stack (Instahyre)](https://resources.instahyre.com/blog/frontend-developer-salary-in-india)"
}
```

Note: the response text is trimmed here; the full text was returned by the server.

What I checked: I checked that the roadmap is frontend specific (React, Hooks, API calls) and that the log shows tavily_search ran for this request.

Screenshot: [screenshots/01-frontend-react-skills.png](screenshots/01-frontend-react-skills.png)

## 02. backend, Node.js skills

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

HTTP status: **200**

```json
{
  "response": "Based on an analysis of current entry-level backend development requirements in India, here is a structured skill preparation plan tailored to your profile.\n\n---\n\n### 1. Current Market Requirements\n*Grounded in retrieved search results for junior/fresher Node.js and MongoDB developer roles in India:*\n* **Core Tech Stack:** Strong proficiency in JavaScript (ES6+), Node.js, and Express.js framework.\n* **Database Management:** Hands-on experience with NoSQL databases (specifically MongoDB) alongside basic awareness of relational databases (like MySQL or PostgreSQL).\n* **API Design & Integration:** Sound understanding of RESTful API architecture, JSON data exchange, and middleware implementation.\n* **Authentication & Security:** Implementation of secure token-based authentication (such as JWT/OAuth) and password hashing (bcrypt).\n* **Version Control & Collaboration:** Daily use of Git and GitHub for version control, code branching, and collaboration.\n* **Modern Additions:** Familiarity with async programming (Node.js event loop, promises, async/await), basic deployment pipelines, and environment management (`dotenv`).\n\n---\n\n### 2. Existing Strengths\n*Matched against your current skills (`JavaScript`, `Node.js`, `Express`, `MongoDB`):*\n* You already possess the foundational JavaScript and MERN-stack backend core required by entry-level positions in India.\n* You know how to spin up an Express server and connect it to a MongoDB instance, which covers a significant portion of initial screening criteria for junior backend roles.\n\n---\n\n### 3. Skill Gaps and Priorities\n*Ordered from high to low impact based on typical fresher interview rounds:*\n1. **High Impact — Authentication & Authorization:** Implementing secure signup/login routes using JWT (JSON Web Tokens) and secure password hashing. *(Critical for almost all production apps and take-home assignments).*\n2. **High Impact — Input Validation & Error Handling:** Writing clean middleware for request validation (e.g., using Joi or Express-Validator) and centralized error-handling blocks.\n3. **Medium Impact — Git & GitHub Workflow:** Structuring a clean repository, writing meaningful commits, and managing pull requests.\n4. **Medium Impact — Basic Testing & Environment Configuration:** Using `.env` securely and writing basic unit/integration tests (e.g., Jest or Supertest).\n5. **Low-to-Medium Impact — Relational Database Familiarity:** Basic understanding of SQL queries or relational mapping as a complement to MongoDB.\n\n---\n\n### 4. Learning Roadmap (4-Week Plan)\n\n* **Week 1: Security, Authentication, & Middleware Architecture**\n  * *Goals:* Master JWT-based authentication, password hashing (`bcryptjs`), and custom Express middleware.\n  * *Daily Focus:* Implement user registration and login endpoints, generate and verify JSON Web Tokens, and protect private routes.\n\n* **Week 2: Request Validation, Error Handling, & Code Structure**\n  * *Goals:* Transition from messy script files to an MVC (Model-View-Controller) architecture. Implement robust input validation (using Joi) and centralized error-handling middleware.\n  * *Daily Focus:* Refactor existing codebase into clean layers (routes, controllers, models, middleware) and handle edge cases (e.g., duplicate email errors, missing fields).\n\n* **Week 3: Version Control, Testing Basics, & Environment Hygiene**\n  * *Goals:* Master Git workflows (branching, merging, commit hygiene) and set up environment variables safely (`dotenv`). Introduce basic endpoint testing with Postman or Jest.\n  * *Daily Focus:* Push your modularized app to GitHub with a detailed `README.md` and test all API routes thoroughly using Postman environments.\n\n* **Week 4: Portfolio Project Integration & Deployment**\n  * *Goals:* Build and deploy a complete production-ready backend application.\n  * *Daily Focus:* Integrate MongoDB Atlas for cloud database storage, build a complete REST API with authentication and data validation, and deploy it to a platform like Render or Railway.\n\n---\n\n### 5. Project Recommendations\n* **Project 1: Secure Task & Project Management API (Production-Grade)**\n  * *What it does:* A backend application that manages users, projects, and tasks with granular user roles.\n  * *Key Features:* JWT authentication, role-based access control (Admin vs. Member), data validation using Joi, advanced MongoDB aggregation queries (e.g., fetching task counts per user), pagination, and a well-documented Postman collection.\n  * *Why it closes gaps:* Covers authentication, validation, structural organization, and advanced querying that interviewers look for in freshers.\n\n---\n\n### 6. Relevant Source URLs\n* [Placement India - MongoDB Fresher Jobs](https://www.placementindia.com/job-search/mongodb-fresher-jobs.htm)\n* [JobLeads - Junior Backend Developer (Node.js) India](https://www.jobleads.com/in/job/junior-backend-developer-node-js--india--ed78a9858262f9f81929257244d20f0bf)\n* [Glassdoor - Node.js Backend Developer Fresher Jobs in India](https://www.glassdoor.co.in/Job/node-js-backend-developer-fresher-jobs-jobs-SRCH_KO0,38.htm)\n* [Foundit - Backend Developer Node.js Fresher](https://www.foundit.in/job/backend-developer-node-js-fresher-delta4-infotech-nagar-40497648)"
}
```

Note: the response text is trimmed here; the full text was returned by the server.

What I checked: I checked that the plan is backend specific (auth, validation, testing) and builds on Node.js, Express and MongoDB, with source URLs listed.

Screenshot: [screenshots/02-backend-node-js-skills.png](screenshots/02-backend-node-js-skills.png)

## 03. AI engineer, no AI skills

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
```

HTTP status: **200**

```json
{
  "response": "### 1. Current Market Requirements\nBased on recent job market openings and hiring trends for entry-level AI Engineers in India, employers look for a solid foundation in programming, statistics, and core machine learning fundamentals. Key requirements include:\n* **Programming & Data Structures:** Proficiency in Python (variables, control structures, functions, OOP) and basic SQL for data retrieval.\n* **Core Mathematics & Statistics:** Fundamental understanding of linear algebra, matrices, probability, mean, median, standard deviation, and basic calculus.\n* **Machine Learning & Core Libraries:** Knowledge of supervised/unsupervised learning concepts, evaluation metrics, and core libraries like NumPy, Pandas, and Scikit-Learn.\n* **Frameworks & Modern AI:** Familiarity with deep learning frameworks (TensorFlow or PyTorch) and growing expectations around modern GenAI/LLM integration concepts (e.g., Hugging Face, basic API usage, prompt engineering).\n* **Professional & Problem-Solving Skills:** Strong analytical thinking, debugging skills, and the ability to showcase practical capstone or academic projects via GitHub.\n\n---\n\n### 2. Existing Strengths\n* **Blank Canvas Potential:** Starting from scratch allows you to build clean habits without technical debt or outdated framework dependencies.\n* **Focused Intent:** Committing directly to foundational skills ensures you won’t skip critical mathematical or algorithmic prerequisites that interviewers test freshers on.\n\n---\n\n### 3. Skill Gaps and Priorities (High to Low Impact)\n1. **Python Programming & Scripting (High Impact):** Essential syntax, data structures (lists, dictionaries), functions, and basic object-oriented programming.\n2. **Data Manipulation & SQL (High Impact):** Core libraries (NumPy, Pandas) and relational database querying for data wrangling.\n3. **Core Statistics & Math Fundamentals (Medium-High Impact):** Descriptive statistics, probability distributions, and basic matrix operations.\n4. **Machine Learning Foundations (Medium Impact):** Scikit-Learn workflows, regression/classification models, and model evaluation metrics.\n5. **Applied GenAI & API Integration (Low-Medium Impact for Freshers, High Future Value):** Basic exposure to LLM APIs, LangChain, or Hugging Face pipelines to stand out.\n\n---\n\n### 4. Learning Roadmap (4-Week Plan)\n\n#### **Week 1: Python Fundamentals & SQL**\n* **Objective:** Master basic programming logic, syntax, and data handling.\n* **Daily Plan:**\n  * *Days 1–3:* Variables, loops, functions, exception handling, and Object-Oriented Programming (OOP) in Python.\n  * *Days 4–5:* Introduction to data structures (Lists, Dictionaries, Sets) and file handling (CSV/JSON).\n  * *Days 6–7:* Basic SQL queries (SELECT, WHERE, GROUP BY, JOINs) using SQLite or PostgreSQL.\n\n#### **Week 2: Data Manipulation & Mathematical Foundations**\n* **Objective:** Learn how to handle tabular data and grasp the mathematical intuition behind AI.\n* **Daily Plan:**\n  * *Days 1–3:* NumPy arrays, vector operations, and Pandas DataFrames (filtering, grouping, handling missing data).\n  * *Days 4–5:* Descriptive statistics (mean, median, variance, standard deviation) and probability basics.\n  * *Days 6–7:* Linear algebra essentials (vectors, matrices, dot products) and simple data visualization using Matplotlib/Seaborn.\n\n#### **Week 3: Core Machine Learning & Scikit-Learn**\n* **Objective:** Build, evaluate, and interpret standard machine learning models.\n* **Daily Plan:**\n  * *Days 1–2:* Supervised vs. Unsupervised learning concepts; train-test splitting.\n  * *Days 3–4:* Implementation of Linear Regression and Logistic Regression using Scikit-Learn.\n  * *Days 5–6:* Decision Trees, Random Forests, and evaluation metrics (Accuracy, Precision, Recall, F1-Score).\n  * *Day 7:* End-to-end small exploratory data analysis (EDA) and model training script.\n\n#### **Week 4: Applied Capstone Project & Portfolio Building**\n* **Objective:** Synthesize learned skills into a deployable project and push to GitHub.\n* **Daily Plan:**\n  * *Days 1–3:* Build a complete Machine Learning pipeline project (e.g., predicting house prices or customer churn) from raw CSV to trained model.\n  * *Days 4–5:* Add a basic Hugging Face or LLM API integration component to demonstrate modern GenAI awareness.\n  * *Days 6–7:* Clean up code repository, write a clear `README.md`, and publish the portfolio project on GitHub.\n\n---\n\n### 5. Project Recommendations\n* **Project 1: End-to-End Predictive Analytics Pipeline**\n  * *Description:* Build a Python script using Pandas and Scikit-Learn that ingests a public dataset (e.g., housing prices or customer churn), cleans missing values, performs exploratory data analysis with Matplotlib, trains a Random Forest classifier, and evaluates performance.\n  * *Key Skills Gaps Closed:* Python scripting, Pandas data wrangling, Scikit-Learn training, and model evaluation metrics.\n* **Project 2: Intelligent Q&A / Summarization Mini-Tool**\n  * *Description:* Create a lightweight Python command-line utility or Streamlit web app that connects to an open-source Hugging Face model or LLM API to summarize text documents or answer queries based on custom text inputs.\n  * *Key Skills Gaps Closed:* API integration, working with unstructured text data, and modern AI/LLM ecosystem exposure.\n\n---\n\n### 6. Relevant Source URLs\n* [Experis India Hiring AI Engineer Freshers](https://jobviareferral.com/%F0%9F%9A%80-experis-india-hiring-ai-engineer-freshers-2024-2025-2026-batch-chennai-bangalore)\n* [AI Engineer Fresher Jobs in Delhi - Pagaar India](https://www.pagaarindia.com/jobs/ai-engineer-fresher-urgent-hiring-in-delhi-ncr-immediate-joiner-at-giri-consultancy-h7z4ju)\n* [AI Engineer Fresher Vacancies - Placement India](https://www.placementindia.com/job-search/ai-engineer-fresher-jobs.htm)\n* [How AI Engineers Are Being Hired in India - AIIIISPune](https://aiiispune.org/blogs/how-ai-engineers-are-hired-india-2026)\n* [Top AI Jobs for Freshers in India - Win in Life Academy](https://wininlifeacademy.com/ai-jobs-for-freshers-in-india)"
}
```

Note: the response text is trimmed here; the full text was returned by the server.

What I checked: I checked that an empty skills array gave a beginner friendly Python first plan.

Screenshot: [screenshots/03-ai-engineer-no-ai-skills.png](screenshots/03-ai-engineer-no-ai-skills.png)

## 04. different location, weeksAvailable

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"Germany","weeksAvailable":6}'
```

HTTP status: **200**

```json
{
  "response": "### 1. Current Market Requirements (Grounded in Search Evidence)\nRecent job listings for Junior Backend Developers in Germany (retrieved from platforms like StepStone, Indeed, and specialized German tech job boards) highlight the following core stack and expectations:\n* **Core Languages & Frameworks:** Strong proficiency in **Node.js** and **JavaScript**, with an escalating industry demand for **TypeScript** as a strict requirement or major differentiator for enterprise roles. **Express.js** remains a foundational micro-framework, alongside emerging traction for NestJS.\n* **APIs & Data Layers:** Solid command over designing, implementing, and consuming **RESTful APIs** (and basic HTTP/JSON handling). Familiarity with both NoSQL databases (like **MongoDB**) and relational alternatives (such as PostgreSQL) is frequently expected.\n* **Tooling & Engineering Practices:** Daily usage of **Git** for version control, code reviews, and collaborative workflows. Basic containerization experience with **Docker** and exposure to cloud/CI-CD pipelines (AWS, GitHub Actions) are heavily valued as strong \"nice-to-haves\" that separate junior candidates from entry-level applicants.\n\n---\n\n### 2. Existing Strengths\nBased on your candidate profile (`JavaScript`, `Node.js`, `Express`, `MongoDB`), you already possess a robust baseline for the modern JavaScript/MERN backend ecosystem:\n* You understand asynchronous programming paradigms in Node.js (Event Loop, callbacks, Promises, async/await).\n* You can spin up an HTTP server and configure routing and middleware using Express.js.\n* You know how to model unstructured or semi-structured data using MongoDB and query it programmatically via Mongoose or the native driver.\n\n---\n\n### 3. Skill Gaps and Priorities (High to Low Impact)\nTo align your profile with current German market standards over the next 6 weeks, your priorities are ordered from highest to lowest impact:\n1. **TypeScript (High Impact):** Transitioning vanilla JavaScript codebases to typed TypeScript is standard across almost all mid-to-senior and junior job openings in Germany.\n2. **REST API Best Practices & Error Handling (High Impact):** Moving beyond basic CRUD routes to implement robust input validation (e.g., Zod/Joi), centralized error middleware, status codes, and security headers.\n3. **Git & GitHub Professional Workflow (Medium-High Impact):** Branching strategies, pull requests, conventional commits, and collaborative code habits.\n4. **Unit & Integration Testing (Medium Impact):** Writing automated tests (using Jest or Supertest) to prove code quality.\n5. **Docker Containerization (Lower-Medium Impact):** Packaging your Node.js application and MongoDB database into a containerized development environment via Docker Compose.\n\n---\n\n### 4. Learning Roadmap (6-Week Plan)\nThis week-by-week curriculum bridges your exact gaps against German market expectations:\n\n* **Week 1: TypeScript Fundamentals & Integration**\n  * *Goals:* Master basic types, interfaces, type aliases, generics, and strict compiler options (`tsconfig.json`).\n  * *Action:* Convert a basic Express routing file from `.js` to `.ts` and configure `ts-node-dev` for live reloading during development.\n* **Week 2: Advanced Express.js & Robust REST Architecture**\n  * *Goals:* Implement structured MVC/service-layer patterns, payload validation (using `Zod`), and clean error-handling middleware.\n  * *Action:* Build a fully typed authentication flow (JWT-based secure cookie/bearer token handling) with proper status codes and validation.\n* **Week 3: Database Modeling & Advanced MongoDB**\n  * *Goals:* Optimize Mongoose schemas, handle data relationships (embedding vs. referencing), indexing, and pagination.\n  * *Action:* Implement aggregate pipelines and query optimizations for a complex resource entity in your backend application.\n* **Week 4: Automated Testing (Jest & Supertest)**\n  * *Goals:* Learn TDD principles, write unit tests for utility services, and integration test your Express API endpoints.\n  * *Action:* Achieve minimum test coverage on your core CRUD routes using an in-memory MongoDB server (`mongodb-memory-server`).\n* **Week 5: Git Workflows & Docker Containerization**\n  * *Goals:* Practice professional Git workflows (feature branches, meaningful commit messages) and containerize your application stack.\n  * *Action:* Write a `Dockerfile` for your Node.js app and orchestrate it together with MongoDB using `docker-compose.yml`.\n* **Week 6: Capstone Project Assembly & Portfolio Polish**\n  * *Goals:* Tie all concepts together into a production-ready repository, document the README with setup instructions, environment variables, and API endpoint documentation.\n  * *Action:* Deploy a live demo or ensure the GitHub repository is immaculate and ready to share with recruiters in Germany.\n\n---\n\n### 5. Project Recommendations\nBuild and polish the following portfolio project to prove your readiness for the German market:\n* **Project Name:** *TaskFlow API (Enterprise-grade Task & Project Management Backend)*\n* **Tech Stack:** TypeScript, Node.js, Express, MongoDB (Mongoose), Zod, Jest, Docker.\n* **Key Features to Implement:**\n  * Strict TypeScript architecture with clean separation of controllers, services, and data access layers.\n  * Secure user registration and role-based access control (Admin / Member) using JWT and hashed passwords (`bcrypt`).\n  * Comprehensive input validation using Zod and centralized error handling middleware.\n  * Pagination, filtering, and sorting parameters on list endpoints.\n  * Automated integration test suite covering at least 70% of the API endpoints.\n  * Fully containerized setup via `docker-compose up` so reviewers can launch the app instantly.\n\n---\n\n### 6. Relevant Source URLs\n* [Devjobsscanner - MongoDB Developer Jobs in Germany](https://www.devjobsscanner.com/mongodb-developer-jobs-in-germany)\n* [Glassdoor - Junior Backend Developer Jobs in Germany](https://www.glassdoor.de/Job/germany-junior-backend-developer-jobs-SRCH_IL.0,7_IN96_KO8,32.htm)\n* [StepStone - Junior Backend Developer Jobs in Berlin](https://www.stepstone.de/jobs/junior-backend-developer/in-berlin)\n* [Jobtensor - Junior Cloud Developer / Node.js Jobs](https://jobtensor.com/Junior-Cloud-Developer-Node-js-Jobs?lang=en)\n* [Indeed Germany - Junior Backend Developer Node.js Jobs](https://de.indeed.com/q-junior-backend-developer-node-js-jobs.html)\n* [DEVjobs.de - Junior Node.js Jobs in Germany](https://en.devjobs.de/jobs/junior-job-level-node-js)"
}
```

Note: the response text is trimmed here; the full text was returned by the server.

What I checked: I checked that the Germany research mentions TypeScript and Docker and that weeksAvailable=6 produced a six week roadmap.

Screenshot: [screenshots/04-different-location-weeksavailable.png](screenshots/04-different-location-weeksavailable.png)

## 05. missing target role (400)

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
```

HTTP status: **400**

```json
{
  "error": "targetRole must be a non-empty string",
  "field": "targetRole"
}
```

What I checked: I checked that a missing targetRole gets a 400 with the field name and the agent is not called.

Screenshot: [screenshots/05-missing-target-role-400.png](screenshots/05-missing-target-role-400.png)

## 06. currentSkills not array (400)

```bash
curl -s -X POST http://localhost:7103/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":"Node.js","experienceLevel":"Fresher","location":"India"}'
```

HTTP status: **400**

```json
{
  "error": "currentSkills must be an array of strings",
  "field": "currentSkills"
}
```

What I checked: I checked that a string instead of an array for currentSkills gets a 400.

Screenshot: [screenshots/06-currentskills-not-array-400.png](screenshots/06-currentskills-not-array-400.png)

## Server log: tool execution

The four successful requests above each produced one "tools executed: tavily_search" line, so the agent really called Tavily before answering. The two 400 requests never reached the agent and logged nothing.

Screenshot: [screenshots/tool-log.png](screenshots/tool-log.png)
