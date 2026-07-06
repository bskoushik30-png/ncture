import reports from '../mocks/reports.json';

const resolve = (value) => Promise.resolve({ data: value });

export const reportService = {
  listReports: async () => resolve(reports),
  exportReport: async (type) => resolve({ type, exportedAt: new Date().toISOString() }),
};

export default reportService;
