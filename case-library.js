(() => {
  "use strict";

  const market = window.CnBondMarket;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rfqProbability = (edge, limit = 2.5) => clamp(.2 + .64 / (1 + Math.exp(-(limit - edge) * 1.05)) + .04, .08, .97);

  const cases = [
    {
      id: "duration",
      title: "久期与价格敏感度",
      concept: "收益率变化 · DV01",
      setup: "收益率曲线整体上行 3bp。比较 1,000 万元面额的 3Y 国债和 10Y 国债，使用本游戏的久期近似估计盯市变化。",
      question: "哪一笔持仓的价格损失更大？",
      options: [
        { id: "three-year", label: "3Y 国债", detail: "久期 3.12 年" },
        { id: "ten-year", label: "10Y 国债", detail: "久期 8.93 年" }
      ],
      evaluate(choice) {
        const shortLoss = market.priceImpactCurrency(10000000, 100, 3.12, 3);
        const longLoss = market.priceImpactCurrency(10000000, 100, 8.93, 3);
        const correct = choice === "ten-year";
        return {
          heading: correct ? "判断正确" : "再看久期差异",
          summary: `3Y 近似盯市变化 ${Math.round(shortLoss).toLocaleString("zh-CN")} 元；10Y 约 ${Math.round(longLoss).toLocaleString("zh-CN")} 元。收益率上行时，较长久期的价格变化更大。`,
          lesson: "同面额、同方向的收益率冲击下，久期更长的债券通常有更大的价格敏感度。实际价格还会受现金流、凸性和曲线形状影响。",
          metrics: [{ label: "3Y 估算变化", value: `¥${Math.round(shortLoss).toLocaleString("zh-CN")}` }, { label: "10Y 估算变化", value: `¥${Math.round(longLoss).toLocaleString("zh-CN")}` }]
        };
      }
    },
    {
      id: "rfq",
      title: "银行间 RFQ 报价取舍",
      concept: "点差 · 成交机会 · 客户关系",
      setup: "客户急询 2,000 万元，接受区间约为中间价上方 2.5 档。成交概率是本局合成估算，不代表真实客户行为。",
      question: "你优先争取贴近中间价成交，还是多留一些报价空间？",
      options: [
        { id: "tight", label: "报 0 档", detail: "价格更贴近中间价" },
        { id: "wide", label: "报 +2 档", detail: "争取更多单笔点差" }
      ],
      evaluate(choice) {
        const edge = choice === "wide" ? 2 : 0;
        const probability = rfqProbability(edge);
        const grossSpread = edge * .001 * 20000000 / 100;
        const expectedSpread = grossSpread * probability;
        return {
          heading: "两种报价对应不同取舍",
          summary: `该报价的合成成交机会约 ${Math.round(probability * 100)}%；若成交，报价相对中间价的毛点差约 ¥${Math.round(grossSpread).toLocaleString("zh-CN")}，按成交机会折算约 ¥${Math.round(expectedSpread).toLocaleString("zh-CN")}。`,
          lesson: "更贴近客户通常能提高成交机会；留出更多点差会降低成交机会，也可能影响客户关系。报价应结合库存、风险预算和长期客户价值判断。",
          metrics: [{ label: "估算成交机会", value: `${Math.round(probability * 100)}%` }, { label: "成交时毛点差", value: `¥${Math.round(grossSpread).toLocaleString("zh-CN")}` }]
        };
      }
    },
    {
      id: "orderbook",
      title: "交易所盘口与流动性",
      concept: "限价单 · 排队 · 成交机会",
      setup: "你想买入 300 万元国债。卖一比买一高 6 个最小价位；当前市场流偏向卖出。",
      question: "你选择等待买一排队，还是跨到卖一立即成交？",
      options: [
        { id: "passive", label: "买一排队", detail: "价格更好，可能等不到成交" },
        { id: "aggressive", label: "跨到卖一", detail: "优先成交，支付更高价格" }
      ],
      evaluate(choice) {
        const passiveProbability = clamp(.48 + market.fillProbabilityAdjustment("buy", -1), .05, .95);
        const crossingCost = 6 * .001 * 3000000 / 100;
        const passive = choice === "passive";
        return {
          heading: passive ? "你优先控制买入价格" : "你优先确保当前成交",
          summary: passive ? `卖盘流向提高了买一被动成交的合成机会，约 ${Math.round(passiveProbability * 100)}%；未成交时会错过这次交易。` : `跨到卖一可立即成交；相对买一多支付约 ¥${Math.round(crossingCost).toLocaleString("zh-CN")}。`,
          lesson: "限价单要在价格和成交确定性之间取舍。盘口方向会影响排队订单的成交机会，也会改变错过行情或追价成交的风险。",
          metrics: [{ label: "买一估算成交机会", value: `${Math.round(passiveProbability * 100)}%` }, { label: "跨价成本估算", value: `¥${Math.round(crossingCost).toLocaleString("zh-CN")}` }]
        };
      }
    },
    {
      id: "credit-shock",
      title: "信用事件如何传到利率债",
      concept: "避险需求 · 被动卖出 · 久期风险",
      setup: "合成情景分两步：信用压力上升后，避险买盘令 10Y 收益率先下行 0.25bp；随后现金需求带来被动卖盘，收益率上行 0.45bp。你持有 1,000 万元 10Y 国债。",
      question: "第二步发生前，你保留全仓还是把持仓减半？",
      options: [
        { id: "hold", label: "保留全仓", detail: "继续承担后续曲线波动" },
        { id: "trim", label: "减半持仓", detail: "降低后续冲击下的 DV01" }
      ],
      evaluate(choice) {
        const face = 10000000, clean = 100.128, duration = 8.93;
        const firstPulse = market.priceImpactCurrency(face, clean, duration, -.25);
        const fullSecondPulse = market.priceImpactCurrency(face, clean, duration, .45);
        const remainingSecondPulse = market.priceImpactCurrency(face / 2, clean, duration, .45);
        const total = choice === "trim" ? firstPulse + remainingSecondPulse : firstPulse + fullSecondPulse;
        return {
          heading: choice === "trim" ? "减仓降低了第二步的风险敞口" : "保留全仓也保留了反弹空间",
          summary: `按一阶久期近似，这条指定路径下的累计盯市变化约 ¥${Math.round(total).toLocaleString("zh-CN")}。减仓会降低后续波动影响，也会减少继续避险上涨时的收益。`,
          lesson: "信用压力对利率债的传导可能先有避险买盘，随后被资金需求和流动性卖压改变。事件方向不是单线结论；持仓久期和交易时点决定实际损益。全部数值均为合成教学情景。",
          metrics: [{ label: "第一步：10Y 收益率", value: "−0.25bp" }, { label: "第二步：10Y 收益率", value: "+0.45bp" }, { label: "所选策略估算变化", value: `¥${Math.round(total).toLocaleString("zh-CN")}` }]
        };
      }
    }
  ];

  window.CnBondCases = Object.freeze(cases);
})();
