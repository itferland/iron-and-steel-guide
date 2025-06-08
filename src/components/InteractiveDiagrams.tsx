import React, { useState } from 'react';
import { Settings, Droplet, Wrench, AlertCircle, Cog, Gauge, Zap, Thermometer, RotateCcw, Check } from 'lucide-react';

interface BoltSpec {
  id: string;
  position: { x: string; y: string };
  torque: string;
  sequence?: number;
  removed: boolean;
  notes?: string;
}

const InteractiveDiagrams: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'overview' | 'cam-teardown'>('overview');
  const [camBolts, setCamBolts] = useState<BoltSpec[]>([
    { id: 'A', position: { x: '20%', y: '25%' }, torque: '15 ft-lbs Final 24 ft-lbs', removed: false, sequence: 1 },
    { id: 'B', position: { x: '15%', y: '40%' }, torque: '15 ft-lbs Final 24 ft-lbs', removed: false, sequence: 2 },
    { id: 'C', position: { x: '35%', y: '20%' }, torque: '90-120 in/lbs x8', removed: false, sequence: 3 },
    { id: 'D', position: { x: '50%', y: '30%' }, torque: '15 ft-lbs 90-120 in/lbs x4', removed: false, sequence: 4 },
    { id: 'cover-1', position: { x: '70%', y: '25%' }, torque: '25-45 in/lbs', removed: false },
    { id: 'cover-2', position: { x: '75%', y: '40%' }, torque: '90-120 in/lbs x9', removed: false },
    { id: 'lower-1', position: { x: '25%', y: '70%' }, torque: '132-152 in/lbs x4', removed: false },
    { id: 'lower-2', position: { x: '45%', y: '75%' }, torque: '90-120 in/lbs x6', removed: false },
    { id: 'lower-3', position: { x: '65%', y: '70%' }, torque: '132-152 in/lbs', removed: false },
  ]);

  const toggleBoltRemoval = (boltId: string) => {
    setCamBolts(bolts => 
      bolts.map(bolt => 
        bolt.id === boltId 
          ? { ...bolt, removed: !bolt.removed }
          : bolt
      )
    );
  };

  const resetAllBolts = () => {
    setCamBolts(bolts => bolts.map(bolt => ({ ...bolt, removed: false })));
  };

  const components = [
    {
      id: 'engine',
      name: 'Milwaukee-Eight Engine',
      torqueSpecs: '95-105 ft-lbs (head bolts)',
      fluidCapacity: '4.0 quarts (oil)',
      icon: Cog,
      description: 'Main powerplant with detailed specifications',
      position: { x: '40%', y: '30%' },
      details: {
        oilType: '20W-50 Synthetic',
        sparkPlugs: 'NGK DCPR7E',
        compression: '9.7:1',
        displacement: '114 cu in (1868cc)'
      }
    },
    {
      id: 'transmission',
      name: 'Transmission',
      torqueSpecs: '14-21 ft-lbs (drain plug)',
      fluidCapacity: '1.0 quart (primary)',
      icon: Wrench,
      description: 'Primary drive and transmission assembly',
      position: { x: '60%', y: '50%' },
      details: {
        type: '6-Speed Cruise Drive',
        primaryFluid: 'Formula+ Primary Chaincase Lubricant',
        clutch: 'Wet Multi-Plate',
        ratio: '2.94:1 (1st gear)'
      }
    },
    {
      id: 'brake-system',
      name: 'Brake System',
      torqueSpecs: '25-30 ft-lbs (caliper bolts)',
      fluidCapacity: 'DOT 4 brake fluid',
      icon: AlertCircle,
      description: 'Front and rear brake assemblies',
      position: { x: '20%', y: '60%' },
      details: {
        frontDisc: '300mm dual floating rotors',
        rearDisc: '292mm fixed rotor',
        abs: 'Standard on all models',
        fluidSpec: 'DOT 4 only'
      }
    },
    {
      id: 'cooling',
      name: 'Cooling System',
      torqueSpecs: '15-20 ft-lbs (thermostat)',
      fluidCapacity: '2.8 quarts (coolant)',
      icon: Droplet,
      description: 'Engine cooling and radiator system',
      position: { x: '70%', y: '25%' },
      details: {
        thermostat: '195°F (90°C)',
        coolantType: 'Extended Life Coolant',
        radiator: 'Aluminum with electric fan',
        capacity: '2.8 quarts including reserve'
      }
    },
    {
      id: 'electrical',
      name: 'Electrical System',
      torqueSpecs: '8-12 ft-lbs (battery terminals)',
      fluidCapacity: 'N/A',
      icon: Zap,
      description: 'Charging and ignition systems',
      position: { x: '25%', y: '35%' },
      details: {
        battery: '12V AGM 19Ah',
        alternator: '38 amp charging system',
        ignition: 'Electronic sequential port fuel injection',
        voltage: '13.8-14.4V at 2000 RPM'
      }
    },
    {
      id: 'exhaust',
      name: 'Exhaust System',
      torqueSpecs: '30-45 ft-lbs (header bolts)',
      fluidCapacity: 'N/A',
      icon: Thermometer,
      description: 'Exhaust manifold and muffler assembly',
      position: { x: '80%', y: '45%' },
      details: {
        type: 'Twin-cam exhaust ports',
        material: 'Stainless steel headers',
        catalytic: 'Integrated catalyst',
        backpressure: 'Optimized for M8 performance'
      }
    }
  ];

  return (
    <section className="py-16 blueprint-overlay">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-harley-chrome mb-4">
            Interactive Engine Diagrams
          </h2>
          <p className="text-lg text-muted-foreground mb-6">
            Click on components to view detailed specifications and hover for quick info
          </p>
          
          {/* View Toggle */}
          <div className="flex justify-center space-x-4 mb-8">
            <button
              onClick={() => setActiveView('overview')}
              className={`px-6 py-3 rounded-lg transition-all duration-300 ${
                activeView === 'overview' 
                  ? 'bg-harley-orange text-harley-carbon' 
                  : 'bg-harley-steel/20 border border-harley-orange/30 text-harley-chrome hover:bg-harley-orange/20'
              }`}
            >
              System Overview
            </button>
            <button
              onClick={() => setActiveView('cam-teardown')}
              className={`px-6 py-3 rounded-lg transition-all duration-300 ${
                activeView === 'cam-teardown' 
                  ? 'bg-harley-orange text-harley-carbon' 
                  : 'bg-harley-steel/20 border border-harley-orange/30 text-harley-chrome hover:bg-harley-orange/20'
              }`}
            >
              Cam Teardown Guide
            </button>
          </div>
        </div>

        {activeView === 'overview' && (
          <>
            {/* Interactive Diagram */}
            <div className="relative mb-16">
              <div className="bg-harley-steel/20 border border-harley-orange/30 rounded-lg p-8 relative overflow-hidden">
                {/* Blueprint grid overlay */}
                <div className="absolute inset-0 opacity-10">
                  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                      </pattern>
                      <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
                        <rect width="100" height="100" fill="url(#smallGrid)"/>
                        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="currentColor" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>
                </div>

                {/* Engine outline SVG */}
                <div className="relative h-96 mx-auto max-w-4xl">
                  <svg viewBox="0 0 400 300" className="w-full h-full">
                    {/* Engine block outline */}
                    <rect x="120" y="80" width="160" height="140" fill="none" stroke="currentColor" strokeWidth="2" className="text-harley-orange/50" />
                    {/* Cylinders */}
                    <circle cx="160" cy="120" r="25" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-harley-chrome/40" />
                    <circle cx="240" cy="120" r="25" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-harley-chrome/40" />
                    {/* Transmission */}
                    <rect x="280" y="120" width="80" height="60" fill="none" stroke="currentColor" strokeWidth="2" className="text-harley-orange/50" />
                    {/* Exhaust pipes */}
                    <path d="M 120 130 Q 80 130 60 150" fill="none" stroke="currentColor" strokeWidth="3" className="text-harley-chrome/60" />
                    <path d="M 120 170 Q 80 170 60 190" fill="none" stroke="currentColor" strokeWidth="3" className="text-harley-chrome/60" />
                  </svg>

                  {/* Interactive hotspots */}
                  {components.map((component) => (
                    <div
                      key={component.id}
                      className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 ${
                        selectedComponent === component.id ? 'scale-125 z-20' : 'hover:scale-110 z-10'
                      }`}
                      style={{ left: component.position.x, top: component.position.y }}
                      onClick={() => setSelectedComponent(selectedComponent === component.id ? null : component.id)}
                      onMouseEnter={() => setHoveredComponent(component.id)}
                      onMouseLeave={() => setHoveredComponent(null)}
                    >
                      <div className={`relative p-3 rounded-full transition-all duration-300 ${
                        selectedComponent === component.id 
                          ? 'bg-harley-orange text-harley-carbon shadow-lg shadow-harley-orange/50' 
                          : hoveredComponent === component.id
                          ? 'bg-harley-orange/80 text-harley-carbon'
                          : 'bg-harley-steel border-2 border-harley-orange/60 text-harley-orange'
                      }`}>
                        <component.icon className="w-6 h-6" />
                        
                        {/* Pulse animation when selected */}
                        {selectedComponent === component.id && (
                          <div className="absolute inset-0 rounded-full bg-harley-orange opacity-30 animate-ping"></div>
                        )}
                      </div>

                      {/* Hover tooltip */}
                      {hoveredComponent === component.id && selectedComponent !== component.id && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-harley-carbon border border-harley-orange/50 rounded px-3 py-2 text-sm text-harley-chrome whitespace-nowrap animate-slide-up">
                          {component.name}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-harley-orange/50"></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Component Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {components.map((component, index) => (
                <div
                  key={component.id}
                  className={`technical-callout cursor-pointer transition-all duration-300 hover:border-harley-orange/60 animate-slide-up ${
                    selectedComponent === component.id ? 'border-harley-orange bg-harley-steel/40 shadow-lg shadow-harley-orange/20' : ''
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => setSelectedComponent(selectedComponent === component.id ? null : component.id)}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg transition-colors duration-300 ${
                      selectedComponent === component.id ? 'bg-harley-orange text-harley-carbon' : 'bg-harley-orange/20 text-harley-orange'
                    }`}>
                      <component.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-harley-chrome mb-2">
                        {component.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {component.description}
                      </p>
                      
                      {/* Basic specs always visible */}
                      <div className="grid grid-cols-1 gap-2 mb-3">
                        <div>
                          <h4 className="text-xs font-bold text-harley-orange mb-1">Torque Spec</h4>
                          <p className="text-sm text-harley-chrome">{component.torqueSpecs}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-harley-orange mb-1">Fluid Capacity</h4>
                          <p className="text-sm text-harley-chrome">{component.fluidCapacity}</p>
                        </div>
                      </div>

                      {/* Detailed specs when selected */}
                      {selectedComponent === component.id && (
                        <div className="border-t border-harley-orange/20 pt-3 space-y-2 animate-slide-up">
                          {Object.entries(component.details).map(([key, value]) => (
                            <div key={key} className="flex justify-between items-center">
                              <span className="text-xs font-medium text-harley-orange capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="text-xs text-harley-chrome text-right">{value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeView === 'cam-teardown' && (
          <div className="space-y-8">
            {/* Cam Teardown Header */}
            <div className="technical-callout">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-harley-orange">Cam Upgrade Teardown Guide</h3>
                <button
                  onClick={resetAllBolts}
                  className="flex items-center space-x-2 px-4 py-2 bg-harley-steel/40 border border-harley-orange/30 rounded-lg text-harley-chrome hover:bg-harley-orange/20 transition-all duration-300"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset All</span>
                </button>
              </div>
              <p className="text-harley-chrome mb-4">
                Digital version of the "pizza box method" - click bolts as you remove them to track your progress. 
                Inspired by real mechanics who use cardboard templates to keep track of bolt positions and torque specs.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-harley-orange rounded-full"></div>
                  <span className="text-harley-chrome">Not Removed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-harley-chrome rounded-full"></div>
                  <span className="text-harley-chrome">Removed</span>
                </div>
                <div className="text-harley-chrome">
                  Removed: {camBolts.filter(bolt => bolt.removed).length}/{camBolts.length}
                </div>
                <div className="text-harley-chrome">
                  Progress: {Math.round((camBolts.filter(bolt => bolt.removed).length / camBolts.length) * 100)}%
                </div>
              </div>
            </div>

            {/* Interactive Teardown Diagram */}
            <div className="technical-callout">
              <div className="relative h-[500px] bg-harley-steel/10 rounded-lg overflow-hidden border border-harley-orange/20">
                {/* Background grid */}
                <div className="absolute inset-0 opacity-5">
                  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="teardownGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#ff6b35" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#teardownGrid)" />
                  </svg>
                </div>

                {/* Engine parts outline - positioned to be visible */}
                <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                  {/* Upper cam cover */}
                  <rect x="10" y="10" width="35" height="20" fill="none" stroke="#ff6b35" strokeWidth="0.5" opacity="0.6" />
                  <text x="27.5" y="8" className="text-harley-orange text-xs" textAnchor="middle" fontSize="3">Cam Cover</text>
                  
                  {/* Side cover */}
                  <rect x="55" y="15" width="35" height="30" fill="none" stroke="#ff6b35" strokeWidth="0.5" opacity="0.6" />
                  <text x="72.5" y="13" className="text-harley-orange text-xs" textAnchor="middle" fontSize="3">Side Cover</text>
                  
                  {/* Lower case */}
                  <rect x="15" y="55" width="45" height="25" fill="none" stroke="#ff6b35" strokeWidth="0.5" opacity="0.6" />
                  <text x="37.5" y="85" className="text-harley-orange text-xs" textAnchor="middle" fontSize="3">Lower Case</text>
                </svg>

                {/* Interactive bolt positions */}
                {camBolts.map((bolt) => (
                  <div
                    key={bolt.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
                    style={{ left: bolt.position.x, top: bolt.position.y }}
                    onClick={() => toggleBoltRemoval(bolt.id)}
                  >
                    <div className={`relative w-8 h-8 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                      bolt.removed 
                        ? 'bg-harley-chrome border-harley-chrome shadow-lg' 
                        : 'bg-harley-orange border-harley-orange hover:scale-110 shadow-md'
                    }`}>
                      {bolt.removed && (
                        <Check className="w-5 h-5 text-harley-carbon" />
                      )}
                      {bolt.sequence && !bolt.removed && (
                        <span className="text-sm font-bold text-harley-carbon">
                          {bolt.sequence}
                        </span>
                      )}
                    </div>
                    
                    {/* Bolt label */}
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-sm font-bold text-harley-orange bg-harley-carbon px-2 py-1 rounded">
                      {bolt.id}
                    </div>

                    {/* Hover tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-harley-carbon border border-harley-orange/50 rounded px-3 py-2 text-sm text-harley-chrome whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none min-w-max z-20">
                      {bolt.torque}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-harley-carbon"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bolt Specifications Table */}
            <div className="technical-callout">
              <h4 className="text-lg font-bold text-harley-orange mb-4">Bolt Specifications & Sequence</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-harley-orange/30">
                      <th className="text-left py-2 text-harley-orange">Position</th>
                      <th className="text-left py-2 text-harley-orange">Torque Spec</th>
                      <th className="text-left py-2 text-harley-orange">Sequence</th>
                      <th className="text-center py-2 text-harley-orange">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {camBolts.map((bolt) => (
                      <tr 
                        key={bolt.id} 
                        className={`border-b border-harley-orange/10 cursor-pointer hover:bg-harley-steel/20 transition-colors duration-300 ${
                          bolt.removed ? 'opacity-60' : ''
                        }`}
                        onClick={() => toggleBoltRemoval(bolt.id)}
                      >
                        <td className="py-3 text-harley-chrome font-bold">{bolt.id}</td>
                        <td className="py-3 text-harley-chrome">{bolt.torque}</td>
                        <td className="py-3 text-harley-chrome">{bolt.sequence || 'Any'}</td>
                        <td className="py-3 text-center">
                          <div className={`w-4 h-4 rounded-full mx-auto ${
                            bolt.removed ? 'bg-harley-chrome' : 'bg-harley-orange'
                          }`}>
                            {bolt.removed && (
                              <Check className="w-3 h-3 text-harley-carbon mx-auto mt-0.5" />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Technical Notes (shown in both views) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="technical-callout">
            <h3 className="text-lg font-bold text-harley-orange mb-3">Service Intervals</h3>
            <div className="space-y-2 text-sm text-harley-chrome">
              <div className="flex justify-between">
                <span>Oil Change:</span>
                <span className="text-harley-orange">2,500 miles</span>
              </div>
              <div className="flex justify-between">
                <span>Primary Fluid:</span>
                <span className="text-harley-orange">10,000 miles</span>
              </div>
              <div className="flex justify-between">
                <span>Coolant:</span>
                <span className="text-harley-orange">25,000 miles</span>
              </div>
              <div className="flex justify-between">
                <span>Brake Fluid:</span>
                <span className="text-harley-orange">24 months</span>
              </div>
            </div>
          </div>

          <div className="technical-callout">
            <h3 className="text-lg font-bold text-harley-orange mb-3">Important Notes</h3>
            <ul className="space-y-2 text-sm text-harley-chrome">
              <li className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-harley-orange mt-0.5 flex-shrink-0" />
                <span>Always refer to your specific model year service manual</span>
              </li>
              <li className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-harley-orange mt-0.5 flex-shrink-0" />
                <span>Use only Harley-Davidson approved fluids and parts</span>
              </li>
              <li className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-harley-orange mt-0.5 flex-shrink-0" />
                <span>Torque specifications are critical for safety</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveDiagrams;
