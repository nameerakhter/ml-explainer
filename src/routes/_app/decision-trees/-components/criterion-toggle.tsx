import { Button } from '@/components/ui/button'
import type { Criterion } from '@/lib/ml/trees'

type CriterionToggleProps = {
  value: Criterion
  onChange: (value: Criterion) => void
}

/** Switch between Gini impurity and entropy. */
export function CriterionToggle({ value, onChange }: CriterionToggleProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Mix score">
      <span className="text-muted-foreground">Mix score:</span>
      <Button size="sm" variant={value === 'gini' ? 'default' : 'outline'} aria-pressed={value === 'gini'} onClick={() => onChange('gini')}>
        Gini
      </Button>
      <Button size="sm" variant={value === 'entropy' ? 'default' : 'outline'} aria-pressed={value === 'entropy'} onClick={() => onChange('entropy')}>
        Entropy
      </Button>
    </div>
  )
}
