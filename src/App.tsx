import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface CalculationResult {
  diameter: number;
  capacity: number;
  fillLevel: number;
  minSlope: number;
  compliant: boolean;
  suggestions: string[];
}

function App() {
  const [wasteType, setWasteType] = useState('');
  const [flow, setFlow] = useState('');
  const [area, setArea] = useState('');
  const [material, setMaterial] = useState('');
  const [diameter, setDiameter] = useState('');
  const [slope, setSlope] = useState('');
  const [result, setResult] = useState<CalculationResult | null>(null);

  const calculateDimensions = () => {
    if (!flow || !diameter || !slope || !material) {
      return;
    }

    const Q = parseFloat(flow);
    const D = parseFloat(diameter) / 1000;
    const S = parseFloat(slope) / 1000;
    const n = material === 'Beton' ? 0.013 : 0.010;

    const A = Math.PI * Math.pow(D / 2, 2);
    const R = D / 4;
    const capacity = (1 / n) * A * Math.pow(R, 2 / 3) * Math.pow(S, 1 / 2) * 1000;
    const fillLevel = (Q / capacity) * 100;

    const minSlopes: { [key: string]: number } = {
      '110': 10,
      '160': 7,
      '200': 5,
      '250': 4,
      '315': 3,
      '400': 2.5,
    };

    const minSlope = minSlopes[diameter] || 5;
    const compliant = parseFloat(slope) >= minSlope && fillLevel <= 70;

    const suggestions: string[] = [];
    if (fillLevel > 70) {
      suggestions.push('Overfyldt - øg diameter eller fald');
    } else if (fillLevel < 30) {
      suggestions.push('Underdimensioneret - reducer diameter for bedre selvrensning');
    }
    if (parseFloat(slope) < minSlope) {
      suggestions.push(`Fald for lavt - minimum ${minSlope}‰ efter DS 432:2020`);
    }
    if (compliant && suggestions.length === 0) {
      suggestions.push('Optimal dimensionering opnået');
    }

    setResult({
      diameter: parseFloat(diameter),
      capacity: parseFloat(capacity.toFixed(2)),
      fillLevel: parseFloat(fillLevel.toFixed(1)),
      minSlope,
      compliant,
      suggestions,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#34495e] text-white py-6 mb-8">
        <h1 className="text-3xl font-bold text-center">
          Kloak AI - Spildevandssystem Planlægning og 3D Modellering
        </h1>
      </header>

      <main className="container mx-auto px-4 max-w-7xl">
        <Tabs defaultValue="dimensionering" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="dimensionering" className="data-[state=active]:bg-[#1abc9c] data-[state=active]:text-white">
              Dimensionering
            </TabsTrigger>
            <TabsTrigger value="3d" className="data-[state=active]:bg-[#1abc9c] data-[state=active]:text-white">
              3D Modellering
            </TabsTrigger>
            <TabsTrigger value="materialer" className="data-[state=active]:bg-[#1abc9c] data-[state=active]:text-white">
              Materialedatabase
            </TabsTrigger>
            <TabsTrigger value="standarder" className="data-[state=active]:bg-[#1abc9c] data-[state=active]:text-white">
              Standarder
            </TabsTrigger>
            <TabsTrigger value="ai" className="data-[state=active]:bg-[#1abc9c] data-[state=active]:text-white">
              AI Optimering
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dimensionering">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Indtast Systemparametre</CardTitle>
                  <CardDescription>Udfyld nedenstående felter for dimensionering</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="wasteType">Spildevandstype</Label>
                    <Select value={wasteType} onValueChange={setWasteType}>
                      <SelectTrigger id="wasteType">
                        <SelectValue placeholder="Vælg type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spildevand">Spildevand</SelectItem>
                        <SelectItem value="regnvand">Regnvand</SelectItem>
                        <SelectItem value="faelles">Fællesledning</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="flow">Afløbsstrøm (L/s)</Label>
                    <Input
                      id="flow"
                      type="number"
                      placeholder="0.0"
                      step="0.1"
                      value={flow}
                      onChange={(e) => setFlow(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="area">Areal (m²)</Label>
                    <Input
                      id="area"
                      type="number"
                      placeholder="0"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="material">Materiale</Label>
                    <Select value={material} onValueChange={setMaterial}>
                      <SelectTrigger id="material">
                        <SelectValue placeholder="Vælg materiale" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PVC">PVC</SelectItem>
                        <SelectItem value="PP">PP</SelectItem>
                        <SelectItem value="Beton">Beton</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="diameter">Diameter (mm)</Label>
                    <Select value={diameter} onValueChange={setDiameter}>
                      <SelectTrigger id="diameter">
                        <SelectValue placeholder="Vælg diameter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="110">110 mm</SelectItem>
                        <SelectItem value="160">160 mm</SelectItem>
                        <SelectItem value="200">200 mm</SelectItem>
                        <SelectItem value="250">250 mm</SelectItem>
                        <SelectItem value="315">315 mm</SelectItem>
                        <SelectItem value="400">400 mm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slope">Fald (‰)</Label>
                    <Input
                      id="slope"
                      type="number"
                      placeholder="0.0"
                      step="0.1"
                      value={slope}
                      onChange={(e) => setSlope(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={calculateDimensions}
                    className="w-full bg-[#1abc9c] hover:bg-[#16a085] text-white"
                  >
                    <Calculator className="mr-2 h-4 w-4" />
                    Beregn Dimensioner
                  </Button>
                </CardContent>
              </Card>

              {result && (
                <Card className="border-l-4 border-l-[#1abc9c]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      Beregningsresultater
                      {result.compliant ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Valgt Dimension</p>
                        <p className="text-2xl font-bold">{result.diameter} mm</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Vandføringsevne</p>
                        <p className="text-2xl font-bold">{result.capacity} L/s</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Fyldningsgrad</p>
                        <p className="text-2xl font-bold">{result.fillLevel}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Minimum Fald (DS 432:2020)</p>
                        <p className="text-2xl font-bold">{result.minSlope}‰</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="font-semibold mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-[#1abc9c]" />
                        Anbefalinger
                      </p>
                      <ul className="space-y-1">
                        {result.suggestions.map((suggestion, index) => (
                          <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-[#1abc9c] mt-1">•</span>
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t">
                      <div className={`flex items-center gap-2 p-3 rounded-md ${
                        result.compliant ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                      }`}>
                        {result.compliant ? (
                          <>
                            <CheckCircle2 className="h-5 w-5" />
                            <span className="font-medium">Overholder DS 432:2020 krav</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5" />
                            <span className="font-medium">Overholder ikke DS 432:2020 krav</span>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="3d">
            <Card>
              <CardContent className="p-0">
                <div className="h-[400px] bg-gradient-to-br from-[#34495e] to-[#2c3e50] flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">🏗️</div>
                    <h2 className="text-2xl font-bold mb-2">3D Modellering Interface</h2>
                    <p className="text-gray-300">Interaktiv visualisering af kloaksystemer</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="materialer">
            <Card>
              <CardHeader>
                <CardTitle>Materialedatabase</CardTitle>
                <CardDescription>Oversigt over godkendte materialer til kloakledninger</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Materiale</TableHead>
                      <TableHead>Beskrivelse</TableHead>
                      <TableHead>Overflade</TableHead>
                      <TableHead>Standard</TableHead>
                      <TableHead>Manning n</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">PVC</TableCell>
                      <TableCell>Billigst og holdbar</TableCell>
                      <TableCell>Glat</TableCell>
                      <TableCell>EN 1401</TableCell>
                      <TableCell>0.010</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">PP</TableCell>
                      <TableCell>Miljøvenligt</TableCell>
                      <TableCell>Glat</TableCell>
                      <TableCell>EN 1852</TableCell>
                      <TableCell>0.010</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Beton</TableCell>
                      <TableCell>Traditionelt</TableCell>
                      <TableCell>Ru</TableCell>
                      <TableCell>DS 437</TableCell>
                      <TableCell>0.013</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="standarder">
            <Card>
              <CardHeader>
                <CardTitle>DS Standarder og Minimumsfald</CardTitle>
                <CardDescription>Gældende danske standarder for kloakledninger</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Diameter (mm)</TableHead>
                      <TableHead>Minimumsfald (‰)</TableHead>
                      <TableHead>Standard</TableHead>
                      <TableHead>Anvendelse</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">110</TableCell>
                      <TableCell>10</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Husinstallationer</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">160</TableCell>
                      <TableCell>7</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Stikledninger</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">200</TableCell>
                      <TableCell>5</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Hovedledninger</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">250</TableCell>
                      <TableCell>4</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Hovedledninger</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">315</TableCell>
                      <TableCell>3</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Samleledninger</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">400</TableCell>
                      <TableCell>2.5</TableCell>
                      <TableCell>DS 432:2020</TableCell>
                      <TableCell>Samleledninger</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Relevante Standarder</h3>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>• DS 432:2020 - Norm for afløbsinstallationer</li>
                    <li>• DS 437:2009 - Betonelementer til afløbsledninger</li>
                    <li>• EN 1401 - Plastrørsystemer til spildevandsledninger</li>
                    <li>• EN 1852 - Plastrørsystemer til ikke-trykbelagte ledninger</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Automatisk Dimensionering</CardTitle>
                  <CardDescription>AI-baseret optimering af rørdiametre og fald</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Anvender maskinlæring til at foreslå optimale dimensioner baseret på flowdata,
                    terræn og historiske projekter.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Hydraulisk Optimering</CardTitle>
                  <CardDescription>Real-time simulering af flowdynamik</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Analyserer hydrauliske forhold og optimerer systemdesign for maksimal effektivitet
                    og minimering af tilbageslag.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Prediktiv Vedligeholdelse</CardTitle>
                  <CardDescription>Forudsigelse af vedligeholdelsebehov</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Machine learning modeller identificerer potentielle problemområder og foreslår
                    vedligeholdelsesplaner før kritiske fejl opstår.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Compliance Check</CardTitle>
                  <CardDescription>Automatisk kontrol af standardoverholdelse</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Verificerer automatisk at alle design overholder DS 432:2020 og andre relevante
                    danske standarder.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Flow Pattern Analyse</CardTitle>
                  <CardDescription>Avanceret strømningsanalyse</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    AI-drevet analyse af flowmønstre identificerer ineffektiviteter og foreslår
                    forbedringer til systemlayoutet.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#1abc9c]">
                <CardHeader>
                  <CardTitle>Omkostningsoptimering</CardTitle>
                  <CardDescription>Balance mellem ydeevne og økonomi</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Finder den optimale balance mellem systemydeevne, materialekvalitet og projektøkonomi
                    baseret på livscyklusomkostninger.
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;
