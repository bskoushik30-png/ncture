import requests from '../mocks/requests.json';

const resolve = (value) => Promise.resolve({ data: value });

export const procurementService = {
  listRequests: async () => resolve(requests),
  getRequestById: async (id) => resolve(requests.find((request) => request.id === id) || null),
  exportRequestsCsv: async () => {
    const header = ['ID', 'Title', 'Requester', 'Department', 'Vendor', 'Amount', 'Status', 'Priority', 'Submitted At'];
    const rows = requests.map((request) => [
      request.id,
      request.title,
      request.requester,
      request.department,
      request.vendor,
      request.amount,
      request.status,
      request.priority,
      request.submittedAt,
    ]);

    return resolve([header, ...rows]);
  },
  createRequest: async (payload) => {
    const created = {
      id: `PR-${1000 + requests.length + 1}`,
      approvalHistory: [],
      comments: [],
      attachments: [],
      auditLog: [{ event: 'Created', actor: payload.requester, date: new Date().toISOString() }],
      ...payload,
      submittedAt: new Date().toISOString(),
    };

    return resolve(created);
  },
};

export default procurementService;
