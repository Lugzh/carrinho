import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, ChevronDown, Lightbulb, Zap, Brain, Cog } from "lucide-react";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const ARDUINO_CODE = `// Definição dos pinos dos sensores
const int sensorEsquerdo = 2;  // Pino digital para o sensor esquerdo
const int sensorDireito = 3;   // Pino digital para o sensor direito

// Definição dos pinos do driver de motor (Ponte H L298N)
const int motorEsquerdoFrente = 6;  // IN1
const int motorEsquerdoTras = 7;    // IN2
const int motorDireitoFrente = 8;   // IN3
const int motorDireitoTras = 9;     // IN4
const int enableEsquerdo = 5;       // ENA (PWM para velocidade do motor esquerdo)
const int enableDireito = 10;       // ENB (PWM para velocidade do motor direito)

// Velocidades dos motores (0-255)
const int velocidadeBase = 150;    // Velocidade padrão para ir em frente
const int velocidadeCurva = 100;   // Velocidade para curvas

void setup() {
  // Configura os pinos dos sensores como entrada
  pinMode(sensorEsquerdo, INPUT);
  pinMode(sensorDireito, INPUT);

  // Configura os pinos do driver de motor como saída
  pinMode(motorEsquerdoFrente, OUTPUT);
  pinMode(motorEsquerdoTras, OUTPUT);
  pinMode(motorDireitoFrente, OUTPUT);
  pinMode(motorDireitoTras, OUTPUT);
  pinMode(enableEsquerdo, OUTPUT);
  pinMode(enableDireito, OUTPUT);

  // Inicializa os motores parados
  parar();

  Serial.begin(9600); // Inicia comunicação serial para depuração
}

void loop() {
  // Lê o estado dos sensores
  // HIGH = preto (linha), LOW = branco (fora da linha)
  int leituraEsquerda = digitalRead(sensorEsquerdo);
  int leituraDireita = digitalRead(sensorDireito);

  Serial.print("Sensor Esquerdo: ");
  Serial.print(leituraEsquerda);
  Serial.print(" | Sensor Direito: ");
  Serial.println(leituraDireita);

  // Lógica de controle do seguidor de linha
  if (leituraEsquerda == HIGH && leituraDireita == HIGH) {
    // Ambos na linha preta: seguir em frente
    frente();
  } else if (leituraEsquerda == HIGH && leituraDireita == LOW) {
    // Sensor esquerdo na linha, direito fora: virar à esquerda
    esquerda();
  } else if (leituraEsquerda == LOW && leituraDireita == HIGH) {
    // Sensor direito na linha, esquerdo fora: virar à direita
    direita();
  } else {
    // Ambos fora da linha (branco): parar
    parar();
  }
}

// Funções de controle dos motores
void frente() {
  analogWrite(enableEsquerdo, velocidadeBase);
  analogWrite(enableDireito, velocidadeBase);
  digitalWrite(motorEsquerdoFrente, HIGH);
  digitalWrite(motorEsquerdoTras, LOW);
  digitalWrite(motorDireitoFrente, HIGH);
  digitalWrite(motorDireitoTras, LOW);
}

void tras() {
  analogWrite(enableEsquerdo, velocidadeBase);
  analogWrite(enableDireito, velocidadeBase);
  digitalWrite(motorEsquerdoFrente, LOW);
  digitalWrite(motorEsquerdoTras, HIGH);
  digitalWrite(motorDireitoFrente, LOW);
  digitalWrite(motorDireitoTras, HIGH);
}

void esquerda() {
  analogWrite(enableEsquerdo, velocidadeCurva);
  analogWrite(enableDireito, velocidadeBase);
  digitalWrite(motorEsquerdoFrente, LOW);
  digitalWrite(motorEsquerdoTras, HIGH);
  digitalWrite(motorDireitoFrente, HIGH);
  digitalWrite(motorDireitoTras, LOW);
}

void direita() {
  analogWrite(enableEsquerdo, velocidadeBase);
  analogWrite(enableDireito, velocidadeCurva);
  digitalWrite(motorEsquerdoFrente, HIGH);
  digitalWrite(motorEsquerdoTras, LOW);
  digitalWrite(motorDireitoFrente, LOW);
  digitalWrite(motorDireitoTras, HIGH);
}

void parar() {
  analogWrite(enableEsquerdo, 0);
  analogWrite(enableDireito, 0);
  digitalWrite(motorEsquerdoFrente, LOW);
  digitalWrite(motorEsquerdoTras, LOW);
  digitalWrite(motorDireitoFrente, LOW);
  digitalWrite(motorDireitoTras, LOW);
}`;

const CONNECTIONS = [
  { component: "Sensor Esq (TCRT5000)", pin: "D0", arduino: "D2", function: "Leitura digital do sensor esquerdo" },
  { component: "Sensor Dir (TCRT5000)", pin: "D0", arduino: "D3", function: "Leitura digital do sensor direito" },
  { component: "Sensores (VCC)", pin: "-", arduino: "5V", function: "Alimentação dos sensores" },
  { component: "Sensores (GND)", pin: "-", arduino: "GND", function: "Terra comum" },
  { component: "Ponte H (IN1)", pin: "-", arduino: "D6", function: "Motor esquerdo frente" },
  { component: "Ponte H (IN2)", pin: "-", arduino: "D7", function: "Motor esquerdo trás" },
  { component: "Ponte H (IN3)", pin: "-", arduino: "D8", function: "Motor direito frente" },
  { component: "Ponte H (IN4)", pin: "-", arduino: "D9", function: "Motor direito trás" },
  { component: "Ponte H (ENA)", pin: "-", arduino: "D5 (PWM)", function: "Velocidade motor esquerdo" },
  { component: "Ponte H (ENB)", pin: "-", arduino: "D10 (PWM)", function: "Velocidade motor direito" },
];

const TIPS = [
  {
    title: "Lógica dos Sensores Invertida",
    description: "Se o robô virar para o lado errado, a lógica do TCRT5000 pode estar invertida. Troque HIGH por LOW nas condições do loop().",
    solution: "Teste os sensores com Serial.println() para verificar os valores lidos."
  },
  {
    title: "Ajuste de Velocidades",
    description: "Modifique velocidadeBase e velocidadeCurva para otimizar o desempenho em diferentes superfícies.",
    solution: "Comece com velocidadeBase = 150 e velocidadeCurva = 100, depois ajuste conforme necessário."
  },
  {
    title: "Motores Não Giram",
    description: "Verifique as conexões de alimentação da Ponte H e os pinos IN1-IN4.",
    solution: "Teste com um código simples que liga os motores diretamente."
  },
  {
    title: "Sensores Não Funcionam",
    description: "Certifique-se de que estão conectados aos pinos D2 e D3 corretamente.",
    solution: "Use Serial.println() para debugar os valores dos sensores."
  }
];

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(ARDUINO_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">🤖 Carrinho Seguidor de Linha</h1>
              <p className="mt-1 text-slate-600 text-sm">Guia Completo com Arduino UNO • Da Teoria à Prática</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        {/* Hero Section */}
        <section className="mb-12">
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <CardTitle>Projeto: Carrinho Seguidor de Linha</CardTitle>
              <CardDescription className="text-blue-100">
                Um guia completo para construir um robô autônomo que segue linhas pretas
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-slate-700 leading-relaxed">
                Este projeto utiliza um Arduino UNO para controlar um carrinho que segue automaticamente uma linha preta no chão. O sistema usa dois sensores infravermelhos (TCRT5000) para detectar a linha e uma ponte H (HW-354) para controlar os motores DC. Perfeito para aprender sobre robótica, eletrônica e programação!
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Diagram Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Diagrama do Circuito</h2>
          <Card className="border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663493894042/kxDPsH7LSpBi7FDJ5RHXPH/diagrama_realista_99596a5d.png"
                alt="Diagrama de Circuito Realista"
                className="w-full h-auto"
              />
            </CardContent>
          </Card>
          <p className="mt-4 text-sm text-slate-600">
            Diagrama realista mostrando todas as conexões entre o Arduino UNO, sensores, motores e fonte de alimentação.
          </p>
        </section>

        {/* Tabs Section */}
        <Tabs defaultValue="connections" className="mb-12">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="connections">Conexões</TabsTrigger>
            <TabsTrigger value="code">Código Arduino</TabsTrigger>
            <TabsTrigger value="tips">Dicas & Troubleshooting</TabsTrigger>
          </TabsList>

          {/* Connections Tab */}
          <TabsContent value="connections" className="mt-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Tabela de Conexões Detalhada</CardTitle>
                <CardDescription>
                  Todas as conexões entre o Arduino UNO e os componentes do circuito
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-4 py-3 text-left font-semibold text-slate-900">Componente</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-900">Pino</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-900">Arduino</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-900">Função</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CONNECTIONS.map((conn, idx) => (
                        <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-700">{conn.component}</td>
                          <td className="px-4 py-3 text-slate-700">{conn.pin}</td>
                          <td className="px-4 py-3 font-mono font-semibold text-blue-600">{conn.arduino}</td>
                          <td className="px-4 py-3 text-slate-600">{conn.function}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Code Tab */}
          <TabsContent value="code" className="mt-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Código Arduino (SeguidorDeLinha.ino)</CardTitle>
                    <CardDescription>
                      Copie o código abaixo e cole no Arduino IDE
                    </CardDescription>
                  </div>
                  <Button
                    onClick={handleCopyCode}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                  <code>{ARDUINO_CODE}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tips Tab */}
          <TabsContent value="tips" className="mt-6">
            <div className="grid gap-4">
              {TIPS.map((tip, idx) => (
                <Card key={idx} className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{tip.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">Problema:</p>
                      <p className="text-slate-600">{tip.description}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">Solução:</p>
                      <p className="text-slate-600">{tip.solution}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Components Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Componentes Necessários</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Arduino UNO", desc: "Microcontrolador principal" },
              { name: "HW-354 (Ponte H L298N)", desc: "Driver de motor" },
              { name: "2x Motores DC", desc: "Impulsionam as rodas" },
              { name: "2x TCRT5000", desc: "Sensores infravermelhos" },
              { name: "2x Baterias 18650", desc: "Fonte de energia" },
              { name: "Placa USB-C", desc: "Carregador de bateria" },
            ].map((comp, idx) => (
              <Card key={idx} className="border-0 shadow-md">
                <CardContent className="pt-6">
                  <p className="font-semibold text-slate-900">{comp.name}</p>
                  <p className="text-sm text-slate-600">{comp.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Why Line Follower Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Por Que Robôs Seguidores de Linha?</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-t-lg">
                <Brain className="h-6 w-6 mb-2" />
                <CardTitle className="text-lg">Conceitos Fundamentais</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-slate-600 text-sm leading-relaxed">
                  Aprenda sobre dimensionamento de energia, controle de motores e programação de sistemas embarcados.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-t-lg">
                <Zap className="h-6 w-6 mb-2" />
                <CardTitle className="text-lg">Aplicações Industriais</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-slate-600 text-sm leading-relaxed">
                  Robôs como os do Alibaba usam esses princípios para gerenciar estoques e transportar materiais.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-t-lg">
                <Lightbulb className="h-6 w-6 mb-2" />
                <CardTitle className="text-lg">Competições Globais</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-slate-600 text-sm leading-relaxed">
                  Competições de robótica em todo o mundo possuem modalidades específicas para seguidores de linha.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Como Funciona?</h2>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Princípio de Funcionamento</CardTitle>
              <CardDescription>
                Entenda a lógica por trás do robô seguidor de linha
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                        1
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Detecção da Linha</h4>
                      <p className="text-sm text-slate-600 mt-1">
                        O robô segue uma linha preta (ou branca) usando 2 sensores infravermelhos.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold">
                        2
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Processamento</h4>
                      <p className="text-sm text-slate-600 mt-1">
                        O Arduino processa os sinais dos sensores e determina a ação correta.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-bold">
                        3
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Movimento</h4>
                      <p className="text-sm text-slate-600 mt-1">
                        Os motores são controlados via ponte H para virar ou seguir em frente.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg p-6 flex items-center justify-center">
                  <div className="text-center">
                    <Cog className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 font-medium">Lógica de Controle</p>
                    <p className="text-sm text-slate-500 mt-2">Ambos os sensores detectam a linha → Ir em frente</p>
                    <p className="text-sm text-slate-500">Sensor esquerdo detecta → Virar à esquerda</p>
                    <p className="text-sm text-slate-500">Sensor direito detecta → Virar à direita</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Sensor Explanation */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Funcionamento do Sensor Infravermelho</h2>
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Sensor TCRT5000</CardTitle>
              <CardDescription>
                Como o sensor infravermelho detecta a linha preta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                    <h4 className="font-semibold text-slate-900 mb-2">Funcionamento Básico</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      O módulo sensor emite uma luz infravermelha por um LED negro e capta o reflexo com um LED receptor (LED claro).
                    </p>
                  </div>
                  <div className="bg-indigo-50 rounded-lg p-4 border-l-4 border-indigo-500">
                    <h4 className="font-semibold text-slate-900 mb-2">Detecção em Superfícies</h4>
                    <ul className="text-sm text-slate-700 space-y-2">
                      <li>✓ <strong>Superfícies Claras (Brancas):</strong> A luz reflete e é detectada pelo LED receptor</li>
                      <li>✓ <strong>Superfícies Escuras (Pretas):</strong> A luz é absorvida e não é detectada</li>
                    </ul>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
                    <h4 className="font-semibold text-slate-900 mb-2">Calibração</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      O módulo possui um potenciômetro de calibração para ajustar a sensibilidade ao contraste entre a faixa preta e a superfície branca.
                    </p>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg p-6">
                  <div className="space-y-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Sensor em Superfície Branca</p>
                      <div className="h-8 bg-gradient-to-r from-gray-200 to-white rounded flex items-center justify-center">
                        <span className="text-xs font-bold text-green-600">✓ Detectado</span>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Sensor em Superfície Preta</p>
                      <div className="h-8 bg-gradient-to-r from-gray-900 to-black rounded flex items-center justify-center">
                        <span className="text-xs font-bold text-red-400">✗ Não Detectado</span>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Dica de Eficácia</p>
                      <p className="text-sm text-slate-700">
                        Para melhor eficácia, a superfície deve ser branca e a faixa preta, criando máximo contraste.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* FAQ Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Perguntas Frequentes</h2>
          <Card className="border-0 shadow-lg">
            <CardContent className="pt-6">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="hover:text-blue-600">Preciso ter conhecimento prévio em Arduino?</AccordionTrigger>
                  <AccordionContent>
                    Para melhor entendimento deste tutorial, é recomendado que você já tenha conhecimento prévio sobre Arduino e ponte H. No entanto, você pode consultar tutoriais sobre Entradas e Saídas Analógicas e Módulo Ponte H L298n para se atualizar.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger className="hover:text-blue-600">Qual é a importância de um robô seguidor de linha?</AccordionTrigger>
                  <AccordionContent>
                    O robô seguidor de linha é um projeto famoso entre apaixonados por robótica e geralmente é o primeiro projeto de robótica móvel. Competições de robótica em todo o mundo possuem modalidades específicas para esse tipo de projeto, e os conceitos aprendidos aqui são aplicados em projetos maiores e mais complexos, tanto acadêmicos quanto industriais.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger className="hover:text-blue-600">Como o Alibaba usa robôs seguidores de linha?</AccordionTrigger>
                  <AccordionContent>
                    Os robôs do Alibaba começaram a funcionar com os princípios do seguidor de linha, manejando prateleiras de produtos dentro do estoque por meio de orientação de faixas no chão. Sua função era transportar materiais de um lado para outro. Atualmente, o Alibaba evoluiu os robôs para que se comuniquem e se localizem por meio de IA (Inteligência Artificial).
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4">
                  <AccordionTrigger className="hover:text-blue-600">Qual é a diferença entre superfícies claras e escuras para o sensor?</AccordionTrigger>
                  <AccordionContent>
                    A luz infravermelha reflete em superfícies claras (brancas) e é absorvida em superfícies escuras (pretas). O LED receptor detecta a luz no branco, mas não detecta no preto. Para melhor eficácia, a superfície deve ser branca e a faixa preta, criando máximo contraste.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-5">
                  <AccordionTrigger className="hover:text-blue-600">Como calibrar o sensor infravermelho?</AccordionTrigger>
                  <AccordionContent>
                    O módulo sensor possui um potenciômetro de calibração que permite ajustar a sensibilidade ao contraste entre a faixa preta e a superfície branca. Gire o potenciômetro lentamente enquanto testa o sensor para encontrar o ponto ideal de detecção.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <section className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 text-center shadow-lg">
          <h3 className="text-2xl font-bold mb-2">Pronto para Começar?</h3>
          <p className="mb-4 text-blue-100">
            Siga o diagrama, monte o circuito e carregue o código no seu Arduino!
          </p>
          <p className="text-sm text-blue-200">
            Boa sorte com seu projeto! 🚀
          </p>
        </section>
      </main>
    </div>
  );
}
