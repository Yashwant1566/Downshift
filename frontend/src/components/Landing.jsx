import { ArrowRight, LockKeyhole } from 'lucide-react'
import openai from '@lobehub/icons-static-svg/icons/openai.svg'
import anthropic from '@lobehub/icons-static-svg/icons/anthropic.svg'
import gemini from '@lobehub/icons-static-svg/icons/gemini.svg'
import mistral from '@lobehub/icons-static-svg/icons/mistral.svg'
import deepseek from '@lobehub/icons-static-svg/icons/deepseek.svg'
import together from '@lobehub/icons-static-svg/icons/together.svg'
import { evaluateWorkload, example, providers, stackRows } from '../lib/estimates.js'
import { CostStack } from './CostStack.jsx'

const marks = { openai, anthropic, google: gemini, mistral, deepseek, together }
const { plan } = evaluateWorkload(example)

export function Landing() {
  return (
    <div className="shell landing">
      <div className="hero">
        <section className="intro">
          <p className="eyebrow">LLM cost optimizer</p>
          <h1>Spend less<br />on <span>LLMs.<svg aria-hidden="true" viewBox="0 0 255 20" fill="none" preserveAspectRatio="none">
            <path d="M3 14C61 3 167 -2 250 9Q255 10 251 13C159 8 71 12 6 20Q-2 21 3 14Z" fill="var(--color-amber)" />
          </svg></span></h1>
          <p className="lead">See how much you could save with smarter model choices, routing, caching, and batching.</p>
          <a href="#workloads" className="primary start">Analyze my workload <ArrowRight size={21} /></a>
          <p className="privacy"><LockKeyhole size={15} /> No sign-up. Your data stays in your browser.</p>
        </section>
        {plan ? <CostStack variant="example" rows={stackRows([plan])} /> : <p>Example pricing unavailable.</p>}
      </div>
      <section className="providers" aria-labelledby="providers-title">
        <h2 id="providers-title">Supported providers</h2>
        <ul>
          {Object.entries(marks).map(([provider, icon]) => (
            <li key={provider}><img src={icon} alt="" width="30" height="30" />{providers[provider]}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
