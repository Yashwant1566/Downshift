# Unit economics

## Cost model

Downshift plans inference spend in US dollars per million tokens using:

```text
input cost  = input tokens / 1,000,000 * input price
output cost = output tokens / 1,000,000 * output price
```

The example in the product uses 500,000 monthly requests, 2,000 input tokens, 400 output tokens, caching assumptions, and 50% batchable traffic.

## Product economics

The current repository does not include:

- A subscription, usage, or enterprise billing system.
- Infrastructure or support cost inputs.
- Customer acquisition cost or sales compensation.
- Observed customer retention or contract values.

Therefore, there is no defensible revenue, gross-margin, or CAC payback estimate in this version.

## Subscription variables to measure

- Hosting cost per active account.
- Database and authentication cost per account.
- Catalog refresh labor and source review time.
- Support minutes per account.
- Monthly and annual recurring revenue.
- Gross margin after infrastructure and catalog operations.

## Savings KPI

The core savings metric is:

```text
monthly baseline cost - monthly committed-stage cost
```

The app should clearly label modeled savings versus realized savings. It should not present model selection or routing estimates as benchmark guarantees.
