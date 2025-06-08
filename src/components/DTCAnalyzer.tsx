
import React, { useState } from 'react';
import { Search, AlertCircle, CheckCircle, Info, Zap } from 'lucide-react';

const DTCAnalyzer: React.FC = () => {
  const [dtcCode, setDtcCode] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const sampleCodes = [
    { code: 'P0301', description: 'Cylinder 1 Misfire Detected' },
    { code: 'P0171', description: 'System Too Lean (Bank 1)' },
    { code: 'P0456', description: 'EVAP System Small Leak Detected' },
    { code: 'B1103', description: 'Engine Temperature Sensor Circuit' }
  ];

  const handleAnalyze = () => {
    if (!dtcCode.trim()) return;
    
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      setAnalysisResult({
        code: dtcCode.toUpperCase(),
        severity: Math.random() > 0.5 ? 'high' : 'medium',
        causes: [
          'Faulty ignition coil or spark plug',
          'Fuel injector malfunction',
          'Engine compression issues',
          'Vacuum leak in intake system'
        ],
        solutions: [
          'Inspect and replace spark plugs if worn',
          'Test ignition coil resistance',
          'Check fuel injector operation',
          'Perform compression test'
        ],
        confidence: Math.floor(Math.random() * 20) + 80
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-harley-chrome';
    }
  };

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-harley-chrome mb-4">
            DTC Analyzer
          </h2>
          <p className="text-lg text-muted-foreground">
            AI-powered diagnostic trouble code analysis for M8 models
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="technical-callout mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-harley-orange/20 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-harley-orange" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-harley-chrome">Code Analysis</h3>
                <p className="text-sm text-muted-foreground">Enter your diagnostic trouble code below</p>
              </div>
            </div>

            <div className="flex space-x-4 mb-6">
              <div className="flex-1">
                <input
                  type="text"
                  value={dtcCode}
                  onChange={(e) => setDtcCode(e.target.value.toUpperCase())}
                  placeholder="Enter DTC (e.g., P0301, B1103)"
                  className="w-full bg-harley-steel border border-harley-orange/30 rounded-md px-4 py-3 text-harley-chrome placeholder:text-muted-foreground focus:outline-none focus:border-harley-orange"
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={!dtcCode.trim() || isAnalyzing}
                className="bg-harley-orange text-harley-carbon px-6 py-3 rounded-md font-medium hover:bg-harley-orange-dark transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>{isAnalyzing ? 'Analyzing...' : 'Analyze'}</span>
              </button>
            </div>

            <div className="text-sm text-muted-foreground">
              <p className="mb-2">Try these sample codes:</p>
              <div className="flex flex-wrap gap-2">
                {sampleCodes.map((sample) => (
                  <button
                    key={sample.code}
                    onClick={() => setDtcCode(sample.code)}
                    className="bg-harley-steel/50 border border-harley-orange/20 px-3 py-1 rounded text-xs hover:border-harley-orange/40 transition-colors duration-200"
                  >
                    {sample.code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isAnalyzing && (
            <div className="technical-callout mb-8 animate-slide-up">
              <div className="flex items-center justify-center space-x-3 py-8">
                <div className="w-8 h-8 border-2 border-harley-orange border-t-transparent rounded-full animate-spin"></div>
                <p className="text-harley-chrome">Analyzing diagnostic code...</p>
              </div>
            </div>
          )}

          {analysisResult && !isAnalyzing && (
            <div className="space-y-6 animate-slide-up">
              <div className="technical-callout">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-harley-chrome">
                    Code: {analysisResult.code}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className={`text-sm font-medium ${getSeverityColor(analysisResult.severity)}`}>
                      {analysisResult.severity.toUpperCase()} PRIORITY
                    </span>
                    <AlertCircle className={`w-4 h-4 ${getSeverityColor(analysisResult.severity)}`} />
                  </div>
                </div>
                
                <div className="bg-harley-orange/10 border border-harley-orange/20 rounded-md p-4 mb-4">
                  <p className="text-sm text-harley-orange">
                    <strong>AI Confidence:</strong> {analysisResult.confidence}% match in repair database
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="technical-callout">
                  <h4 className="text-lg font-bold text-harley-chrome mb-4 flex items-center">
                    <Info className="w-5 h-5 text-harley-orange mr-2" />
                    Possible Causes
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.causes.map((cause: string, idx: number) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm">
                        <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                        <span className="text-harley-chrome">{cause}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="technical-callout">
                  <h4 className="text-lg font-bold text-harley-chrome mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                    Recommended Solutions
                  </h4>
                  <ol className="space-y-2">
                    {analysisResult.solutions.map((solution: string, idx: number) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm">
                        <span className="bg-harley-orange text-harley-carbon rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-harley-chrome">{solution}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="technical-callout">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-harley-orange mb-1">Important Notice</h4>
                    <p className="text-sm text-harley-chrome">
                      This analysis is generated by AI and should be used as a starting point for diagnosis. 
                      Always consult your service manual and consider professional diagnosis for complex issues. 
                      Verify all procedures before performing any repairs.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DTCAnalyzer;
