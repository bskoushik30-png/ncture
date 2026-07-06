import riskData from '../mocks/riskData.json';

const resolve = (value) => Promise.resolve({ data: value });

export const riskService = {
  getDashboard: async () => resolve(riskData.dashboard),
  getRiskItems: async () => resolve(riskData.items),
  getMatrix: async () => resolve(riskData.matrix),
  getHeatMap: async () => resolve(riskData.heatMap),
};

export default riskService;
