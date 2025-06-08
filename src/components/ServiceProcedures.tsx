
import React, { useState } from 'react';
import { Play, Book, AlertTriangle, CheckCircle } from 'lucide-react';

const ServiceProcedures: React.FC = () => {
  const [selectedProcedure, setSelectedProcedure] = useState<string | null>(null);

  const procedures = [
    {
      id: 'oil-change',
      title: 'Engine Oil Change',
      duration: '30 minutes',
      difficulty: 'Basic',
      steps: [
        'Warm engine to operating temperature',
        'Position drain pan under drain plug',
        'Remove drain plug (14-21 ft-lbs torque spec)',
        'Replace oil filter',
        'Reinstall drain plug with new gasket',
        'Add 4.0 quarts of recommended oil',
        'Check oil level and run engine'
      ],
      tools: ['Socket wrench set', 'Oil filter wrench', 'Drain pan', 'Funnel'],
      safety: 'Always wear safety glasses and let engine cool before starting'
    },
    {
      id: 'brake-pads',
      title: 'Brake Pad Replacement',
      duration: '45 minutes',
      difficulty: 'Intermediate',
      steps: [
        'Remove wheel and brake caliper',
        'Inspect brake rotor for damage',
        'Remove old brake pads',
        'Compress caliper piston',
        'Install new brake pads',
        'Reinstall caliper (25-30 ft-lbs)',
        'Pump brake lever to seat pads'
      ],
      tools: ['Socket set', 'C-clamp', 'Brake fluid', 'Torque wrench'],
      safety: 'Never compress piston without opening bleeder valve'
    },
    {
      id: 'air-filter',
      title: 'Air Filter Service',
      duration: '15 minutes',
      difficulty: 'Basic',
      steps: [
        'Remove air cleaner cover',
        'Remove filter element',
        'Clean filter housing',
        'Inspect filter element',
        'Install new or cleaned filter',
        'Reinstall cover and secure'
      ],
      tools: ['Basic hand tools', 'Compressed air', 'Filter cleaner'],
      safety: 'Ensure engine is cool before servicing'
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Basic': return 'text-green-400';
      case 'Intermediate': return 'text-yellow-400';
      case 'Advanced': return 'text-red-400';
      default: return 'text-harley-chrome';
    }
  };

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-harley-chrome mb-4">
            Service Procedures
          </h2>
          <p className="text-lg text-muted-foreground">
            Step-by-step maintenance procedures for M8 models
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {procedures.map((procedure, index) => (
            <div
              key={procedure.id}
              className="technical-callout cursor-pointer hover:border-harley-orange/60 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => setSelectedProcedure(selectedProcedure === procedure.id ? null : procedure.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-harley-chrome">{procedure.title}</h3>
                <Play className="w-5 h-5 text-harley-orange" />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <p className="text-harley-chrome font-medium">{procedure.duration}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Difficulty:</span>
                  <p className={`font-medium ${getDifficultyColor(procedure.difficulty)}`}>
                    {procedure.difficulty}
                  </p>
                </div>
              </div>

              {selectedProcedure === procedure.id && (
                <div className="space-y-4 animate-slide-up">
                  <div className="border-t border-harley-orange/20 pt-4">
                    <h4 className="text-sm font-bold text-harley-orange mb-2 flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Safety Note
                    </h4>
                    <p className="text-sm text-yellow-400 mb-4">{procedure.safety}</p>

                    <h4 className="text-sm font-bold text-harley-orange mb-2 flex items-center">
                      <Book className="w-4 h-4 mr-1" />
                      Required Tools
                    </h4>
                    <ul className="text-sm text-harley-chrome mb-4 space-y-1">
                      {procedure.tools.map((tool, idx) => (
                        <li key={idx} className="flex items-center">
                          <CheckCircle className="w-3 h-3 text-green-400 mr-2" />
                          {tool}
                        </li>
                      ))}
                    </ul>

                    <h4 className="text-sm font-bold text-harley-orange mb-2">Procedure Steps</h4>
                    <ol className="text-sm text-harley-chrome space-y-2">
                      {procedure.steps.map((step, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="bg-harley-orange text-harley-carbon rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-3 mt-0.5 flex-shrink-0">
                            {idx + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>

                    <div className="mt-4 p-3 bg-harley-orange/10 rounded-md">
                      <p className="text-xs text-harley-orange">
                        📹 Video tutorial and detailed illustrations available in full version
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServiceProcedures;
