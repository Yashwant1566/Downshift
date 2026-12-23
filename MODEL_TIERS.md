# Model tiers

This first catalog uses three labels: `frontier`, `mid`, and `small`. A placement records the vendor's stated positioning or use-case description for that model; it is not a benchmark score or a guarantee that one provider will outperform another. Every non-TODO task placement in `shared/model-catalog.js` carries its own official source URL.

Task keys match the workload form: chat, classification/extraction, summarization, code generation, RAG/Q&A, and agentic/multi-step. A missing task entry means the current sources did not give enough use-case evidence to include that model for that task. Only models with both verified prices and a placement for the task can be recommended.

| Provider | Model | Tier | Task types with a placement | Placement source |
| --- | --- | --- | --- | --- |
| OpenAI | GPT-6.3 Astra | Frontier | All six task types | [Astra model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| OpenAI | GPT-6.2 Sol | Mid | All six task types | [Sol model page](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| OpenAI | GPT-6 Luna | Small | Chat, classification/extraction, summarization | [Luna model page](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Anthropic | Claude Fable 5.2 | Frontier | All six task types | [Choosing a Claude model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) |
| Anthropic | Claude Sonnet 5.6 | Mid | All six task types | [Choosing a Claude model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) |
| Anthropic | Claude Haiku 5.5 | Small | Chat, classification/extraction, summarization | [Choosing a Claude model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) |
| Google Gemini | Gemini 4 Carbon | Frontier | All six task types | [Gemini API model descriptions and pricing](https://aistudio.google.com/docs/pricing#gemini-4-carbon) |
| Google Gemini | Gemini 4 Hydrogen | Mid | All six task types | [Gemini API model descriptions and pricing](https://aistudio.google.com/docs/pricing#gemini-4-hydrogen) |
| Google Gemini | Gemini 3.5 Flash-Lite | Small | Chat, classification/extraction, summarization | [Gemini API model descriptions and pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) |
| Mistral | Mistral Large 4 | Frontier | All six task types | [Mistral Large 4 model page](https://docs.mistral.ai/models/mistral-large-4-0) |
| Mistral | Mistral Small 4 | Mid | All six task types | [Mistral Small 4 model page](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Mistral | Ministral 3 (3B) | Small | Chat, classification/extraction, summarization | [Ministral 3 (3B) model page](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek | DeepSeek V4 Pro | Frontier | All six task types | [DeepSeek model details](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek | DeepSeek V4.1 Flash | Mid | All six task types | [DeepSeek model details](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek | Small-tier API model | TODO | No placement | [Official API catalog currently lists two models](https://api-docs.deepseek.com/quick_start/pricing/) |
| Together AI | Kimi K3.1 Pro | Frontier | All six task types | [Together recommended models](https://docs.together.ai/docs/inference/recommended-models) |
| Together AI | DeepSeek V4.1 Flash 1017 | Mid | All six task types | [Together recommended models](https://docs.together.ai/docs/inference/recommended-models) |
| Together AI | Qwen3.5 9B | Small | Chat, classification/extraction, summarization | [Together recommended models](https://docs.together.ai/docs/inference/recommended-models) |

## Recommendation rules

- `frontier` quality only considers frontier placements.
- `good_enough` considers mid and frontier placements.
- `cheapest_that_works` considers all placements with verified prices.
- Downgrade recommendations stay within the selected provider and only switch when a lower-cost model meets the requested tier. Otherwise, the current model remains selected. This keeps a model downgrade separate from a provider migration.
- Routing assumes 50% of eligible traffic is easy enough to run on the cheapest small-tier model from the same provider; it leaves the other 50% on the primary model. It runs only when the quality requirement is not `frontier`, and only for tasks with a small-tier placement. This is an explicit planning assumption, not a measured workload fact.
