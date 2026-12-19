// Исходники схем (mermaid). Рендерятся в SVG для отчёта и в PNG для слайдов.
export const DIAGRAMS = {
  arch: `flowchart LR
  subgraph U["Пользователи"]
    ST["Студент<br/>браузер / PWA / Expo"]
    DN["Деканат<br/>/admin"]
  end
  subgraph GH["GitHub"]
    PG["GitHub Pages<br/>веб-версия Orbis"]
    RP["Репозиторий<br/>ElPsy77/HCI"]
    GA["GitHub Actions<br/>ci · infra · deploy-web · monitor"]
  end
  subgraph VC["Vercel, регион fra1"]
    FN["Функция Node 22<br/>/api/assistant · /api/stats · /healthz"]
  end
  GM["Google Gemini API<br/>gemini-3.5-flash-lite"]
  UR[("Upstash Redis<br/>лимиты, статистика")]
  TF["HCP Terraform<br/>state: shared, dev, prod"]
  ST -- HTTPS --> PG
  DN -- HTTPS --> PG
  ST -- "POST /api/assistant" --> FN
  DN -- "GET /api/stats" --> FN
  FN -- generateContent --> GM
  FN -- "REST /pipeline" --> UR
  RP --> GA
  GA -- "сборка, публикация" --> PG
  GA -- "terraform apply" --> FN
  GA -- "terraform apply" --> UR
  GA <-- "state" --> TF
  GA -- "каждые 30 мин /healthz" --> FN`,

  dfd: `flowchart TB
  S(["Студент"])
  D(["Сотрудник деканата"])
  G(["Gemini API"])
  P1["1. Ведение расписания,<br/>задач, броней"]
  P2["2. Сборка контекста<br/>без ФИО и ID"]
  P3["3. Проверка запроса<br/>и лимитов"]
  P4["4. Генерация ответа<br/>и фильтр утечки"]
  P5["5. Публикация объявлений,<br/>расписания, закрытий"]
  DS1[("D1 Локальное хранилище<br/>устройства")]
  DS2[("D2 Upstash Redis:<br/>счётчики, задержки, токены")]
  S -- "профиль, пары, задачи" --> P1
  P1 <--> DS1
  D -- "объявления, расписание групп" --> P5
  P5 --> DS1
  S -- "вопрос" --> P2
  DS1 -- "пары, задачи, брони, закрытия" --> P2
  P2 -- "вопрос + контекст ≤ 4000 симв." --> P3
  P3 <-- "хеш IP, счётчики" --> DS2
  P3 --> P4
  P4 -- "системный промпт + данные" --> G
  G -- "текст, usageMetadata" --> P4
  P4 -- "статус, задержка, токены" --> DS2
  P4 -- "ответ" --> S
  DS2 -- "/api/stats" --> D`,

  seq: `sequenceDiagram
  autonumber
  participant C as Клиент Orbis
  participant F as Функция Vercel
  participant R as Upstash Redis
  participant G as Gemini API
  C->>F: POST /api/assistant {message, history, context}
  F->>F: проверка Origin, размера, полей
  F->>R: pipeline: INCR окно IP, HINCRBY сутки, EXPIRE
  R-->>F: счётчики
  alt лимит превышен
    F-->>C: 429 + Retry-After
  else в пределах лимита
    F->>F: системный промпт + теги, нейтрализация
    F->>G: generateContent (temperature 0,2, maxOutputTokens 400)
    G-->>F: candidates, usageMetadata
    F->>F: проверка утечки служебной метки
    F->>R: pipeline: HINCRBY статистика, LPUSH задержка
    F-->>C: 200 {answer, model, ms}
  end`,
};
