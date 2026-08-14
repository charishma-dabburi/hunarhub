import MeshBackground from './MeshBackground';
import Container from './Container';
import { cn } from '../../lib/cn';

export default function PageShell({ children, className, containerSize = 'xl', noPadding }) {
  return (
    <div className={cn('relative min-h-screen bg-[#030712] overflow-hidden', className)}>
      <MeshBackground />
      <Container size={containerSize} className={cn('relative z-10', noPadding ? '' : 'py-12 lg:py-16')}>
        {children}
      </Container>
    </div>
  );
}
