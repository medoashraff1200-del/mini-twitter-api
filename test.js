// End-to-end test of every endpoint. Run with: npm test
const assert = require("node:assert/strict");
const app = require("./server");

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const call = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    console.log(`${method.padEnd(6)} ${path.padEnd(22)} -> ${res.status} ${text}`);
    return { status: res.status, data };
  };

  try {
    let r = await call("GET", "/posts");
    assert.equal(r.status, 200); assert.deepEqual(r.data, []);

    r = await call("POST", "/posts", { title: "Hello", content: "My first post" });
    assert.equal(r.status, 201); assert.equal(r.data.id, 1);

    r = await call("POST", "/posts", { name: "Second", content: "Sent with name, like the Lab 7 frontend" });
    assert.equal(r.status, 201); assert.equal(r.data.title, "Second");

    r = await call("POST", "/posts", { title: "Missing content" });
    assert.equal(r.status, 400);

    r = await call("GET", "/posts");
    assert.equal(r.data.length, 2);

    r = await call("GET", "/posts/1");
    assert.equal(r.status, 200); assert.equal(r.data.title, "Hello");

    r = await call("GET", "/posts/99");
    assert.equal(r.status, 404);

    r = await call("PUT", "/posts/1", { content: "Edited content" });
    assert.equal(r.status, 200); assert.equal(r.data.content, "Edited content"); assert.equal(r.data.title, "Hello");

    r = await call("PUT", "/posts/99", { content: "x" });
    assert.equal(r.status, 404);

    r = await call("POST", "/posts/1/comments", { comment: "Nice post!" });
    assert.equal(r.status, 201); assert.equal(r.data.postId, 1);

    r = await call("POST", "/posts/1/comments", {});
    assert.equal(r.status, 400);

    r = await call("GET", "/posts/1/comments");
    assert.equal(r.data.length, 1);

    r = await call("POST", "/posts/99/comments", { comment: "x" });
    assert.equal(r.status, 404);

    r = await call("DELETE", "/posts/1");
    assert.equal(r.status, 204);

    r = await call("GET", "/posts/1/comments");
    assert.equal(r.status, 404);

    r = await call("GET", "/posts");
    assert.equal(r.data.length, 1);

    console.log("\nAll tests passed ✔");
  } catch (e) {
    console.error("\nTest failed:", e.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
