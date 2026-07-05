import { createFileRoute, Link } from '@tanstack/react-router'
import { BrainCircuitIcon, LineChartIcon, SigmaIcon, TrendingUpIcon } from 'lucide-react'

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

const TOPICS = [
  {
    title: 'Linear Regression',
    description:
      'Continuous prediction with the best-fit line, mean squared error, the normal equation, and R².',
    href: '/linear-regression',
    icon: TrendingUpIcon,
    color: 'from-chart-3/20 to-chart-4/10',
  },
  {
    title: 'Logistic Regression',
    description:
      'Binary classification with probabilities, the sigmoid function, log loss, and gradient descent.',
    href: '/logistic-regression',
    icon: LineChartIcon,
    color: 'from-chart-1/20 to-primary/10',
  },
  {
    title: 'Support Vector Machines',
    description:
      'Maximum-margin classifiers, support vectors, soft margin, hinge loss, and the kernel trick.',
    href: '/support-vector-machines',
    icon: SigmaIcon,
    color: 'from-chart-2/20 to-chart-3/10',
  },
] as const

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

      <div className="grid gap-4 md:grid-cols-2">
        {TOPICS.map((topic) => (
          <Link
            key={topic.href}
            to={topic.href}
            className="group border-border bg-card hover:border-primary/40 block rounded-xl border p-6 transition-colors"
          >
            <div
              className={`mb-4 flex size-12 items-center justify-center rounded-lg bg-linear-to-br ${topic.color}`}
            >
              <topic.icon className="text-primary size-6" />
            </div>
            <h3 className="text-foreground group-hover:text-primary mb-2 text-lg font-semibold transition-colors">
              {topic.title}
            </h3>
            <p className="text-muted-foreground text-sm/relaxed ">
              {topic.description}
            </p>
            <span className="text-primary mt-4 inline-block text-sm font-medium">
              Read explainer →
            </span>
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}
