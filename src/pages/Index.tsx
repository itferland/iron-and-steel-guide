
import React, { useState } from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import InteractiveDiagrams from '../components/InteractiveDiagrams';
import ServiceProcedures from '../components/ServiceProcedures';
import ResourceLibrary from '../components/ResourceLibrary';
import DTCAnalyzer from '../components/DTCAnalyzer';

const Index = () => {
  const [currentSection, setCurrentSection] = useState('home');

  const renderSection = () => {
    switch (currentSection) {
      case 'home':
        return <HeroSection />;
      case 'diagrams':
        return <InteractiveDiagrams />;
      case 'procedures':
        return <ServiceProcedures />;
      case 'resources':
        return <ResourceLibrary />;
      case 'dtc':
        return <DTCAnalyzer />;
      default:
        return <HeroSection />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header currentSection={currentSection} onSectionChange={setCurrentSection} />
      <main>
        {renderSection()}
      </main>
    </div>
  );
};

export default Index;
