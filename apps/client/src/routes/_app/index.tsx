import { createFileRoute } from '@tanstack/react-router'
import { BrainCircuitIcon } from 'lucide-react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbList,
} from '@/components/ui/breadcrumb'
import { PageContainer } from '@/components/ui/page-container'
import { PageHeader } from '@/components/ui/page-header'

export const Route = createFileRoute('/_app/')({
  head: () => ({ meta: [{ title: 'ML Explainer' }] }),
  component: HomePage,
})

function HomePage() {
  return (
    <PageContainer>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Home</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        icon={<BrainCircuitIcon />}
        title="ML Explainer"
        description="Visual, interactive introductions to machine learning algorithms"
      />

      <div className="bg-linear-to-br from-primary/5 via-background to-chart-1/5 border-border rounded-xl border p-6 md:p-8">
        <h2 className="text-foreground mb-2 text-xl font-semibold">
          A Visual Introduction To (Almost) Everything You Should Know
        </h2>
        <p className="text-muted-foreground max-w-2xl text-sm/relaxed ">
          Scroll through each topic to learn the core ideas behind classic ML
          algorithms — with accurate math, interactive charts, and plain-language
          explanations inspired by{' '}
          <a
            href="https://mlu-explain.github.io/linear-regression/"
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            MLU-Explain
          </a>
          .
        </p>
      </div>
    </PageContainer>
  )
}
