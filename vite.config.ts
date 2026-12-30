import {defineConfig, type Plugin} from 'vite';
import fixture from './fixtures/groceries-2027-03.json';

function mockBudget(): Plugin {
  return {name:'synthetic-budget-api',apply:'serve',configureServer(server) {
    server.middlewares.use((request,response,next) => {
      const url = new URL(request.url ?? '/', 'http://localhost');
      const period = url.searchParams.get('month') ?? fixture.period;
      const isExample = period === fixture.period;
      if (url.pathname === '/api/v1/budget/income' || url.pathname === '/api/v1/budget/categories') {
        const income = {period, currency:'RUB', incomeRecorded:isExample,actualIncome:isExample ? '50000.00' : null};
        const categories = isExample ? fixture.cases.map((state,index) => ({
          code:fixture.category + '-' + index,name:index ? 'Groceries · recorded zero' : 'Groceries · missing carryover',
          planned:fixture.planned,spent:fixture.spent,monthlyRemainder:state.monthlyRemainder,
          incomingCarryover:state.incomingCarryover,available:state.availableToSpend
        })) : [];
        response.setHeader('Content-Type','application/json');
        response.setHeader('X-CSRF-TOKEN','synthetic');
        response.end(JSON.stringify(url.pathname.endsWith('/income') ? income : {period,currency:'RUB',categories}));
      } else if (url.pathname === '/language' && request.method === 'POST') {
        response.statusCode=405;
        response.setHeader('Content-Type','text/plain; charset=utf-8');
        response.end('The synthetic preview is read-only.');
      } else next();
    });
  }};
}

export default defineConfig(({mode}) => ({
  plugins:mode === 'mock' ? [mockBudget()] : [],
  server:mode === 'development' && process.env.BUDGET_API_ORIGIN ? {
    proxy:Object.fromEntries([
      '^/$', '/api', '/login', '/logout', '/language', '/months', '/years', '/settings', '/history',
      '/investments', '/fire', '/profile', '/exchange-rates',
      '/budget.css', '/favicon.svg', '/budget-app/assets/', '/vendor/', '^/[a-z-]+\\.js(?:\\?|$)'
    ].map(path => [path, process.env.BUDGET_API_ORIGIN!]))
  } : undefined,
  build: mode === 'examples'
    ? {outDir:'dist-examples', rollupOptions:{input:{foundations:'foundations.html',settings:'settings.html'}}}
    : {outDir:'dist', rollupOptions:{input:{budget:'index.html', navigation:'navigation.html'}}}
}));
