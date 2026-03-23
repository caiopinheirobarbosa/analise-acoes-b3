// 🤖 Motor de IA para Análise Financeira Avançada
// Sistema inteligente para recomendações de investimento

class AIAnalysisEngine {
    constructor() {
        this.models = {
            fundamental: new FundamentalAnalyzer(),
            technical: new TechnicalAnalyzer(),
            sentiment: new SentimentAnalyzer(),
            risk: new RiskAnalyzer(),
            valuation: new ValuationAnalyzer()
        };
        
        this.weights = {
            fundamental: 0.35,
            technical: 0.25,
            sentiment: 0.20,
            risk: 0.15,
            valuation: 0.05
        };
    }

    async analyzeCompany(ticker, realData) {
        try {
            console.log(`🔍 Iniciando análise IA para ${ticker}...`);
            
            // Análises individuais
            const fundamentalAnalysis = await this.models.fundamental.analyze(realData);
            const technicalAnalysis = await this.models.technical.analyze(realData);
            const sentimentAnalysis = await this.models.sentiment.analyze(ticker);
            const riskAnalysis = await this.models.risk.analyze(realData);
            const valuationAnalysis = await this.models.valuation.analyze(realData);
            
            // Combinar análises
            const combinedScore = this.combineAnalyses({
                fundamental: fundamentalAnalysis,
                technical: technicalAnalysis,
                sentiment: sentimentAnalysis,
                risk: riskAnalysis,
                valuation: valuationAnalysis
            });
            
            // Gerar recomendação final
            const recommendation = this.generateRecommendation(combinedScore, realData);
            
            // Criar relatório completo
            const report = {
                ticker: ticker,
                timestamp: new Date().toISOString(),
                analyses: {
                    fundamental: fundamentalAnalysis,
                    technical: technicalAnalysis,
                    sentiment: sentimentAnalysis,
                    risk: riskAnalysis,
                    valuation: valuationAnalysis
                },
                combinedScore: combinedScore,
                recommendation: recommendation,
                confidence: this.calculateConfidence(combinedScore),
                keyInsights: this.extractKeyInsights(combinedScore),
                risks: this.identifyKeyRisks(combinedScore),
                opportunities: this.identifyOpportunities(combinedScore)
            };
            
            console.log(`✅ Análise IA concluída para ${ticker}`);
            return report;
            
        } catch (error) {
            console.error(`❌ Erro na análise IA para ${ticker}:`, error);
            throw error;
        }
    }
    
    combineAnalyses(analyses) {
        const scores = {
            fundamental: analyses.fundamental.score / 10,
            technical: analyses.technical.score / 10,
            sentiment: analyses.sentiment.score / 10,
            risk: analyses.risk.score / 10,
            valuation: analyses.valuation.score / 10
        };
        
        const weightedScore = Object.keys(scores).reduce((total, key) => {
            return total + (scores[key] * this.weights[key]);
        }, 0);
        
        return {
            overall: weightedScore,
            breakdown: scores,
            weighted: Object.keys(scores).reduce((obj, key) => {
                obj[key] = scores[key] * this.weights[key];
                return obj;
            }, {})
        };
    }
    
    generateRecommendation(score, data) {
        const { overall, breakdown } = score;
        
        // Calcular preço base com base em fundamentos
        const basePrice = data.price || 50;
        const peRatio = data.pe || 15;
        const roe = data.roe || 10;
        const dividend = data.dividend || 2;
        
        // Cálculo mais realista do preço justo
        let fairPrice = basePrice;
        
        // Ajuste baseado no P/L (P/L ideal: 12-15)
        if (peRatio < 12) {
            fairPrice *= 1.20; // 20% acima se P/L baixo
        } else if (peRatio > 20) {
            fairPrice *= 0.85; // 15% abaixo se P/L alto
        }
        
        // Ajuste baseado no ROE (ROE ideal: >15%)
        if (roe > 20) {
            fairPrice *= 1.15; // 15% acima se ROE excelente
        } else if (roe < 10) {
            fairPrice *= 0.90; // 10% abaixo se ROE baixo
        }
        
        // Ajuste baseado em dividendos (Yield ideal: >4%)
        if (dividend > 6) {
            fairPrice *= 1.10; // 10% acima se dividendos altos
        }
        
        let recommendation = {
            action: 'HOLD',
            confidence: 'medium',
            targetPrice: fairPrice,
            potential: ((fairPrice / basePrice - 1) * 100).toFixed(1),
            timeframe: '12 meses',
            reasoning: []
        };
        
        // Lógica de recomendação baseada no score geral
        if (overall >= 0.8) {
            recommendation.action = 'STRONG_BUY';
            recommendation.confidence = 'high';
            recommendation.targetPrice = fairPrice * 1.10; // 10% adicional sobre preço justo
            recommendation.potential = ((recommendation.targetPrice / basePrice - 1) * 100).toFixed(1);
            recommendation.reasoning.push('Score geral excelente (>80%)');
        } else if (overall >= 0.65) {
            recommendation.action = 'BUY';
            recommendation.confidence = 'medium';
            recommendation.targetPrice = fairPrice * 1.05; // 5% adicional sobre preço justo
            recommendation.potential = ((recommendation.targetPrice / basePrice - 1) * 100).toFixed(1);
            recommendation.reasoning.push('Score geral bom (>65%)');
        } else if (overall >= 0.4) {
            recommendation.action = 'HOLD';
            recommendation.confidence = 'medium';
            recommendation.targetPrice = fairPrice; // Preço justo
            recommendation.potential = ((recommendation.targetPrice / basePrice - 1) * 100).toFixed(1);
            recommendation.reasoning.push('Score geral moderado (>40%)');
        } else {
            recommendation.action = 'SELL';
            recommendation.confidence = 'high';
            recommendation.targetPrice = fairPrice * 0.90; // 10% abaixo do preço justo
            recommendation.potential = ((recommendation.targetPrice / basePrice - 1) * 100).toFixed(1);
            recommendation.reasoning.push('Score geral baixo (<40%)');
        }
        
        // Adicionar reasoning específico com base nos fundamentos
        if (peRatio < 12) {
            recommendation.reasoning.push(`P/L atrativo (${peRatio.toFixed(1)}x abaixo da média)`);
        } else if (peRatio > 20) {
            recommendation.reasoning.push(`P/L elevado (${peRatio.toFixed(1)}x acima da média)`);
        }
        
        if (roe > 20) {
            recommendation.reasoning.push(`ROE excelente (${roe.toFixed(1)}% - alta rentabilidade)`);
        } else if (roe < 10) {
            recommendation.reasoning.push(`ROE baixo (${roe.toFixed(1)}% - rentabilidade limitada)`);
        }
        
        if (dividend > 6) {
            recommendation.reasoning.push(`Dividendos atrativos (${dividend.toFixed(1)}% - yield elevado)`);
        }
        
        if (breakdown.fundamental > 0.7) {
            recommendation.reasoning.push('Fundamentos sólidos e consistentes');
        }
        if (breakdown.technical > 0.7) {
            recommendation.reasoning.push('Indicadores técnicos favoráveis');
        }
        if (breakdown.sentiment > 0.7) {
            recommendation.reasoning.push('Sentimento de mercado positivo');
        }
        if (breakdown.risk < 0.3) {
            recommendation.reasoning.push('Nível de risco controlado');
        }
        
        // Adicionar justificativa do preço alvo
        const premium = ((recommendation.targetPrice / basePrice - 1) * 100).toFixed(1);
        if (recommendation.action.includes('BUY')) {
            recommendation.reasoning.push(`Preço alvo com potencial de +${premium}% baseado em fundamentos`);
        } else if (recommendation.action === 'SELL') {
            recommendation.reasoning.push(`Preço alvo ${premium}% abaixo do preço atual por sobrevalorização`);
        } else {
            recommendation.reasoning.push(`Preço alvo justo baseado em múltiplos fundamentais`);
        }
        
        // Calcular confiança baseada na consistência dos fatores
        const consistencyScore = this.calculateConsistencyScore(breakdown, peRatio, roe, dividend);
        if (consistencyScore > 0.8) {
            recommendation.confidence = 'high';
        } else if (consistencyScore < 0.5) {
            recommendation.confidence = 'low';
        }
        
        return recommendation;
    }
    
    calculateConsistencyScore(breakdown, peRatio, roe, dividend) {
        let consistency = 0;
        let factors = 0;
        
        // Consistência dos fundamentos
        if (breakdown.fundamental > 0.6) {
            consistency += breakdown.fundamental;
            factors++;
        }
        
        // Consistência do preço justo
        if (peRatio >= 10 && peRatio <= 18) {
            consistency += 0.8;
            factors++;
        }
        
        // Consistência do ROE
        if (roe >= 12 && roe <= 25) {
            consistency += 0.8;
            factors++;
        }
        
        // Consistência dos dividendos
        if (dividend >= 3 && dividend <= 8) {
            consistency += 0.6;
            factors++;
        }
        
        // Consistência técnica
        if (breakdown.technical > 0.6) {
            consistency += breakdown.technical * 0.7;
            factors++;
        }
        
        return factors > 0 ? consistency / factors : 0.5;
    }
    
    calculateConfidence(score) {
        const variance = Object.values(score.breakdown).reduce((sum, val) => {
            return sum + Math.pow(val - score.overall, 2);
        }, 0) / Object.keys(score.breakdown).length;
        
        const confidence = Math.max(0, 1 - variance);
        
        if (confidence > 0.8) return 'high';
        if (confidence > 0.5) return 'medium';
        return 'low';
    }
    
    extractKeyInsights(score) {
        const insights = [];
        
        if (score.breakdown.fundamental > 0.8) {
            insights.push('🏆 Fundamentos excepcionais - empresa com sólida saúde financeira');
        }
        if (score.breakdown.technical > 0.8) {
            insights.push('📈 Momento técnico forte - tendência de alta confirmada');
        }
        if (score.breakdown.sentiment > 0.8) {
            insights.push('💭 Sentimento positivo - mercado otimista com a empresa');
        }
        if (score.breakdown.risk < 0.2) {
            insights.push('🛡️ Baixo risco - perfil conservador e previsível');
        }
        if (score.breakdown.valuation > 0.8) {
            insights.push('💰 Avaliação atrativa - múltiplos abaixo da média do setor');
        }
        
        return insights;
    }
    
    identifyKeyRisks(score) {
        const risks = [];
        
        if (score.breakdown.fundamental < 0.4) {
            risks.push('⚠️ Fundamentos fracos - atenção para saúde financeira');
        }
        if (score.breakdown.technical < 0.4) {
            risks.push('⚠️ Sinais técnicos negativos - possível reversão');
        }
        if (score.breakdown.sentiment < 0.4) {
            risks.push('⚠️ Sentimento negativo - mercado pessimista');
        }
        if (score.breakdown.risk > 0.7) {
            risks.push('⚠️ Alto risco - volatilidade elevada');
        }
        if (score.breakdown.valuation < 0.4) {
            risks.push('⚠️ Avaliação cara - múltiplos elevados');
        }
        
        return risks;
    }
    
    identifyOpportunities(score) {
        const opportunities = [];
        
        if (score.breakdown.fundamental > 0.6 && score.breakdown.valuation < 0.4) {
            opportunities.push('🎯 Oportunidade valor - bons fundamentos com avaliação atrativa');
        }
        if (score.breakdown.technical > 0.6 && score.breakdown.sentiment < 0.4) {
            opportunities.push('🎯 Contrarian - sinais técnicos positivos vs sentimento negativo');
        }
        if (score.breakdown.risk < 0.3 && score.breakdown.fundamental > 0.6) {
            opportunities.push('🎯 Baixo risco/alto retorno - perfil conservador com bons fundamentos');
        }
        
        return opportunities;
    }
}

// Analisador Fundamentalista
class FundamentalAnalyzer {
    async analyze(data) {
        const fundamental = data.fundamental;
        
        const metrics = {
            profitability: this.analyzeProfitability(fundamental),
            valuation: this.analyzeValuation(fundamental),
            financialHealth: this.analyzeFinancialHealth(fundamental),
            efficiency: this.analyzeEfficiency(fundamental),
            growth: this.analyzeGrowth(fundamental)
        };
        
        const score = Object.values(metrics).reduce((sum, val) => sum + val.score, 0) / 5;
        
        return {
            score: score * 10,
            metrics: metrics,
            grade: this.getGrade(score),
            insights: this.generateFundamentalInsights(metrics)
        };
    }
    
    analyzeProfitability(fundamental) {
        const roe = fundamental.roe || 0;
        const operatingMargin = fundamental.operatingMargin || 0;
        const grossMargin = fundamental.grossMargin || 0;
        
        let score = 0;
        let insights = [];
        
        if (roe > 20) { score += 3; insights.push('ROE excepcional'); }
        else if (roe > 15) { score += 2; insights.push('ROE bom'); }
        else if (roe > 10) { score += 1; insights.push('ROE razoável'); }
        
        if (operatingMargin > 20) { score += 2; insights.push('Margem operacional excelente'); }
        else if (operatingMargin > 15) { score += 1; insights.push('Margem operacional boa'); }
        
        if (grossMargin > 50) { score += 1; insights.push('Margem bruta saudável'); }
        
        return { score: Math.min(score, 5), insights };
    }
    
    analyzeValuation(fundamental) {
        const pe = fundamental.pe || 0;
        const pb = fundamental.pb || 0;
        
        let score = 0;
        let insights = [];
        
        if (pe < 15) { score += 3; insights.push('P/L atrativo'); }
        else if (pe < 25) { score += 2; insights.push('P/L razoável'); }
        else if (pe < 35) { score += 1; insights.push('P/L elevado'); }
        
        if (pb < 1.5) { score += 2; insights.push('P/VPA atrativo'); }
        else if (pb < 3) { score += 1; insights.push('P/VPA razoável'); }
        
        return { score: Math.min(score, 5), insights };
    }
    
    analyzeFinancialHealth(fundamental) {
        const debtToEquity = fundamental.debtToEquity || 0;
        const currentRatio = fundamental.currentRatio || 0;
        
        let score = 0;
        let insights = [];
        
        if (debtToEquity < 0.5) { score += 3; insights.push('Baixo endividamento'); }
        else if (debtToEquity < 1) { score += 2; insights.push('Endividamento moderado'); }
        else if (debtToEquity < 2) { score += 1; insights.push('Endividamento elevado'); }
        
        if (currentRatio > 2) { score += 2; insights.push('Excelente liquidez'); }
        else if (currentRatio > 1.5) { score += 1; insights.push('Boa liquidez'); }
        
        return { score: Math.min(score, 5), insights };
    }
    
    analyzeEfficiency(fundamental) {
        // Análise baseada em margens e indicadores de eficiência
        const grossMargin = fundamental.grossMargin || 0;
        const operatingMargin = fundamental.operatingMargin || 0;
        
        let score = 0;
        let insights = [];
        
        if (grossMargin > 40) { score += 2; insights.push('Alta eficiência operacional'); }
        else if (grossMargin > 25) { score += 1; insights.push('Eficiência moderada'); }
        
        if (operatingMargin > 15) { score += 1; insights.push('Boa gestão de custos'); }
        
        return { score: Math.min(score, 5), insights };
    }
    
    analyzeGrowth(fundamental) {
        // Análise de crescimento (simulada - precisaria de dados históricos)
        let score = 2; // Base neutro
        let insights = ['Análise de crescimento requer dados históricos'];
        
        return { score, insights };
    }
    
    getGrade(score) {
        if (score >= 0.8) return 'A';
        if (score >= 0.6) return 'B';
        if (score >= 0.4) return 'C';
        if (score >= 0.2) return 'D';
        return 'E';
    }
    
    generateFundamentalInsights(metrics) {
        const insights = [];
        
        Object.keys(metrics).forEach(key => {
            insights.push(...metrics[key].insights);
        });
        
        return insights;
    }
}

// Analisador Técnico
class TechnicalAnalyzer {
    async analyze(data) {
        const technical = data.technical;
        const price = data.price;
        const change = data.change;
        
        const indicators = {
            rsi: this.analyzeRSI(technical.rsi),
            momentum: this.analyzeMomentum(change),
            movingAverages: this.analyzeMovingAverages(price, technical.sma20),
            volume: this.analyzeVolume(data.volume),
            volatility: this.analyzeVolatility(price, data.yearHigh, data.yearLow)
        };
        
        const score = Object.values(indicators).reduce((sum, val) => sum + val.score, 0) / 5;
        
        return {
            score: score * 10,
            indicators: indicators,
            signals: this.generateSignals(indicators),
            trend: this.identifyTrend(indicators),
            insights: this.generateTechnicalInsights(indicators)
        };
    }
    
    analyzeRSI(rsi) {
        if (rsi < 30) return { score: 5, signal: 'buy', insight: 'RSI indica sobrevenda - oportunidade de compra' };
        if (rsi > 70) return { score: 1, signal: 'sell', insight: 'RSI indica sobrecompra - cuidado' };
        if (rsi < 50) return { score: 3, signal: 'neutral', insight: 'RSI neutro/baixo' };
        return { score: 3, signal: 'neutral', insight: 'RSI neutro' };
    }
    
    analyzeMomentum(change) {
        if (change > 3) return { score: 5, signal: 'buy', insight: 'Forte momento de alta' };
        if (change > 1) return { score: 4, signal: 'buy', insight: 'Momento positivo' };
        if (change < -3) return { score: 1, signal: 'sell', insight: 'Forte momento de baixa' };
        if (change < -1) return { score: 2, signal: 'sell', insight: 'Momento negativo' };
        return { score: 3, signal: 'neutral', insight: 'Momento neutro' };
    }
    
    analyzeMovingAverages(price, sma20) {
        if (price > sma20 * 1.05) return { score: 4, signal: 'buy', insight: 'Preço bem acima da média móvel' };
        if (price > sma20) return { score: 3, signal: 'buy', insight: 'Preço acima da média móvel' };
        if (price < sma20 * 0.95) return { score: 2, signal: 'sell', insight: 'Preço bem abaixo da média móvel' };
        return { score: 3, signal: 'neutral', insight: 'Preço próximo da média móvel' };
    }
    
    analyzeVolume(volume) {
        // Análise simplificada de volume
        const avgVolume = 10000000; // Média simulada
        if (volume > avgVolume * 1.5) return { score: 4, signal: 'buy', insight: 'Volume elevado - confirmação do movimento' };
        if (volume > avgVolume) return { score: 3, signal: 'neutral', insight: 'Volume normal' };
        return { score: 2, signal: 'neutral', insight: 'Volume baixo' };
    }
    
    analyzeVolatility(price, yearHigh, yearLow) {
        const range = yearHigh - yearLow;
        const position = (price - yearLow) / range;
        
        if (position > 0.8) return { score: 2, signal: 'sell', insight: 'Próximo da máxima do ano - cuidado' };
        if (position < 0.2) return { score: 4, signal: 'buy', insight: 'Próximo da mínima do ano - oportunidade' };
        return { score: 3, signal: 'neutral', insight: 'Na faixa normal do ano' };
    }
    
    generateSignals(indicators) {
        const signals = Object.values(indicators).map(ind => ind.signal);
        const buySignals = signals.filter(s => s === 'buy').length;
        const sellSignals = signals.filter(s => s === 'sell').length;
        
        if (buySignals > sellSignals) return 'BUY';
        if (sellSignals > buySignals) return 'SELL';
        return 'HOLD';
    }
    
    identifyTrend(indicators) {
        const signals = Object.values(indicators).map(ind => ind.signal);
        const positiveSignals = signals.filter(s => s === 'buy').length;
        
        if (positiveSignals >= 3) return 'strong_uptrend';
        if (positiveSignals >= 2) return 'uptrend';
        if (positiveSignals <= 1) return 'downtrend';
        return 'sideways';
    }
    
    generateTechnicalInsights(indicators) {
        return Object.values(indicators).map(ind => ind.insight);
    }
}

// Analisador de Sentimento (simplificado)
class SentimentAnalyzer {
    async analyze(ticker) {
        // Simulação de análise de sentimento
        // Em produção, integraria com APIs de notícias, redes sociais, etc.
        
        const sentimentScore = Math.random(); // Simulação
        
        return {
            score: sentimentScore * 10,
            sentiment: sentimentScore > 0.6 ? 'positive' : sentimentScore < 0.4 ? 'negative' : 'neutral',
            confidence: 'medium',
            sources: ['Notícias', 'Redes Sociais', 'Análises de mercado'],
            insights: this.generateSentimentInsights(sentimentScore)
        };
    }
    
    generateSentimentInsights(score) {
        if (score > 0.7) return ['Sentimento muito positivo', 'Mercado otimista'];
        if (score > 0.5) return ['Sentimento moderadamente positivo'];
        if (score < 0.3) return ['Sentimento negativo', 'Mercado pessimista'];
        return ['Sentimento neutro'];
    }
}

// Analisador de Risco
class RiskAnalyzer {
    async analyze(data) {
        const fundamental = data.fundamental;
        const technical = data.technical;
        
        const riskFactors = {
            financial: this.analyzeFinancialRisk(fundamental),
            market: this.analyzeMarketRisk(data),
            operational: this.analyzeOperationalRisk(fundamental),
            liquidity: this.analyzeLiquidityRisk(fundamental)
        };
        
        const avgRisk = Object.values(riskFactors).reduce((sum, val) => sum + val.score, 0) / 4;
        const riskScore = 1 - avgRisk; // Inverter: menor risco = maior score
        
        return {
            score: riskScore * 10,
            riskLevel: this.getRiskLevel(avgRisk),
            factors: riskFactors,
            recommendations: this.generateRiskRecommendations(riskFactors)
        };
    }
    
    analyzeFinancialRisk(fundamental) {
        const debtToEquity = fundamental.debtToEquity || 0;
        const currentRatio = fundamental.currentRatio || 0;
        
        let score = 3; // Base neutro
        
        if (debtToEquity > 2) score -= 2;
        else if (debtToEquity > 1) score -= 1;
        else if (debtToEquity < 0.5) score += 1;
        
        if (currentRatio < 1) score -= 2;
        else if (currentRatio < 1.5) score -= 1;
        else if (currentRatio > 2) score += 1;
        
        return { score: Math.max(0, Math.min(5, score)), insight: 'Risco financeiro baseado em endividamento e liquidez' };
    }
    
    analyzeMarketRisk(data) {
        const volatility = this.calculateVolatility(data);
        const beta = data.beta || 1;
        
        let score = 3;
        
        if (volatility > 0.3) score -= 2;
        else if (volatility > 0.2) score -= 1;
        
        if (beta > 1.5) score -= 1;
        else if (beta < 0.8) score += 1;
        
        return { score: Math.max(0, Math.min(5, score)), insight: 'Risco de mercado baseado em volatilidade e beta' };
    }
    
    analyzeOperationalRisk(fundamental) {
        const operatingMargin = fundamental.operatingMargin || 0;
        const grossMargin = fundamental.grossMargin || 0;
        
        let score = 3;
        
        if (operatingMargin < 5) score -= 2;
        else if (operatingMargin < 10) score -= 1;
        else if (operatingMargin > 20) score += 1;
        
        return { score: Math.max(0, Math.min(5, score)), insight: 'Risco operacional baseado em margens' };
    }
    
    analyzeLiquidityRisk(fundamental) {
        const currentRatio = fundamental.currentRatio || 0;
        
        let score = 3;
        
        if (currentRatio < 1) score -= 2;
        else if (currentRatio < 1.5) score -= 1;
        else if (currentRatio > 2) score += 1;
        
        return { score: Math.max(0, Math.min(5, score)), insight: 'Risco de liquidez' };
    }
    
    calculateVolatility(data) {
        // Simulação de cálculo de volatilidade
        return Math.random() * 0.4; // 0-40%
    }
    
    getRiskLevel(avgRisk) {
        if (avgRisk < 2) return 'low';
        if (avgRisk < 3.5) return 'medium';
        return 'high';
    }
    
    generateRiskRecommendations(factors) {
        const recommendations = [];
        
        Object.keys(factors).forEach(key => {
            const factor = factors[key];
            if (factor.score < 2) {
                recommendations.push(`Atenção ao ${key}: ${factor.insight}`);
            }
        });
        
        return recommendations;
    }
}

// Analisador de Avaliação
class ValuationAnalyzer {
    async analyze(data) {
        const fundamental = data.fundamental;
        
        const metrics = {
            pe: this.analyzePE(fundamental.pe),
            pb: this.analyzePB(fundamental.pb),
            ps: this.analyzePS(fundamental.ps),
            ev: this.analyzeEV(fundamental.ev),
            dividend: this.analyzeDividend(fundamental.dividendYield)
        };
        
        const score = Object.values(metrics).reduce((sum, val) => sum + val.score, 0) / 5;
        
        return {
            score: score * 10,
            metrics: metrics,
            fairValue: this.calculateFairValue(data),
            insights: this.generateValuationInsights(metrics)
        };
    }
    
    analyzePE(pe) {
        if (!pe) return { score: 3, insight: 'P/L não disponível' };
        
        if (pe < 10) return { score: 5, insight: 'P/L muito atrativo' };
        if (pe < 15) return { score: 4, insight: 'P/L atrativo' };
        if (pe < 25) return { score: 3, insight: 'P/L razoável' };
        if (pe < 35) return { score: 2, insight: 'P/L elevado' };
        return { score: 1, insight: 'P/L muito elevado' };
    }
    
    analyzePB(pb) {
        if (!pb) return { score: 3, insight: 'P/VPA não disponível' };
        
        if (pb < 1) return { score: 5, insight: 'P/VPA muito atrativo' };
        if (pb < 1.5) return { score: 4, insight: 'P/VPA atrativo' };
        if (pb < 3) return { score: 3, insight: 'P/VPA razoável' };
        return { score: 2, insight: 'P/VPA elevado' };
    }
    
    analyzePS(ps) {
        if (!ps) return { score: 3, insight: 'P/V não disponível' };
        
        if (ps < 1) return { score: 4, insight: 'P/V atrativo' };
        if (ps < 2) return { score: 3, insight: 'P/V razoável' };
        return { score: 2, insight: 'P/V elevado' };
    }
    
    analyzeEV(ev) {
        // Análise de EV/EBITDA simplificada
        return { score: 3, insight: 'Análise EV/EBITDA requer dados adicionais' };
    }
    
    analyzeDividend(dividendYield) {
        if (!dividendYield) return { score: 2, insight: 'Sem dividendos' };
        
        if (dividendYield > 6) return { score: 5, insight: 'Dividend yield excelente' };
        if (dividendYield > 4) return { score: 4, insight: 'Dividend yield bom' };
        if (dividendYield > 2) return { score: 3, insight: 'Dividend yield razoável' };
        return { score: 2, insight: 'Dividend yield baixo' };
    }
    
    calculateFairValue(data) {
        const fundamental = data.fundamental;
        const currentPrice = data.price;
        
        // Cálculo simplificado de valor justo
        let fairValue = currentPrice;
        
        if (fundamental.pe && fundamental.pe < 15) {
            fairValue *= 1.2;
        }
        if (fundamental.pb && fundamental.pb < 1.5) {
            fairValue *= 1.1;
        }
        if (fundamental.roe && fundamental.roe > 20) {
            fairValue *= 1.15;
        }
        
        return fairValue;
    }
    
    generateValuationInsights(metrics) {
        return Object.values(metrics).map(metric => metric.insight);
    }
}

// Exportar classes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AIAnalysisEngine,
        FundamentalAnalyzer,
        TechnicalAnalyzer,
        SentimentAnalyzer,
        RiskAnalyzer,
        ValuationAnalyzer
    };
} else if (typeof window !== 'undefined') {
    window.AIAnalysisEngine = AIAnalysisEngine;
    window.FundamentalAnalyzer = FundamentalAnalyzer;
    window.TechnicalAnalyzer = TechnicalAnalyzer;
    window.SentimentAnalyzer = SentimentAnalyzer;
    window.RiskAnalyzer = RiskAnalyzer;
    window.ValuationAnalyzer = ValuationAnalyzer;
}
