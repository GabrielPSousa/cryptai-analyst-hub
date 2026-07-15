import os
import requests
from typing import TypedDict, Optional
from dotenv import load_dotenv
from langgraph.graph import StateGraph, START, END
from pydantic import BaseModel, Field

load_dotenv()

class AgentState(TypedDict):
    trade_id: str
    asset: str
    historical_data: str
    market_trend: str
    market_sentiment: str
    recommended_strategies: str

class MarketAnalysisSchema(BaseModel):
    market_trend: str = Field(..., description="Tendência geral do mercado (ex: Alta, Baixa, Lateralizado).")
    market_sentiment: str = Field(..., description="Sentimento do mercado (ex: Medo, Ganância, Neutro).")
    recommended_strategies: str = Field(..., description="Sugestão detalhada de estratégias de trade (ex: Scalping, Swing, HODL).")

def get_llm():
    openai_key = os.getenv("OPENAI_API_KEY")
    anthropic_key = os.getenv("ANTHROPIC_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

    if openai_key:
        from langchain_openai import ChatOpenAI
        print("Using OpenAI (gpt-4o-mini)")
        return ChatOpenAI(model="gpt-4o-mini", temperature=0)
    elif anthropic_key:
        from langchain_anthropic import ChatAnthropic
        print("Using Anthropic (claude-3-5-sonnet-latest)")
        return ChatAnthropic(model="claude-3-5-sonnet-latest", temperature=0)
    elif gemini_key:
        from langchain_google_genai import ChatGoogleGenerativeAI
        print("Using Gemini (gemini-2.5-flash)")
        if gemini_key and not os.getenv("GOOGLE_API_KEY"):
            os.environ["GOOGLE_API_KEY"] = gemini_key
        return ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
    return None

def fetch_real_market_data(asset: str) -> str:
    """Fetches real market data from CoinMarketCap API."""
    cmc_api_key = os.getenv("CMC_API_KEY")
    if not cmc_api_key:
        raise ValueError("CMC_API_KEY not found in environment variables.")

    url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest"
    headers = {
        "X-CMC_PRO_API_KEY": cmc_api_key,
        "Accept": "application/json",
    }
    params = {"symbol": asset, "convert": "USD"}

    try:
        response = requests.get(url, headers=headers, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        quote = data["data"][asset]["quote"]["USD"]
        price = quote["price"]
        change_1h = quote["percent_change_1h"]
        change_24h = quote["percent_change_24h"]
        change_7d = quote["percent_change_7d"]
        volume_24h = quote["volume_24h"]
        market_cap = quote["market_cap"]
        volume_change_24h = quote.get("volume_change_24h", 0)

        # Derive simple trend and sentiment signals from real data
        if change_24h > 3:
            trend_signal = "Alta forte (variação 24h: +{:.2f}%)".format(change_24h)
        elif change_24h > 0:
            trend_signal = "Alta moderada (variação 24h: +{:.2f}%)".format(change_24h)
        elif change_24h > -3:
            trend_signal = "Baixa moderada (variação 24h: {:.2f}%)".format(change_24h)
        else:
            trend_signal = "Baixa forte (variação 24h: {:.2f}%)".format(change_24h)

        market_data = (
            f"Dados reais de mercado para {asset}/USD (via CoinMarketCap):\n"
            f"- Preço atual: ${price:,.2f}\n"
            f"- Variação 1h: {change_1h:+.2f}%\n"
            f"- Variação 24h: {change_24h:+.2f}%\n"
            f"- Variação 7 dias: {change_7d:+.2f}%\n"
            f"- Volume 24h: ${volume_24h:,.0f}\n"
            f"- Variação de volume 24h: {volume_change_24h:+.2f}%\n"
            f"- Market Cap: ${market_cap:,.0f}\n"
            f"- Sinal de tendência estimado: {trend_signal}\n"
        )

        print(f"[Data Fetcher] Dados reais obtidos: preço=${price:,.2f}, var24h={change_24h:+.2f}%")
        return market_data

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Erro ao acessar CoinMarketCap API: {e}")
    except (KeyError, IndexError) as e:
        raise RuntimeError(f"Formato inesperado na resposta da CoinMarketCap: {e}")


def fetch_data(state: AgentState) -> dict:
    asset = state.get("asset", "BTC")
    print(f"[Nó 1 - Data Fetcher] Buscando dados históricos do ativo {asset}...")

    try:
        historical_data = fetch_real_market_data(asset)
    except Exception as e:
        print(f"[Data Fetcher] Erro ao buscar dados reais: {e}. Usando fallback textual.")
        historical_data = (
            f"Não foi possível obter dados reais de mercado para {asset} neste momento. "
            f"Erro: {e}. Por favor, indique que a análise não pode ser realizada sem dados de mercado."
        )

    return {"historical_data": historical_data}

def analyze_market(state: AgentState) -> dict:
    print("[Nó 2 - Market Analyst] Analisando dados de mercado e gerando estratégias...")
    llm = get_llm()

    if llm:
        try:
            structured_llm = llm.with_structured_output(MarketAnalysisSchema)
            prompt = (
                f"Você é um analista de criptomoedas sênior com profundo conhecimento em análise técnica e gestão de risco.\n"
                f"Analise as seguintes informações de mercado REAIS para o ativo {state['asset']}:\n\n"
                f"{state['historical_data']}\n\n"
                f"Com base nesses dados reais:\n"
                f"1. Determine a tendência atual do mercado.\n"
                f"2. Classifique o sentimento de mercado.\n"
                f"3. Sugira 1 a 2 estratégias de trade específicas para o momento atual, "
                f"incluindo níveis estimados de entrada, stop loss e take profit quando aplicável. "
                f"Seja específico com os valores baseando-se no preço atual informado."
            )
            result = structured_llm.invoke(prompt)
            return {
                "market_trend": result.market_trend,
                "market_sentiment": result.market_sentiment,
                "recommended_strategies": result.recommended_strategies
            }
        except Exception as e:
            print(f"Erro ao chamar a API do modelo: {e}. Executando mock de fallback...")

    # Fallback
    return {
        "market_trend": "Desconhecida (LLM indisponível)",
        "market_sentiment": "Neutro (LLM indisponível)",
        "recommended_strategies": "- Modelo de IA indisponível. Verifique as credenciais do LLM."
    }

workflow = StateGraph(AgentState)
workflow.add_node("fetch_data", fetch_data)
workflow.add_node("analyze_market", analyze_market)

workflow.add_edge(START, "fetch_data")
workflow.add_edge("fetch_data", "analyze_market")
workflow.add_edge("analyze_market", END)

graph = workflow.compile()
