import React from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { BuffrGlassCard } from '@/components/ui/buffr-glass-card';

// Component: PartnerCarousel
// Purpose: Showcase partner employer logos in a subtle glass carousel
// Location: src/components/ui/partner-carousel.tsx

type Partner = { name: string; logoSrc: string };

export const PartnerCarousel: React.FC<{ partners: Partner[] }> = ({ partners }) => (
  <div className="relative">
    <Carousel opts={{ align: 'start', loop: true }} className="w-full">
      <CarouselContent>
        {partners.map((p) => (
          <CarouselItem key={p.name} className="basis-1/2 md:basis-1/4 lg:basis-1/6">
            <BuffrGlassCard inset className="flex items-center justify-center h-24">
              <img src={p.logoSrc} alt={p.name} className="h-10 object-contain opacity-80" />
            </BuffrGlassCard>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="btn btn-sm" />
      <CarouselNext className="btn btn-sm" />
    </Carousel>
  </div>
);


