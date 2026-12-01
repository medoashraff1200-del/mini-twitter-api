// Mini-Twitter REST API — CSE343 Web Development, Lab 8 task
// Storage: plain JavaScript arrays/objects (in memory, reset on restart)

const express = require("express");
const app = express();
app.use(express.json());

// Allow the Lab 7 React frontend (Vite dev server) to call this API
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ---------- In-memory storage ----------
const posts = [];    // { id, title, name, content, createdAt, updatedAt }
const comments = []; // { id, postId, comment, createdAt }
let nextPostId = 1;
let nextCommentId = 1;

// ---------- Helpers ----------
const findPost = (id) => posts.find((p) => p.id === Number(id));

// The slides use "title"; the Lab 7 frontend sends/reads "name". Accept both.
const readTitle = (body) => body.title ?? body.name;

// ---------- Posts ----------

// GET /posts -> read all posts
app.get("/posts", (req, res) => {
  res.json(posts);
});

// GET /posts/:id -> read one post
app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

// POST /posts -> upload a post. Body: { "title": "...", "content": "..." }
app.post("/posts", (req, res) => {
  const title = readTitle(req.body);
  const { content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "title and content are required" });
  }
  const now = new Date().toISOString();
  const post = { id: nextPostId++, title, name: title, content, createdAt: now, updatedAt: now };
  console.log(`Adding this new post ${JSON.stringify(post)}`);
  posts.push(post);
  res.status(201).json(post);
});

// PUT /posts/:id -> edit a post. Body: { "title"?: "...", "content"?: "..." }
app.put("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const title = readTitle(req.body);
  const { content } = req.body;
  if (title === undefined && content === undefined) {
    return res.status(400).json({ error: "Provide title and/or content to update" });
  }
  if (title !== undefined) {
    post.title = title;
    post.name = title;
  }
  if (content !== undefined) post.content = content;
  post.updatedAt = new Date().toISOString();
  console.log(`Updated post ${JSON.stringify(post)}`);
  res.json(post);
});

// DELETE /posts/:id -> delete a post (and its comments)
app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });

  const [deleted] = posts.splice(index, 1);
  for (let i = comments.length - 1; i >= 0; i--) {
    if (comments[i].postId === deleted.id) comments.splice(i, 1);
  }
  console.log(`Deleted post ${deleted.id}`);
  res.status(204).end();
});

// ---------- Comments ----------

// GET /posts/:id/comments -> read a post's comments
app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(comments.filter((c) => c.postId === post.id));
});

// POST /posts/:id/comments -> add a comment. Body: { "comment": "..." }
app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { comment } = req.body;
  if (!comment) return res.status(400).json({ error: "comment is required" });

  const newComment = {
    id: nextCommentId++,
    postId: post.id,
    comment,
    createdAt: new Date().toISOString(),
  };
  console.log(`Adding comment ${JSON.stringify(newComment)}`);
  comments.push(newComment);
  res.status(201).json(newComment);
});

// ---------- Fallbacks ----------
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Malformed JSON bodies -> 400 instead of an HTML stack trace
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
