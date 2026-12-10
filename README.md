# Voyage Planner

A full-stack travel website, organized around a three-tier architecture:

- **Presentation tier:** React + Vite + Bootstrap
- **Application tier:** Spring Boot REST API for authentication, trips, and business rules
- **Data tier:** PostgreSQL
- **Recommendation service:** FastAPI, called by Spring Boot for destination-aware itinerary ideas

## Included experience

- Marketing homepage with popular destination exploration
- User registration and login screens
- Cookie-based account session with server-side trip ownership
- Authenticated trip planner with origin, group budget (INR), dates, and adult and child counts
- Ollama-generated day plans, estimated budget breakdown, suggested stay areas, and local food ideas
- Trip-aware questions answered by the Ollama travel assistant
- Hotel search links for the trip dates; availability and prices are checked on the booking site

## Project layout

```text
frontend/          React and Bootstrap client
backend/           Spring Boot application API
fastapi-service/   FastAPI recommendation microservice
postgres/          Database initialization scripts
docker-compose.yml Full local development stack
```

## Run the complete stack

1. Install Docker Desktop.
2. Copy `.env.example` to `.env` and change `POSTGRES_PASSWORD`.
3. From this folder, run:

   ```bash
   docker compose up --build
   ```

4. Open http://localhost:5173.

The client sends requests to the Spring Boot API at `http://localhost:18080/api`. Spring Boot persists user accounts and trips in PostgreSQL and calls FastAPI at `http://fastapi:8000` for trip insights.

## Set up Ollama for trip planning

Install and start Ollama on the host machine, then download the model in a separate terminal:

```powershell
ollama pull llama3.2
```

The FastAPI container connects to the host at `http://host.docker.internal:11434`, which works with Docker Desktop. To use a different installed model or Ollama server, set `OLLAMA_MODEL` and `OLLAMA_BASE_URL` in the root `.env`, then recreate the service with `docker compose up -d --build fastapi backend`. When running FastAPI directly on the host, its default Ollama URL is `http://localhost:11434`; use that URL rather than the Docker hostname.

Create a trip with a starting city, destination, dates, adult and child counts, and a total group budget in INR, then choose **See trip idea**. Trips require at least one adult and allow up to 20 travelers in total. Days are inclusive of the departure and return dates. The model estimates costs for the entire group; the application sums the categories and compares the total with the budget. Older saved trips may lack a starting city, budget, or adult/child breakdown; these details remain unspecified and the plan will use and disclose assumptions.

The assistant beneath the plan answers questions using that trip's details. Each question is independent; previous questions and answers are not sent to Ollama.

Itinerary details, travel times, accommodation areas and costs are AI-generated estimates, not live data. The hotel buttons open an external search with the destination and dates; there is no booking provider integration or reservation in this app. Check current prices, availability and opening hours before booking. Ollama generation can take several minutes on the first request.

## Run services individually

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:18080/api` in `frontend/.env.local` when connecting to the Docker backend. Use port `8080` when running Spring Boot directly with its default settings.

### Spring Boot API

Start PostgreSQL first, then run:

```bash
cd backend
mvn spring-boot:run
```

### FastAPI

```bash
cd fastapi-service
python -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```

On Windows, activate the virtual environment using `.venv\\Scripts\\Activate.ps1`.

## Demo account

The database is seeded with `hello@voyage.test` / `welcome123` to make the UX immediately explorable. Passwords use BCrypt and trips are scoped to the server-side session. This is a local development starter: before deploying, remove the demo account, configure HTTPS and secure cookies, and add production security controls.
