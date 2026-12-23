# Pricing sources

All listed prices are USD per 1 million tokens and were checked on **2026-12-23**. The source URLs are also stored alongside each model in `shared/model-catalog.js`. Only official provider pages are used.

The estimator uses standard text input and output rates. It excludes taxes, currency conversion, provider-specific tool charges, reasoning-token differences that cannot be inferred from the workload, and regional/priority/fast-service premiums. For models with a documented higher-context price tier, the catalog records the input-token ceiling used by this first version.

| Provider | Model and API ID | Standard input / output | Cache read / write | Batch | Source |
| --- | --- | ---: | ---: | ---: | --- |
| OpenAI | GPT-6.3 Astra (`gpt-6.3-astra`) | $8 / $40 | $0.40 / $10 (30-minute write) | $4 / $20; 0.5× | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI | GPT-6.2 Sol (`gpt-6.2-sol`) | $2 / $10 | $0.10 / $2.50 (30-minute write) | $1 / $5; 0.5× | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI | GPT-6 Luna (`gpt-6-luna`) | $0.10 / $0.50 | $0.01 / $0.125 (30-minute write) | $0.05 / $0.25; 0.5× | [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) |
| Anthropic | Claude Fable 5.2 (`claude-fable-5-2`) | $8 / $40 | $0.20 / $10 (5-minute write) | 0.5× | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [Batch API pricing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) |
| Anthropic | Claude Sonnet 5.6 (`claude-sonnet-5-6`) | $2 / $10 | $0.10 / $2.50 (5-minute write) | 0.5× | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [Batch API pricing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) |
| Anthropic | Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 / $0.50 for prompts up to 100k tokens | $0.01 / $0.125 (5-minute write) | 0.5× | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [Batch API pricing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) |
| Google Gemini | Gemini 4 Carbon (`gemini-4-carbon`) | $4 / $20 | $0.20 implicit cache | $2 / $10; 0.5× | [Gemini API pricing](https://aistudio.google.com/docs/pricing#gemini-4-carbon) |
| Google Gemini | Gemini 4 Hydrogen (`gemini-4-hydrogen`) | $1.50 / $7.50 | $0.075 implicit cache | $0.75 / $3.75; 0.5× | [Gemini API pricing](https://aistudio.google.com/docs/pricing#gemini-4-hydrogen) |
| Google Gemini | Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | $0.30 / $2.50 | $0.03 cached input plus $1 per million cached-token hours | $0.15 / $1.25; 0.5× | [Gemini API pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) |
| Mistral | Mistral Large 4 (`mistral-large-4-0`) | $0.70 / $2.10 | $0.07 cached input | 0.5× | [Mistral pricing](https://docs.mistral.ai/inference/pricing), [Mistral batch processing](https://docs.mistral.ai/inference/batch-processing) |
| Mistral | Mistral Small 4 (`mistral-small-2603`) | $0.15 / $0.60 | Not listed | 0.5× | [Mistral pricing](https://docs.mistral.ai/inference/pricing), [Mistral Small 4 model page](https://docs.mistral.ai/models/mistral-small-4-0-26-03), [Mistral batch processing](https://docs.mistral.ai/inference/batch-processing) |
| Mistral | Ministral 3 (3B) (`ministral-3b-latest`) | $0.10 / $0.10 | Not listed | 0.5× | [Mistral pricing](https://docs.mistral.ai/inference/pricing), [Mistral batch processing](https://docs.mistral.ai/inference/batch-processing) |
| DeepSeek | DeepSeek V4 Pro (`deepseek-v4-pro`) | $1.32 / $3.96 at peak | $0.044 cache hit | TODO: no API batch rate listed | [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek | DeepSeek V4.1 Flash (`deepseek-flash`) | $0.30 / $1.20 at peak | $0.006 cache hit | TODO: no API batch rate listed | [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek | Small-tier API model | TODO: no third current API model listed | TODO | TODO | [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| Together AI | Kimi K3.1 Pro (`moonshotai/Kimi-K3.1-Pro`) | $2 / $10 | $0.20 cached input | TODO: no token batch rate listed | [Together serverless models](https://docs.together.ai/docs/serverless/models) |
| Together AI | DeepSeek V4.1 Flash 1017 (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) | $0.30 / $1.20 | $0.006 cached input | TODO: no token batch rate listed | [Together serverless models](https://docs.together.ai/docs/serverless/models) |
| Together AI | Qwen3.5 9B (`Qwen/Qwen3.5-9B`) | $0.17 / $0.25 | Not listed | TODO: no token batch rate listed | [Together serverless models](https://docs.together.ai/docs/serverless/models) |

## Interpretation and TODOs

- OpenAI prices use the Standard, short-context rates and 30-minute prompt-cache writes. Requests above 272,000 input tokens use different price tiers and are rejected by the cost function instead of being silently undercounted.
- Anthropic Haiku 5.5 uses the published rate for prompts up to 100,000 input tokens; the catalog refuses larger requests for this model. Batch and prompt-cache discounts are modeled as stacking, as Anthropic documents.
- Google Gemini prices use the Paid tier. Gemini 4 cache is implicit only. Gemini Flash-Lite's cache storage cost is only included when `cacheStorageTokenHours` is supplied.
- DeepSeek uses peak rates as a conservative time-independent estimate. The official page lists off-peak rates at half the peak rates; no schedule-weighted average is assumed.
- Mistral Large 4, DeepSeek, and Together models publish cached-input rates without a separate cache-write surcharge. The engine prices the initial/miss tokens at the published ordinary input rate and subsequent hits at the cached-input rate; it does not add an unsourced write fee.
- Gemini 4 prices say implicit caching only. The engine prices the first/miss tokens at the ordinary input rate and later cached reads at the listed cached-input rate. Gemini Flash-Lite additionally lists hourly cache-storage pricing.
- A TODO/null batch multiplier means the provider source did not publish a token batch rate that this engine can safely apply. Batch remains a supported pure function and has no modeled saving for those entries.
- The Meterline committed-capacity discount is the existing `20%` product-config scenario input in `shared/product-config.js`, not a provider price or an externally verified offer.
