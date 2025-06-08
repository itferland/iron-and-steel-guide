
import React from 'react';
import { Wrench, Zap, Settings } from 'lucide-react';

const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center blueprint-overlay">
      <div className="absolute inset-0 bg-gradient-to-br from-harley-carbon via-background to-harley-steel opacity-90"></div>
      
      <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="w-24 h-24 bg-harley-orange rounded-full flex items-center justify-center animate-gear-rotate">
              <Wrench className="w-12 h-12 text-harley-carbon" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-harley-orange rounded-full animate-spark">
              <Zap className="w-4 h-4 text-harley-carbon ml-1 mt-1" />
            </div>
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-6 text-harley-chrome animate-slide-up">
          HD Service Hub
        </h1>
        
        <p className="text-xl md:text-2xl text-harley-chrome/80 mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          Technical Documentation & Diagnostics
        </p>
        
        <div className="text-lg text-muted-foreground mb-12 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <p className="italic">
            "Precision engineered for the craftsman who demands excellence"
          </p>
          <p className="text-sm mt-2 text-harley-orange">
            — American craftsmanship meets modern technology
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {[
            { title: 'M8 & Newer Models', desc: 'Comprehensive coverage for modern Harleys' },
            { title: 'Interactive Diagrams', desc: 'Visual torque specs & fluid capacities' },
            { title: 'AI-Powered Diagnostics', desc: 'Smart DTC analysis & solutions' }
          ].map((feature, index) => (
            <div
              key={index}
              className="technical-callout animate-slide-up"
              style={{ animationDelay: `${0.6 + index * 0.2}s` }}
            >
              <h3 className="font-playfair text-lg font-bold text-harley-orange mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-harley-chrome/70">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
