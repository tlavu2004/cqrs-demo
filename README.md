# CQRS Demo

A small web app for creating posts, liking them, and viewing a feed. The static page renders the feed in the browser using data from an Express API. Each user's feed contains their own most recent posts.

## How it works

```mermaid
flowchart LR
    Web["Browser"] -->|Create, like, delete| Commands["Express commands"]
    Commands -->|Write| Postgres["PostgreSQL"]
    Commands -->|Publish post events| RabbitMQ
    RabbitMQ --> Worker["Projection worker"]
    Worker -->|Update read model| Redis
    Web -->|Get feed or post| Queries["Express queries"]
    Queries -->|Read| Redis
```

The API writes to PostgreSQL and publishes an event. A separate worker handles `PostCreated`, `PostLiked`, and `PostDeleted` events and updates Redis. The API reads the feed and post details from Redis. The worker runs asynchronously, so a successful write can take a moment to show up in the feed.

## Run with Docker Compose

From the repository root, run:

```sh
docker compose up --build --wait
```

Open [http://localhost:3000](http://localhost:3000). Express serves the web page and API from that address. Compose starts the API, worker, PostgreSQL, RabbitMQ, and Redis, and applies [the schema](sql/init.sql) when it creates the database. The default credentials are for local development. Only the web and API port is published, on loopback. Set `WEB_PORT` if port 3000 is already in use.

The stack uses Node.js 24 LTS, PostgreSQL 18, RabbitMQ 4.3, and Redis 8.12. The image tags allow patch updates within those release lines.

```sh
docker compose logs -f api worker
docker compose down
```

Named volumes retain service data after `docker compose down`.

## Run with existing services

Use Node.js 24, npm, and accessible PostgreSQL, RabbitMQ, and Redis instances. Apply [sql/init.sql](sql/init.sql) to the database in `DATABASE_URL`. Then run `npm ci`, copy `.env.example` to `.env`, and replace the sample connection URLs with your own.

Run each command in a separate terminal from the repository root.

```sh
npm start
```

```sh
npm run worker
```

Open `http://localhost:<PORT>` using the port set in `.env`.

## Verify the demo

1. Keep **User ID** at `1`, enter a caption, and click **Post Update**. Click **Load Feed** again if the new post has yet to appear. It should show **0 likes**.
2. Click the like button once. Reload the feed if needed and check that the post has **1 like**.
3. Delete the post, confirm, and click **Load Feed**. After the worker handles the delete event, the post should disappear from the feed.

Watch the worker terminal for `PostCreated`, `PostLiked`, and `PostDeleted`. If a write succeeds but the feed stays stale, check that the worker is running and that both processes use the same RabbitMQ and Redis instances.
