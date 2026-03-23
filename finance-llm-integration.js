// 🤖 Finance LLM Integration - Sistema com IA Evolutiva
// Integração com Large Language Models para análise financeira avançada

class FinanceLLMIntegration {
    constructor(config = {}) {
        this.config = {
            openai: config.openai || null,
            anthropic: config.anthropic || null,
            google: config.google || null,
            defaultProvider: config.defaultProvider || 'openai',
            cache: new Map(),
            cacheTimeout: 5 * 60 * 1000 // 5 minutos
        };
        
        this.analyzers = this.setupAnalyzers();
    }
    
    setupAnalyzers() {
        return {
            openai: this.config.openai ? new GPT4FinanceAnalyzer(this.config.openai) : null,
            claude: this.config.anthropic ? new ClaudeFinanceAnalyzer(this.config.anthropic) : null,
            gemini: this.config.google ? new GeminiFinanceAnalyzer(this.config.google) : null
        };
    }
    
    async deepAnalysis(ticker, financialData, provider = this.config.defaultProvider) {
        const analyzer = this.analyzers[provider];
        if (!analyzer) {
            throw new Error(`Provider ${provider} not configured`);
        }
        
        // Verificar cache
        const cacheKey = `${provider}_${ticker}_${JSON.stringify(financialData).slice(0, 100)}`;
        const cached = this.getFromCache(cacheKey);
        if (cached) {
            return cached;
        }
        
        try {
            // Análise profunda com múltiplas perspectivas
            const analyses = await Promise.all([
                this.fundamentalAnalysis(ticker, financialData, provider),
                this.technicalAnalysis(ticker, financialData, provider),
                this.riskAnalysis(ticker, financialData, provider),
                this.sentimentAnalysis(ticker, provider),
                this.valuationAnalysis(ticker, financialData, provider)
            ]);
            
            // Síntese final com LLM
            const synthesis = await this.synthesizeAnalysis(ticker, analyses, provider);
            
            // Cache do resultado
            this.setCache(cacheKey, synthesis);
            
            return synthesis;
        } catch (error) {
            console.error(`Error in deep analysis with ${provider}:`, error);
            throw error;
        }
    }
    
    async fundamentalAnalysis(ticker, data, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como analista fundamentalista experiente em mercados brasileiros, avalie ${ticker} com base nos dados:

        DADOS FINANCEIROS:
        ${JSON.stringify(data, null, 2)}

        Forneça uma análise fundamentalista completa incluindo:
        1. Qualidade dos fundamentos (ROE, margens operacionais, margem bruta)
        2. Avaliação (P/L, P/VPA comparados com média do setor)
        3. Saúde financeira (endividamento/patrimônio, liquidez corrente)
        4. Eficiência operacional (giro de ativos, margens)
        5. Crescimento histórico e prospectivo
        
        Para cada item, forneça:
        - Nota de 0 a 100
        - Justificativa detalhada
        - Comparação com setor (quando aplicável)
        
        Seja específico, profissional e baseie-se nos dados fornecidos.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async technicalAnalysis(ticker, data, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como analista técnico especializado, avalie ${ticker}:

        DADOS DE MERCADO:
        ${JSON.stringify(data, null, 2)}

        Analise os aspectos técnicos incluindo:
        1. Tendência atual (alta/baixa/lateral)
        2. Indicadores técnicos (RSI, médias móveis, MACD)
        3. Níveis de suporte e resistência
        4. Volume e momentum
        5. Padrões gráficos (se aplicável)
        6. Volatilidade e risco de curto prazo
        
        Para cada item, forneça:
        - Nota de 0 a 100
        - Interpretação detalhada
        - Sinais de compra/venda
        - Previsão para próximos dias/semanas
        
        Use terminologia técnica adequada e seja objetivo.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async riskAnalysis(ticker, data, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como gestor de risco especializado, avalie ${ticker}:

        DADOS COMPLETOS:
        ${JSON.stringify(data, null, 2)}

        Analise os seguintes riscos:
        1. Risco financeiro (endividamento, capacidade de pagamento)
        2. Risco de mercado (volatilidade, beta, correlação)
        3. Risco operacional (dependência de gestão, concentração)
        4. Risco setorial (ciclicidade, regulação, concorrência)
        5. Risco macroeconômico (sensibilidade a juros, câmbio, inflação)
        
        Para cada risco, forneça:
        - Nível (Baixo/Médio/Alto)
        - Fatores contribuintes
        - Medidas de mitigação
        - Nota de 0 a 100 (quanto menor, melhor)
        
        Seja conservador e profissional na avaliação.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async sentimentAnalysis(ticker, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como analista de sentimento de mercado, avalie ${ticker}:

        Considere:
        1. Sentimento atual do mercado sobre a empresa
        2. Cobertura da mídia financeira
        3. Opiniões de analistas
        4. Discussões em redes sociais e fóruns
        5. Impacto de notícias recentes
        6. Sentimento do setor
        
        Forneça:
        - Sentimento geral (Muito Negativo/Negativo/Neutro/Positivo/Muito Positivo)
        - Fatores que influenciam o sentimento
        - Mudanças recentes no sentimento
        - Nota de 0 a 100
        - Previsão de mudança de sentimento
        
        Use fontes fictícias mas realísticas para ilustrar a análise.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async valuationAnalysis(ticker, data, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como analista de valuation, avalie ${ticker}:

        DADOS FINANCEIROS:
        ${JSON.stringify(data, null, 2)}

        Analise a avaliação da empresa usando múltiplos métodos:
        1. Múltiplos (P/L, P/VPA, P/V, EV/EBITDA)
        2. Fluxo de caixa descontado (estimado)
        3. Valor patrimonial
        4. Comparação com concorrentes
        5. Valor intrínseco vs valor de mercado
        
        Forneça:
        - Valor justo estimado
        - Múltiplos justos
        - Desconto/preço sobre valor justo
        - Nota de 0 a 100 (quanto mais barato, melhor)
        - Fatores que poderiam mudar a avaliação
        
        Seja detalhado e mostre seus cálculos.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async synthesizeAnalysis(ticker, analyses, provider) {
        const analyzer = this.analyzers[provider];
        const prompt = `
        Como analista financeiro sênior com 20 anos de experiência, sintetize todas as análises de ${ticker}:

        ANÁLISES PARCIAIS:
        ${JSON.stringify(analyses, null, 2)}

        Com base em todas as análises, forneça:
        
        1. SCORE GERAL (0-100):
        - Cálculo detalhado do score
        - Ponderação de cada análise
        - Justificativa do peso
        
        2. RECOMENDAÇÃO CLARA:
        - COMPRA FORTE / COMPRA / ESPERA / VENDA
        - Confiança (Alta/Média/Baixa)
        - Horizonte de tempo (3/6/12 meses)
        
        3. PREÇO ALVO:
        - Valor justo calculado
        - Potencial de retorno (%)
        - Intervalo de confiança
        
        4. FATORES CHAVE:
        - 3 principais pontos positivos
        - 3 principais riscos
        - 3 principais oportunidades
        
        5. ESTRATÉGIA SUGERIDA:
        - Tamanho da posição
        - Ponto de entrada
        - Stop loss sugerido
        - Take profit sugerido
        
        6. MONITORAMENTO:
        - Indicadores a acompanhar
        - Eventos que poderiam mudar a análise
        - Frequência de reavaliação
        
        Seja profissional, objetivo e baseie-se nos dados fornecidos. Use linguagem clara e estruturada.
        `;
        
        return await analyzer.analyze(prompt);
    }
    
    async compareProviders(ticker, data) {
        const results = {};
        
        // Testar todos os provedores configurados
        for (const [provider, analyzer] of Object.entries(this.analyzers)) {
            if (analyzer) {
                try {
                    results[provider] = await this.deepAnalysis(ticker, data, provider);
                } catch (error) {
                    console.error(`Error with ${provider}:`, error);
                    results[provider] = { error: error.message };
                }
            }
        }
        
        return results;
    }
    
    getFromCache(key) {
        const cached = this.config.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.config.cacheTimeout) {
            return cached.data;
        }
        return null;
    }
    
    setCache(key, data) {
        this.config.cache.set(key, {
            data: data,
            timestamp: Date.now()
        });
        
        // Limpar cache antigo periodicamente
        if (this.config.cache.size > 100) {
            const firstKey = this.config.cache.keys().next().value;
            this.config.cache.delete(firstKey);
        }
    }
}

// Implementações específicas para cada provedor

class GPT4FinanceAnalyzer {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.openai.com/v1/chat/completions';
        this.model = 'gpt-4-turbo-preview';
    }
    
    async analyze(prompt) {
        const response = await fetch(this.baseURL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.model,
                messages: [
                    {
                        role: 'system',
                        content: 'Você é um analista financeiro sênior especializado em mercados brasileiros com 20 anos de experiência. Seja profissional, preciso e baseie suas análises em dados concretos.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 2000,
                presence_penalty: 0,
                frequency_penalty: 0
            })
        });
        
        const data = await response.json();
        return data.choices[0].message.content;
    }
}

class ClaudeFinanceAnalyzer {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.anthropic.com/v1/messages';
        this.model = 'claude-3-sonnet-20240229';
    }
    
    async analyze(prompt) {
        const response = await fetch(this.baseURL, {
            method: 'POST',
            headers: {
                'x-api-key': this.apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                model: this.model,
                max_tokens: 2000,
                messages: [{
                    role: 'user',
                    content: prompt
                }]
            })
        });
        
        const data = await response.json();
        return data.content[0].text;
    }
}

class GeminiFinanceAnalyzer {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
    }
    
    async analyze(prompt) {
        const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Você é um analista financeiro sênior especializado em mercados brasileiros. ${prompt}`
                    }]
                }]
            })
        });
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }
}

// Enhanced AI Engine com LLM Integration
class EnhancedAIEngine extends AIAnalysisEngine {
    constructor(llmConfig = {}) {
        super();
        this.llmIntegration = new FinanceLLMIntegration(llmConfig);
    }
    
    async analyzeCompany(ticker, realData) {
        try {
            // Análise tradicional rápida
            const traditionalAnalysis = await super.analyzeCompany(ticker, realData);
            
            // Análise profunda com LLM
            const llmAnalysis = await this.llmIntegration.deepAnalysis(ticker, realData);
            
            // Combinar resultados
            return {
                ...traditionalAnalysis,
                llmAnalysis: llmAnalysis,
                enhanced: true,
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('Error in enhanced analysis:', error);
            // Fallback para análise tradicional
            return super.analyzeCompany(ticker, realData);
        }
    }
    
    async compareLLMProviders(ticker, realData) {
        return await this.llmIntegration.compareProviders(ticker, realData);
    }
}

// Export classes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        FinanceLLMIntegration,
        EnhancedAIEngine,
        GPT4FinanceAnalyzer,
        ClaudeFinanceAnalyzer,
        GeminiFinanceAnalyzer
    };
} else if (typeof window !== 'undefined') {
    window.FinanceLLMIntegration = FinanceLLMIntegration;
    window.EnhancedAIEngine = EnhancedAIEngine;
}
