window.posts=[
  {
    "id": "checks",
    "date": "2026-12-17",
    "type": "Project",
    "topic": "Documentation",
    "title": "Ember",
    "parts": [
      "<p>What happens when a setup guide skips step 2? I built Ember to flag gaps like that while the draft is still open.</p>\n<p><a href=\"analyzer.html\"><img src=\"assets/cover.svg\" alt=\"Ember — Documentation analyzer\"></a></p>\n<p><a href=\"analyzer.html\">Try the analyzer →</a> · <a href=\"workspace.html\">Open workspace</a> · <a href=\"docs.html\">Read the manual</a></p>\n"
    ]
  },
  {
    "id": "key",
    "date": "2026-12-17",
    "type": "Thread",
    "topic": "Technical writing",
    "title": "The API key that appeared halfway through setup",
    "parts": [
      "<p>The sample guide in Ember tells you to open a dashboard. Two lines later, it asks for an API key. Where were you supposed to get one?</p>\n",
      "<h3>Put the requirement before the first step</h3>\n<p>I’d move the key into a short prerequisite and link to the service’s instructions for creating one. If only an administrator can issue keys, say that up front.</p>\n",
      "<h3>Give the reader a way to check</h3>\n<p>“Click here” leaves the reader guessing. Name the control and describe what changes after a successful connection. I’d verify both against the actual interface before publishing.</p>\n<p><a href=\"analyzer.html#try-review\">Inspect the sample in Ember</a></p>\n"
    ]
  },
  {
    "id": "unauthorized",
    "date": "2026-12-17",
    "type": "Note",
    "topic": "APIs",
    "title": "A 401 is a clue",
    "parts": [
      "<p>When a write fails, start with the response. Here’s what the Ember API returns when it rejects a token.</p>\n<pre><code class=\"language-json\">{&quot;error&quot;:&quot;Unauthorized&quot;}\n</code></pre>\n<p>Changing the post title won’t help. Check the authorization header first.</p>\n<p><a href=\"samples.html#unauthorized-write\">Read the troubleshooting guide →</a></p>\n"
    ]
  },
  {
    "id": "filter",
    "date": "2026-12-16",
    "type": "Note",
    "topic": "APIs",
    "title": "Documenting a search endpoint",
    "parts": [
      "<p>For a search endpoint, the useful part of the reference is often the smallest example that shows how two filters interact.</p>\n<p><a href=\"samples.html#filter-posts\">See the request and expected response →</a></p>\n"
    ]
  },
  {
    "id": "score",
    "date": "2026-12-16",
    "type": "Article",
    "topic": "Research",
    "title": "What does 100% actually mean?",
    "parts": [
      "<p>A guide can pass every structural check and still send someone to the wrong menu. I wrote about what Ember can measure and where a reviewer still needs to run the procedure.</p>\n<p><a href=\"blog-score.html\">Read the article →</a></p>\n"
    ]
  }
];
