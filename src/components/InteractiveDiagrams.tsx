
import React, { useState } from 'react';
import { Settings, Droplet, Wrench, AlertCircle } from 'lucide-react';

const InteractiveDiagrams: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);

  const components = [
    {
      id: 'engine',
      name: 'Milwaukee-Eight Engine',
      torqueSpecs: '95-105 ft-lbs (head bolts)',
      fluidCapacity: '4.0 quarts (oil)',
      icon: Settings,
      description: 'Main powerplant with detailed specifications'
    },
    {
      id: 'transmission',
      name: 'Transmission',
      torqueSpecs: '14-21 ft-lbs (drain plug)',
      fluidCapacity: '1.0 quart (primary)',
      icon: Wrench,
      description: 'Primary drive and transmission assembly'
    },
    {
      id: 'brake-system',
      name: 'Brake System',
      torqueSpecs: '25-30 ft-lbs (caliper bolts)',
      fluidCapacity: 'DOT 4 brake fluid',
      icon: AlertCircle,
      description: 'Front and rear brake assemblies'
    },
    {
      id: 'cooling',
      name: 'Cooling System',
      torqueSpecs: '15-20 ft-lbs (thermostat)',
      fluidCapacity: '2.8 quarts (coolant)',
      icon: Droplet,
      description: 'Engine cooling and radiator system'
    }
  ];

  return (
    <section className="py-16 blueprint-overlay">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-harley-chrome mb-4">
            Interactive Diagrams
          </h2>
          <p className="text-lg text-muted-foreground">
            Click on components to view detailed specifications
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 mb-12">
          {components.map((component, index) => (
            <div
              key={component.id}
              className={`technical-callout cursor-pointer transition-all duration-300 hover:border-harley-orange/60 animate-slide-up ${
                selectedComponent === component.id ? 'border-harley-orange bg-harley-steel/30' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => setSelectedComponent(selectedComponent === component.id ? null : component.id)}
            >
              <div className="flex items-start space-x-4">
                <div className="bg-harley-orange/20 p-3 rounded-lg">
                  <component.icon className="w-6 h-6 text-harley-orange" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-harley-chrome mb-2">
                    {component.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {component.description}
                  </p>
                  
                  {selectedComponent === component.id && (
                    <div className="space-y-3 animate-slide-up">
                      <div className="border-t border-harley-orange/20 pt-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-bold text-harley-orange mb-1">Torque Specification</h4>
                            <p className="text-sm text-harley-chrome">{component.torqueSpecs}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-harley-orange mb-1">Fluid Capacity</h4>
                            <p className="text-sm text-harley-chrome">{component.fluidCapacity}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <div className="technical-callout inline-block">
            <p className="text-sm text-harley-chrome">
              <strong className="text-harley-orange">Note:</strong> Always refer to your specific model year service manual for exact specifications. 
              Torque values shown are general guidelines for M8 engines.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveDiagrams;
