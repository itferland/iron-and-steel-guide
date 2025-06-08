
import React, { useState } from 'react';
import { Play, Book, AlertTriangle, CheckCircle, Star } from 'lucide-react';

const ServiceProcedures: React.FC = () => {
  const [selectedProcedure, setSelectedProcedure] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<string>('maintenance');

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

  const stagedUpgrades = {
    'stage-1': [
      {
        id: 'stage-1-intake',
        title: 'Stage 1: High-Flow Air Cleaner',
        duration: '60 minutes',
        difficulty: 'Basic',
        steps: [
          'Remove stock air cleaner assembly',
          'Install high-flow air cleaner backing plate',
          'Mount new filter element',
          'Connect breather line to new fitting',
          'Install outer cover and secure',
          'Check for proper seal and clearance'
        ],
        tools: ['Basic hand tools', 'Torque wrench'],
        safety: 'Ensure engine is completely cool before starting',
        performance: '+5-8 HP, improved throttle response'
      },
      {
        id: 'stage-1-exhaust',
        title: 'Stage 1: Slip-On Exhaust',
        duration: '45 minutes',
        difficulty: 'Basic',
        steps: [
          'Remove stock mufflers',
          'Clean exhaust header pipes',
          'Install new slip-on mufflers with clamps',
          'Tighten to 25-30 ft-lbs',
          'Check alignment and clearance',
          'Start engine and check for leaks'
        ],
        tools: ['Socket set', 'Torque wrench', 'Anti-seize compound'],
        safety: 'Allow exhaust system to cool completely',
        performance: '+3-5 HP, enhanced sound'
      }
    ],
    'stage-2': [
      {
        id: 'stage-2-cam',
        title: 'Stage 2: Performance Cam Install',
        duration: '4-6 hours',
        difficulty: 'Advanced',
        steps: [
          'Remove fuel tank and console',
          'Remove rocker covers and pushrods',
          'Remove timing cover and old cam',
          'Install new cam with proper timing',
          'Replace all gaskets and seals',
          'Reassemble with torque specs',
          'Prime oil system and check timing'
        ],
        tools: ['Complete socket set', 'Torque wrench', 'Timing light', 'Oil pump primer'],
        safety: 'Professional installation recommended',
        performance: '+15-20 HP, aggressive idle'
      },
      {
        id: 'stage-2-heads',
        title: 'Stage 2: CNC Ported Heads',
        duration: '6-8 hours',
        difficulty: 'Advanced',
        steps: [
          'Remove intake manifold and exhaust',
          'Remove cylinder heads completely',
          'Install ported heads with new gaskets',
          'Torque head bolts to specification',
          'Install performance valve springs',
          'Reassemble intake and exhaust systems',
          'Perform compression test'
        ],
        tools: ['Engine hoist', 'Torque wrench', 'Compression tester'],
        safety: 'Engine rebuild experience required',
        performance: '+25-30 HP, improved flow'
      }
    ],
    'stage-3': [
      {
        id: 'stage-3-big-bore',
        title: 'Stage 3: Big Bore Kit (114" to 124")',
        duration: '8-12 hours',
        difficulty: 'Expert',
        steps: [
          'Complete engine teardown',
          'Machine cases for larger cylinders',
          'Install big bore cylinders and pistons',
          'Balance rotating assembly',
          'Install performance cam and heads',
          'Tune fuel management system',
          'Break-in procedure'
        ],
        tools: ['Complete machine shop', 'Dynamometer', 'Fuel tuner'],
        safety: 'Professional shop installation only',
        performance: '+40-50 HP, significant torque increase'
      }
    ]
  };

  const stageDescriptions = {
    'maintenance': 'Basic maintenance procedures',
    'stage-1': 'Bolt-on performance upgrades (5-15 HP)',
    'stage-2': 'Internal engine modifications (15-30 HP)',
    'stage-3': 'Major engine rebuild (30+ HP)'
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Basic': return 'text-green-400';
      case 'Intermediate': return 'text-yellow-400';
      case 'Advanced': return 'text-red-400';
      case 'Expert': return 'text-purple-400';
      default: return 'text-harley-chrome';
    }
  };

  const currentProcedures = selectedStage === 'maintenance' ? procedures : stagedUpgrades[selectedStage] || [];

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

        {/* Stage Selection Tabs */}
        <div className="flex flex-wrap justify-center mb-8 gap-2">
          {Object.entries(stageDescriptions).map(([stage, description]) => (
            <button
              key={stage}
              onClick={() => {
                setSelectedStage(stage);
                setSelectedProcedure(null);
              }}
              className={`px-4 py-2 rounded-md transition-all duration-300 ${
                selectedStage === stage
                  ? 'bg-harley-orange text-harley-carbon'
                  : 'bg-harley-steel/20 text-harley-chrome hover:bg-harley-orange/20'
              }`}
            >
              <div className="flex items-center space-x-2">
                {stage !== 'maintenance' && <Star className="w-4 h-4" />}
                <span className="font-medium">
                  {stage === 'maintenance' ? 'Maintenance' : stage.replace('-', ' ').toUpperCase()}
                </span>
              </div>
              <div className="text-xs opacity-80">{description}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {currentProcedures.map((procedure, index) => (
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

              {procedure.performance && (
                <div className="mb-4 p-2 bg-harley-orange/10 rounded-md">
                  <span className="text-xs text-harley-orange font-bold">Performance Gain: </span>
                  <span className="text-xs text-harley-chrome">{procedure.performance}</span>
                </div>
              )}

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
