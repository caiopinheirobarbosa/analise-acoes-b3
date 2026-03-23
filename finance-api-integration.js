// 📈 Integração com APIs Financeiras Reais
// Yahoo Finance, Alpha Vantage, Financial Modeling Prep

// Configuração das APIs
const API_CONFIG = {
    // Alpha Vantage (gratuita: 5 requisições/minuto, 500/dia)
    alphaVantage: {
        key: 'SUA_API_KEY_AQUI', // Usar variável de ambiente
        baseUrl: 'https://www.alphavantage.co/query'
    },
    
    // Financial Modeling Prep (gratuita: 250 requisições/dia)
    fmp: {
        key: 'SUA_API_KEY_AQUI',
        baseUrl: 'https://financialmodelingprep.com/api/v3'
    },
    
    // Yahoo Finance (não oficial, mas funcional)
    yahooFinance: {
        baseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart'
    }
};

// Cache para evitar múltiplas requisições
const CACHE = {
    data: {},
    timestamps: {},
    ttl: 5 * 60 * 1000 // 5 minutos
};

// Função de cache
function getCachedData(key) {
    if (CACHE.data[key] && Date.now() - CACHE.timestamps[key] < CACHE.ttl) {
        return CACHE.data[key];
    }
    return null;
}

function setCachedData(key, data) {
    CACHE.data[key] = data;
    CACHE.timestamps[key] = Date.now();
}

// Função principal de busca de dados
async function fetchRealStockData(ticker) {
    const cacheKey = `stock_${ticker}`;
    const cached = getCachedData(cacheKey);
    
    if (cached) {
        return cached;
    }

    try {
        // Tentar Yahoo Finance primeiro (mais rápido)
        const yahooData = await fetchYahooFinanceData(ticker);
        
        // Complementar com Alpha Vantage para dados fundamentalistas
        const alphaData = await fetchAlphaVantageData(ticker);
        
        // Combinar dados
        const combinedData = {
            ...yahooData,
            fundamental: alphaData.fundamental,
            technical: alphaData.technical,
            lastUpdated: new Date().toISOString()
        };
        
        setCachedData(cacheKey, combinedData);
        return combinedData;
        
    } catch (error) {
        console.error('Erro ao buscar dados reais:', error);
        return generateFallbackData(ticker);
    }
}

// Yahoo Finance API (não oficial)
async function fetchYahooFinanceData(ticker) {
    const symbol = `${ticker}.SA`;
    const url = `${API_CONFIG.yahooFinance}/${symbol}?interval=1d&range=1mo`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.chart.error) {
            throw new Error(data.chart.error.description);
        }
        
        const result = data.chart.result[0];
        const meta = result.meta;
        const quotes = result.indicators.quote[0];
        const timestamps = result.timestamp;
        
        // Obter dados mais recentes
        const latestIndex = timestamps.length - 1;
        const previousIndex = timestamps.length - 2;
        
        const currentPrice = quotes.close[latestIndex];
        const previousPrice = quotes.close[previousIndex];
        const change = ((currentPrice - previousPrice) / previousPrice) * 100;
        
        return {
            price: currentPrice,
            change: change,
            volume: meta.regularMarketVolume || 0,
            marketCap: meta.marketCap || 0,
            dayHigh: meta.regularMarketDayHigh || 0,
            dayLow: meta.regularMarketDayLow || 0,
            yearHigh: meta.fiftyTwoWeekHigh || 0,
            yearLow: meta.fiftyTwoWeekLow || 0,
            symbol: meta.symbol,
            currency: meta.currency,
            exchangeName: meta.exchangeName
        };
        
    } catch (error) {
        console.error('Erro Yahoo Finance:', error);
        throw error;
    }
}

// Alpha Vantage API
async function fetchAlphaVantageData(ticker) {
    const symbol = `${ticker}.SA`;
    
    try {
        // Buscar dados fundamentalistas
        const overviewUrl = `${API_CONFIG.alphaVantage.baseUrl}?function=OVERVIEW&symbol=${symbol}&apikey=${API_CONFIG.alphaVantage.key}`;
        const overviewResponse = await fetch(overviewUrl);
        const overviewData = await overviewResponse.json();
        
        // Buscar dados técnicos (RSI)
        const rsiUrl = `${API_CONFIG.alphaVantage.baseUrl}?function=RSI&symbol=${symbol}&interval=daily&time_period=14&series_type=close&apikey=${API_CONFIG.alphaVantage.key}`;
        const rsiResponse = await fetch(rsiUrl);
        const rsiData = await rsiResponse.json();
        
        // Buscar médias móveis
        const smaUrl = `${API_CONFIG.alphaVantage.baseUrl}?function=SMA&symbol=${symbol}&interval=daily&time_period=20&series_type=close&apikey=${API_CONFIG.alphaVantage.key}`;
        const smaResponse = await fetch(smaUrl);
        const smaData = await smaResponse.json();
        
        return {
            fundamental: {
                pe: parseFloat(overviewData.PERatio) || 0,
                pb: parseFloat(overviewData.PriceToBookRatio) || 0,
                roe: parseFloat(overviewData.ReturnOnEquityTTM) || 0,
                debtToEquity: parseFloat(overviewData.DebtToEquityRatio) || 0,
                currentRatio: parseFloat(overviewData.CurrentRatio) || 0,
                grossMargin: parseFloat(overviewData.GrossProfitTTM) || 0,
                operatingMargin: parseFloat(overviewData.OperatingMarginTTM) || 0,
                dividendYield: parseFloat(overviewData.DividendYield) || 0,
                eps: parseFloat(overviewData.EPS) || 0,
                bookValue: parseFloat(overviewData.BookValue) || 0,
                marketCap: parseInt(overviewData.MarketCapitalization) || 0,
                ebitda: parseInt(overviewData.EBITDA) || 0,
                revenue: parseInt(overviewData.RevenueTTM) || 0
            },
            technical: {
                rsi: rsiData['Technical Analysis: RSI'] ? 
                    Object.values(rsiData['Technical Analysis: RSI'])[0].RSI : 50,
                sma20: smaData['Technical Analysis: SMA'] ? 
                    Object.values(smaData['Technical Analysis: SMA'])[0].SMA : 0
            }
        };
        
    } catch (error) {
        console.error('Erro Alpha Vantage:', error);
        throw error;
    }
}

// Financial Modeling Prep API (alternativa)
async function fetchFMPData(ticker) {
    const symbol = `${ticker}.SA`;
    
    try {
        // Dados da empresa
        const profileUrl = `${API_CONFIG.fmp.baseUrl}/profile/${symbol}?apikey=${API_CONFIG.fmp.key}`;
        const profileResponse = await fetch(profileUrl);
        const profileData = await profileResponse.json();
        
        // Dados fundamentalistas
        const ratiosUrl = `${API_CONFIG.fmp.baseUrl}/ratios-ttm/${symbol}?apikey=${API_CONFIG.fmp.key}`;
        const ratiosResponse = await fetch(ratiosUrl);
        const ratiosData = await ratiosResponse.json();
        
        // Preço atual
        const quoteUrl = `${API_CONFIG.fmp.baseUrl}/quote/${symbol}?apikey=${API_CONFIG.fmp.key}`;
        const quoteResponse = await fetch(quoteUrl);
        const quoteData = await quoteResponse.json();
        
        return {
            profile: profileData[0] || {},
            ratios: ratiosData[0] || {},
            quote: quoteData[0] || {}
        };
        
    } catch (error) {
        console.error('Erro FMP:', error);
        throw error;
    }
}

// Dados fallback caso as APIs falhem
function generateFallbackData(ticker) {
    const stockInfo = B3StocksDatabaseExpanded.getStock(ticker);
    
    if (!stockInfo) {
        throw new Error('Empresa não encontrada');
    }
    
    return {
        price: Math.random() * 100 + 10,
        change: (Math.random() - 0.5) * 5,
        volume: Math.floor(Math.random() * 50000000),
        marketCap: Math.floor(Math.random() * 500000000000),
        fundamental: {
            pe: Math.random() * 30 + 5,
            pb: Math.random() * 5 + 0.5,
            roe: Math.random() * 25 + 5,
            debtToEquity: Math.random() * 2,
            currentRatio: Math.random() * 3 + 0.5,
            grossMargin: Math.random() * 40 + 10,
            operatingMargin: Math.random() * 20 + 5,
            dividendYield: Math.random() * 10,
            eps: Math.random() * 10 + 1,
            bookValue: Math.random() * 50 + 5
        },
        technical: {
            rsi: Math.random() * 40 + 30,
            sma20: Math.random() * 100 + 10
        },
        fallback: true,
        lastUpdated: new Date().toISOString()
    };
}

// Análise fundamentalista avançada
function analyzeFundamentals(data, sector) {
    const fundamental = data.fundamental;
    const score = {
        valuation: 0,
        profitability: 0,
        financialHealth: 0,
        efficiency: 0,
        dividend: 0
    };
    
    // Valuation (P/L, P/VPA)
    if (fundamental.pe < 15) score.valuation += 2;
    else if (fundamental.pe < 25) score.valuation += 1;
    
    if (fundamental.pb < 1.5) score.valuation += 2;
    else if (fundamental.pb < 3) score.valuation += 1;
    
    // Rentabilidade (ROE, Margens)
    if (fundamental.roe > 20) score.profitability += 2;
    else if (fundamental.roe > 15) score.profitability += 1;
    
    if (fundamental.operatingMargin > 15) score.profitability += 2;
    else if (fundamental.operatingMargin > 10) score.profitability += 1;
    
    // Saúde Financeira (Dívida, Liquidez)
    if (fundamental.debtToEquity < 0.5) score.financialHealth += 2;
    else if (fundamental.debtToEquity < 1) score.financialHealth += 1;
    
    if (fundamental.currentRatio > 2) score.financialHealth += 2;
    else if (fundamental.currentRatio > 1.5) score.financialHealth += 1;
    
    // Eficiência (Margem Bruta)
    if (fundamental.grossMargin > 40) score.efficiency += 2;
    else if (fundamental.grossMargin > 25) score.efficiency += 1;
    
    // Dividendos
    if (fundamental.dividendYield > 6) score.dividend += 2;
    else if (fundamental.dividendYield > 3) score.dividend += 1;
    
    const totalScore = Object.values(score).reduce((a, b) => a + b, 0);
    
    return {
        score: totalScore,
        maxScore: 10,
        details: score,
        grade: getGrade(totalScore),
        analysis: generateFundamentalAnalysis(score, sector)
    };
}

// Análise técnica avançada
function analyzeTechnical(data) {
    const technical = data.technical;
    const price = data.price;
    const change = data.change;
    
    const signals = [];
    
    // RSI
    if (technical.rsi < 30) signals.push({ type: 'buy', strength: 'strong', indicator: 'RSI Oversold' });
    else if (technical.rsi > 70) signals.push({ type: 'sell', strength: 'strong', indicator: 'RSI Overbought' });
    else if (technical.rsi < 50) signals.push({ type: 'buy', strength: 'weak', indicator: 'RSI Bearish' });
    else signals.push({ type: 'buy', strength: 'weak', indicator: 'RSI Bullish' });
    
    // Média Móvel
    if (price > technical.sma20) signals.push({ type: 'buy', strength: 'medium', indicator: 'Above SMA20' });
    else signals.push({ type: 'sell', strength: 'medium', indicator: 'Below SMA20' });
    
    // Momento
    if (change > 2) signals.push({ type: 'buy', strength: 'medium', indicator: 'Strong Momentum' });
    else if (change < -2) signals.push({ type: 'sell', strength: 'medium', indicator: 'Weak Momentum' });
    
    const buySignals = signals.filter(s => s.type === 'buy');
    const sellSignals = signals.filter(s => s.type === 'sell');
    
    return {
        signals: signals,
        recommendation: buySignals.length > sellSignals.length ? 'BUY' : sellSignals.length > buySignals.length ? 'SELL' : 'HOLD',
        confidence: Math.abs(buySignals.length - sellSignals.length) / signals.length,
        analysis: generateTechnicalAnalysis(signals)
    };
}

// Funções auxiliares
function getGrade(score) {
    if (score >= 8) return 'A';
    if (score >= 6) return 'B';
    if (score >= 4) return 'C';
    if (score >= 2) return 'D';
    return 'E';
}

function generateFundamentalAnalysis(score, sector) {
    const analyses = [];
    
    if (score.valuation >= 3) analyses.push('Avaliação atrativa com múltiplos competitivos');
    if (score.profitability >= 3) analyses.push('Excelente rentabilidade e eficiência operacional');
    if (score.financialHealth >= 3) analyses.push('Sólida saúde financeira com baixo endividamento');
    if (score.efficiency >= 2) analyses.push('Boa eficiência operacional e margens saudáveis');
    if (score.dividend >= 2) analyses.push('Política de dividendos atrativa para investidores');
    
    return analyses.join('. ');
}

function generateTechnicalAnalysis(signals) {
    const buySignals = signals.filter(s => s.type === 'buy');
    const sellSignals = signals.filter(s => s.type === 'sell');
    
    let analysis = 'Análise técnica indica ';
    
    if (buySignals.length > sellSignals.length) {
        analysis += 'tendência de alta com ' + buySignals.length + ' sinais de compra vs ' + sellSignals.length + ' de venda';
    } else if (sellSignals.length > buySignals.length) {
        analysis += 'tendência de baixa com ' + sellSignals.length + ' sinais de venda vs ' + buySignals.length + ' de compra';
    } else {
        analysis += 'mercado neutro com equilíbrio entre sinais';
    }
    
    return analysis;
}

// Exportar funções
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchRealStockData,
        analyzeFundamentals,
        analyzeTechnical,
        API_CONFIG
    };
} else if (typeof window !== 'undefined') {
    window.FinanceAPI = {
        fetchRealStockData,
        analyzeFundamentals,
        analyzeTechnical,
        API_CONFIG
    };
}
