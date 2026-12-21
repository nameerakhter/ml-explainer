import { ExplainerDiagram } from '@/components/ml-explainer'

const RECIPES = [
  { raw: 'speed = 60', made: 'speed² = 3,600', why: 'lets a line bend into a U' },
  { raw: 'width = 10 m, depth = 12 m', made: 'area = 120 m²', why: 'price depends on area, not on width alone' },
  { raw: 'date = 2026-12-19', made: 'is_weekend = 1', why: 'shops sell more on weekends' },
  { raw: 'income = 250,000', made: 'log(income) ≈ 12.4', why: 'squashes huge values so a few rich people do not dominate' },
]

/** Static table: raw columns on the left, engineered features on the right. */
export default function FeatureRecipes() {
  return (
    <ExplainerDiagram
      title="Feature engineering: make new columns from old ones"
      caption="The model stays a plain weighted sum. Only its inputs change."
    >
      <div className="min-w-0 overflow-x-auto">
        <table className="w-full min-w-120 text-left text-sm">
          <thead>
            <tr className="text-muted-foreground border-border border-b text-xs">
              <th scope="col" className="py-2 pr-3 font-medium">You have</th>
              <th scope="col" className="py-2 pr-3 font-medium">You add</th>
              <th scope="col" className="py-2 font-medium">Why it helps</th>
            </tr>
          </thead>
          <tbody>
            {RECIPES.map((recipe) => (
              <tr key={recipe.made} className="border-border border-b last:border-0">
                <td className="py-2 pr-3 font-mono text-xs">{recipe.raw}</td>
                <td className="text-ml-accent py-2 pr-3 font-mono text-xs font-semibold">{recipe.made}</td>
                <td className="text-muted-foreground py-2">{recipe.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ExplainerDiagram>
  )
}
