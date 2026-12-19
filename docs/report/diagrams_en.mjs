// Diagram sources for the English report (mermaid).
export const DIAGRAMS = {
  arch: `flowchart LR
  subgraph U["Users"]
    ST["Student<br/>browser / PWA / Expo"]
    DN["Dean's office<br/>/admin"]
  end
  subgraph GH["GitHub"]
    PG["GitHub Pages<br/>Orbis web version"]
    RP["Repository<br/>ElPsy77/HCI"]
    GA["GitHub Actions<br/>ci · infra · deploy-web · monitor"]
  end
  subgraph VC["Vercel, region fra1"]
    FN["Node 22 function<br/>/api/assistant · /api/stats · /healthz"]
  end
  GM["Google Gemini API<br/>gemini-3.5-flash-lite"]
  UR[("Upstash Redis<br/>limits, statistics")]
  TF["HCP Terraform<br/>state: shared, dev, prod"]
  ST -- HTTPS --> PG
  DN -- HTTPS --> PG
  ST -- "POST /api/assistant" --> FN
  DN -- "GET /api/stats" --> FN
  FN -- generateContent --> GM
  FN -- "REST /pipeline" --> UR
  RP --> GA
  GA -- "build, publish" --> PG
  GA -- "terraform apply" --> FN
  GA -- "terraform apply" --> UR
  GA <-- "state" --> TF
  GA -- "every 30 min /healthz" --> FN`,

  dfd: `flowchart TB
  S(["Student"])
  D(["Dean's office staff"])
  G(["Gemini API"])
  P1["1. Manage schedule,<br/>tasks, bookings"]
  P2["2. Build context<br/>without name or ID"]
  P3["3. Validate request<br/>and limits"]
  P4["4. Generate answer<br/>and leak filter"]
  P5["5. Publish announcements,<br/>schedules, closures"]
  DS1[("D1 Local device<br/>storage")]
  DS2[("D2 Upstash Redis:<br/>counters, latency, tokens")]
  S -- "profile, classes, tasks" --> P1
  P1 <--> DS1
  D -- "announcements, group schedules" --> P5
  P5 --> DS1
  S -- "question" --> P2
  DS1 -- "classes, tasks, bookings, closures" --> P2
  P2 -- "question + context ≤ 4000 chars" --> P3
  P3 <-- "IP hash, counters" --> DS2
  P3 --> P4
  P4 -- "system prompt + data" --> G
  G -- "text, usageMetadata" --> P4
  P4 -- "status, latency, tokens" --> DS2
  P4 -- "answer" --> S
  DS2 -- "/api/stats" --> D`,

  seq: `sequenceDiagram
  autonumber
  participant C as Orbis client
  participant F as Vercel function
  participant R as Upstash Redis
  participant G as Gemini API
  C->>F: POST /api/assistant {message, history, context}
  F->>F: check Origin, size, fields
  F->>R: pipeline: INCR IP window, HINCRBY day, EXPIRE
  R-->>F: counters
  alt limit exceeded
    F-->>C: 429 + Retry-After
  else within limit
    F->>F: system prompt + tags, neutralisation
    F->>G: generateContent (temperature 0.2, maxOutputTokens 400)
    G-->>F: candidates, usageMetadata
    F->>F: check for canary token leak
    F->>R: pipeline: HINCRBY statistics, LPUSH latency
    F-->>C: 200 {answer, model, ms}
  end`,
};
