# Mini-Twitter REST API (CSE343 – Lab 8 Task)

An Express.js server that implements the mini-twitter REST API designed in Lab 7.
Data is stored in plain JavaScript arrays (in memory), so it resets when the server restarts.

## Run

```bash
npm install
npm start        # http://localhost:3000
npm test         # runs every endpoint and checks the responses
```

## Endpoints

| Method | Path                   | Body                                | Success | Description           |
|--------|------------------------|-------------------------------------|---------|-----------------------|
| GET    | `/posts`               | –                                   | 200     | Read all posts        |
| GET    | `/posts/:id`           | –                                   | 200     | Read one post         |
| POST   | `/posts`               | `{ "title": "...", "content": "..." }` | 201  | Upload a post         |
| PUT    | `/posts/:id`           | `{ "title"?: "...", "content"?: "..." }` | 200 | Edit a post          |
| DELETE | `/posts/:id`           | –                                   | 204     | Delete a post (and its comments) |
| GET    | `/posts/:id/comments`  | –                                   | 200     | Read a post's comments |
| POST   | `/posts/:id/comments`  | `{ "comment": "..." }`              | 201     | Add a comment to a post |

Errors: `400` for missing fields or invalid JSON, `404` for unknown posts or routes.

`name` is accepted as an alias for `title` (and returned on every post), so the Lab 7 React
frontend works against this server by setting its API URL to `http://localhost:3000`.

## Example

```bash
curl -X POST http://localhost:3000/posts -H "Content-Type: application/json" \
     -d '{"title":"Hello","content":"My first post"}'
curl http://localhost:3000/posts
```
