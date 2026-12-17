2026-12-17 | Note | APIs | A 401 is a clue
When a write fails, start with the response. Here’s what the SiloV API returns when it rejects a token.

```json
{"error":"Unauthorized"}
```

Changing the post title won’t help. Check the authorization header first.

[Read the troubleshooting guide →](samples.html#unauthorized-write)
