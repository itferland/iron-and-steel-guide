
import React from 'react';
import { ExternalLink, Users, FileText, Globe, MessageCircle } from 'lucide-react';

const ResourceLibrary: React.FC = () => {
  const resources = [
    {
      category: 'Official Resources',
      icon: FileText,
      items: [
        { name: 'Harley-Davidson Service Information', url: '#', description: 'Official service manuals and technical bulletins' },
        { name: 'Parts & Accessories Catalog', url: '#', description: 'Complete parts catalog with compatibility guide' },
        { name: 'Warranty Information', url: '#', description: 'Coverage details and claim procedures' }
      ]
    },
    {
      category: 'Community Forums',
      icon: Users,
      items: [
        { name: 'HDForums.com', url: '#', description: 'Largest Harley-Davidson community forum' },
        { name: 'V-Twin Forum', url: '#', description: 'Technical discussions and troubleshooting' },
        { name: 'Harley-Davidson Reddit', url: '#', description: 'Modern community discussions and advice' }
      ]
    },
    {
      category: 'Technical Resources',
      icon: Globe,
      items: [
        { name: 'Motorcycle Safety Foundation', url: '#', description: 'Safety courses and riding tips' },
        { name: 'American Motorcyclist Association', url: '#', description: 'Industry news and advocacy' },
        { name: 'Technical Service Bulletins', url: '#', description: 'Latest updates and known issues' }
      ]
    },
    {
      category: 'Support Channels',
      icon: MessageCircle,
      items: [
        { name: 'HD Customer Support', url: '#', description: 'Official customer service and support' },
        { name: 'Dealer Locator', url: '#', description: 'Find authorized service centers' },
        { name: 'Live Chat Support', url: '#', description: '24/7 technical assistance' }
      ]
    }
  ];

  return (
    <section className="py-16 blueprint-overlay">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-harley-chrome mb-4">
            Resource Library
          </h2>
          <p className="text-lg text-muted-foreground">
            Curated collection of Harley-Davidson resources and communities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {resources.map((category, index) => (
            <div
              key={category.category}
              className="technical-callout animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-harley-orange/20 p-3 rounded-lg">
                  <category.icon className="w-6 h-6 text-harley-orange" />
                </div>
                <h3 className="text-xl font-bold text-harley-chrome">
                  {category.category}
                </h3>
              </div>

              <div className="space-y-4">
                {category.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="border border-harley-steel rounded-lg p-4 hover:border-harley-orange/40 transition-colors duration-200 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-harley-chrome group-hover:text-harley-orange transition-colors duration-200 mb-1">
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-harley-orange opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-2 flex-shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <div className="technical-callout inline-block">
            <p className="text-sm text-harley-chrome">
              <strong className="text-harley-orange">Community Contribution:</strong> 
              Know of a valuable resource we should include? Submit suggestions through our feedback form.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResourceLibrary;
