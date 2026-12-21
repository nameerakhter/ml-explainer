import { ArrowRight } from 'lucide-react'

import { ExplainerDiagram } from '@/components/ml-explainer'

function Box({ children, tone = 'plain' }: React.PropsWithChildren<{ tone?: 'plain' | 'out' }>) {
  return (
    <span
      className={
        tone === 'out'
          ? 'border-primary bg-primary/10 text-foreground rounded-lg border px-3 py-2 text-center text-sm font-semibold'
          : 'border-border bg-muted/50 text-foreground rounded-lg border px-3 py-2 text-center text-sm'
      }
    >
      {children}
    </span>
  )
}

function Row({ title, inputs, output }: { title: string; inputs: string[]; output: string }) {
  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">{title}</p>
      <div className="flex flex-wrap items-center gap-2">
        {inputs.map((input, index) => (
          <span key={input} className="flex items-center gap-2">
            {index > 0 ? <span className="text-muted-foreground">+</span> : null}
            <Box>{input}</Box>
          </span>
        ))}
        <ArrowRight aria-hidden className="text-muted-foreground size-4" />
        <Box tone="out">{output}</Box>
      </div>
    </div>
  )
}

export default function TwoWaysDiagram() {
  return (
    <ExplainerDiagram
      title="Two ways to make a computer do a job"
      caption="Machine learning flips the arrow: you give answers, the computer finds the rule."
    >
      <div className="grid gap-6">
        <Row title="Normal programming" inputs={['Rule you write', 'New day’s weather']} output="Answer" />
        <Row title="Machine learning" inputs={['Past days’ weather', 'Past days’ sales']} output="Rule (a model)" />
      </div>
    </ExplainerDiagram>
  )
}
