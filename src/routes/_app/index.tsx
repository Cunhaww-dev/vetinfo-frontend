import { createFileRoute } from '@tanstack/react-router'
import { WelcomeBanner } from '@/components/layout/welcome-banner'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="animate-fade-up">
      <WelcomeBanner />
    </div>
  )
}
