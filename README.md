# Zinkbad Club Calendar

A TypeScript service that scrapes events from the Zinkbad Club website and serves them as an ICS calendar file.

## Features

- 🎵 Scrapes events from https://www.zinkbad.ch/ in real-time
- 📅 Generates ICS calendar format
- 🔄 Always fetches latest events on each request (no caching)
- 🚀 Deployable to Fly.io
- 📱 RESTful API endpoints

## API Endpoints

- `GET /` - Service information
- `GET /calendar.ics` - Download ICS calendar file (always fresh)
- `GET /events` - Get events as JSON (always fresh)
- `GET /status` - Service status
- `POST /test` - Test scraping functionality
- `GET /health` - Health check

## Local Development

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Build the project:

   ```bash
   pnpm run build
   ```

3. Start the development server:

   ```bash
   pnpm run dev
   ```

4. Access the calendar at: http://localhost:3000/calendar.ics

## Docker Development

1. Build the Docker image:

   ```bash
   pnpm run docker:build
   ```

2. Run the container:

   ```bash
   pnpm run docker:run
   ```

3. Access the calendar at: http://localhost:3000/calendar.ics

## Deployment to Fly.io

1. Install Fly CLI: https://fly.io/docs/hands-on/install-flyctl/

2. Login to Fly.io:

   ```bash
   fly auth login
   ```

3. Deploy:
   ```bash
   pnpm run fly:deploy
   ```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (production/development)

## Event Data Structure

Events are parsed from the HTML and include:

- Date and time
- Event title
- Genre/type
- Ticket URL
- Location (Zinkbad Club, Zürich)

## Real-time Updates

The service fetches the latest events from the Zinkbad website on every request, ensuring you always get the most up-to-date information. No caching or scheduling is used.
