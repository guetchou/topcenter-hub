const rates = require('../content/quote-rates.json');

function calculateQuote({ service, agentCount, hours, additionalServices, additionalLanguages, crm, priority }) {
  const rate = rates[service];
  // Monthly average over a 52-week year. Amounts are integer EUR cents.
  const basePrice = Math.round(rate.basePrice * 100 * agentCount * hours * 52 / 12);
  const services = additionalServices ? rate.additionalServices * 100 : 0;
  const languages = additionalLanguages ? rate.additionalLanguages * 100 : 0;
  const crmIntegration = crm ? rate.crmIntegration * 100 : 0;
  const prioritySupport = rate.prioritySupport[priority] * 100;
  const monthlyTotal = basePrice + services + languages + prioritySupport;
  return {
    basePrice, additionalServices: services, additionalLanguages: languages, crmIntegration,
    prioritySupport, monthlyTotal, firstMonthTotal: monthlyTotal + crmIntegration, currency: 'EUR',
  };
}

module.exports = { rates, calculateQuote };
