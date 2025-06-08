
import React from 'react';
import { Wrench, Settings, Home } from 'lucide-react';

interface HeaderProps {
  currentSection: string;
  onSectionChange: (section: string) => void;
}

const Header: React.FC<HeaderProps> = ({ currentSection, onSectionChange }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'diagrams', label: 'Interactive Diagrams', icon: Wrench },
    { id: 'procedures', label: 'Service Procedures', icon: Settings },
    { id: 'resources', label: 'Resource Library', icon: Wrench },
    { id: 'dtc', label: 'DTC Analyzer', icon: Settings },
  ];

  return (
    <header className="bg-harley-carbon border-b border-harley-orange/20 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-harley-orange rounded-full flex items-center justify-center">
              <Wrench className="w-6 h-6 text-harley-carbon" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-harley-chrome">HD Service Hub</h1>
              <p className="text-xs text-muted-foreground">M8 & Newer Models</p>
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onSectionChange(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                  currentSection === item.id
                    ? 'bg-harley-orange text-harley-carbon'
                    : 'text-harley-chrome hover:bg-harley-steel hover:text-harley-orange'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
